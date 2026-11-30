"""
CLI / stdin prediction bridge for DineMate's trained ML recommender.
Reads JSON payload from stdin, scores each candidate restaurant around the user
using the user's previously visited restaurants, and outputs ranked predictions.
"""

import json
import os
import sys
from typing import Any, Dict, List
import joblib
import pandas as pd

from features import FEATURE_NAMES, extract_features

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "dinemate_recommender.joblib")
METRICS_PATH = os.path.join(BASE_DIR, "model_metrics.json")

_MODEL = None
_METRICS = None


def load_artifacts():
    global _MODEL, _METRICS
    if _MODEL is None:
        if not os.path.exists(MODEL_PATH):
            from train_model import train
            train()
        _MODEL = joblib.load(MODEL_PATH)
    if _METRICS is None and os.path.exists(METRICS_PATH):
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            _METRICS = json.load(f)
    return _MODEL, _METRICS or {}


def build_reasons(feats: List[float], meta: Dict[str, Any], visits_count: int) -> List[str]:
    cuisine_aff, price_aff, diet_aff, amb_aff, text_sim, rating_norm, _, dist_score, _ = feats
    reasons = []

    if visits_count > 0:
        if meta["cuisine_matches"] > 0:
            plural = "visit" if meta["cuisine_matches"] == 1 else "visits"
            reasons.append(f"Matches {meta['cand_cuisine']} ({meta['cuisine_matches']} past {plural})")
        elif text_sim >= 0.35:
            reasons.append("Similar style to places you liked")
        if price_aff >= 0.85:
            reasons.append("Fits your usual price tier")
        if diet_aff >= 0.8:
            reasons.append("Aligns with your dietary history")
        if amb_aff >= 0.8:
            reasons.append("Matches your preferred vibe")
    else:
        reasons.append("Based on rating & proximity (log visits to personalize)")

    if meta["distance_km"] is not None:
        reasons.append(f"{meta['distance_km']} km away")
    if rating_norm >= 0.85:
        reasons.append("Highly rated")

    return reasons[:3]


def predict_restaurants(payload: Dict[str, Any]) -> Dict[str, Any]:
    model, metrics = load_artifacts()
    visits = payload.get("visits") or []
    candidates = payload.get("candidates") or []
    user_location = payload.get("userLocation")
    preferences = payload.get("preferences") or {}

    if not candidates:
        return {
            "predictions": [],
            "modelInfo": {
                "model": metrics.get("model", "GradientBoostingClassifier"),
                "accuracy": metrics.get("accuracy"),
                "rocAuc": metrics.get("roc_auc"),
                "visitCount": len(visits),
            },
        }

    feature_rows = []
    metas = []
    for cand in candidates:
        feats, meta = extract_features(visits, cand, user_location, preferences)
        feature_rows.append(feats)
        metas.append(meta)

    df = pd.DataFrame(feature_rows, columns=FEATURE_NAMES)
    probs = model.predict_proba(df)[:, 1]

    predictions = []
    for cand, feats, meta, prob in zip(candidates, feature_rows, metas, probs):
        ml_score = int(round(float(prob) * 100))
        predictions.append(
            {
                **cand,
                "mlScore": ml_score,
                "suitabilityLabel": "Best Match" if ml_score >= 75 else "Good Fit" if ml_score >= 55 else "Moderate Fit",
                "inferredCuisine": meta["cand_cuisine"],
                "distanceKm": meta["distance_km"],
                "reasons": build_reasons(feats, meta, len(visits)),
                "features": dict(zip(FEATURE_NAMES, feats)),
            }
        )

    predictions.sort(key=lambda item: item["mlScore"], reverse=True)

    return {
        "predictions": predictions,
        "modelInfo": {
            "model": metrics.get("model", "GradientBoostingClassifier"),
            "accuracy": metrics.get("accuracy"),
            "rocAuc": metrics.get("roc_auc"),
            "visitCount": len(visits),
        },
    }


def main():
    raw = sys.stdin.read().strip()
    if not raw:
        print(json.dumps({"error": "Empty input"}))
        sys.exit(1)
    payload = json.loads(raw)
    result = predict_restaurants(payload)
    print(json.dumps(result))


if __name__ == "__main__":
    main()
