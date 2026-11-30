"""
Train the DineMate restaurant suitability ML model.
Generates a realistic interaction dataset from simulated user dining histories
and candidate nearby restaurants, extracts 9 affinity/spatial/quality features,
trains a GradientBoostingClassifier pipeline, evaluates on a 20% test split,
and exports `dinemate_recommender.joblib` + `model_metrics.json`.
"""

import json
import os
import random
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from features import FEATURE_NAMES, extract_features

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "training_interactions.csv")
MODEL_PATH = os.path.join(BASE_DIR, "dinemate_recommender.joblib")
METRICS_PATH = os.path.join(BASE_DIR, "model_metrics.json")

CUISINES = ["Indian", "Italian", "Chinese", "Asian", "Mexican"]
BUDGETS = ["budget", "moderate", "premium"]
DIETS = ["", "vegetarian", "vegan", "gluten free"]
AMBIENCES = ["Casual", "Romantic", "Family", "Business"]

RESTAURANT_TEMPLATES = {
    "Indian": ["Saffron Terrace", "The Green Thali", "Masala Library", "Biryani House", "Tandoor Courtyard"],
    "Italian": ["Trattoria Fiore", "Napoli Woodfire", "Pasta Republic", "Osteria Roma", "Bella Piazza"],
    "Chinese": ["Dragon Wok", "Sichuan Pavilion", "Bamboo Dim Sum", "Hakka Express", "Golden Chopsticks"],
    "Asian": ["Kyoto Ramen", "Bangkok Street", "Lotus Bao Bar", "Seoul Kitchen", "Umami Sushi"],
    "Mexican": ["Casa Taco", "Salsa Verde", "El Camino Grill", "Azteca Nachos", "Cantina Azul"],
}


def generate_training_data(n_samples: int = 2400, seed: int = 42) -> pd.DataFrame:
    rng = random.Random(seed)
    np_rng = np.random.default_rng(seed)
    rows = []

    for _ in range(n_samples):
        # Simulate a user's primary taste
        fav_cuisine = rng.choice(CUISINES)
        sec_cuisine = rng.choice(CUISINES)
        fav_budget = rng.choice(BUDGETS)
        fav_diet = rng.choices(DIETS, weights=[0.45, 0.3, 0.15, 0.1])[0]
        fav_amb = rng.choice(AMBIENCES)

        user_lat, user_lon = 12.9716, 77.5946
        n_visits = rng.randint(1, 8)
        visits = []

        for i in range(n_visits):
            is_fav = rng.random() < 0.72
            v_cuisine = fav_cuisine if is_fav else rng.choice(CUISINES)
            v_budget = fav_budget if rng.random() < 0.75 else rng.choice(BUDGETS)
            v_diet = fav_diet if (fav_diet and rng.random() < 0.75) else ""
            v_amb = fav_amb if rng.random() < 0.7 else rng.choice(AMBIENCES)
            u_rating = rng.choice([4, 5, 5]) if is_fav else rng.choice([2, 3, 4])

            visits.append(
                {
                    "restaurantName": rng.choice(RESTAURANT_TEMPLATES[v_cuisine]),
                    "cuisine": v_cuisine,
                    "budget": v_budget,
                    "dietary": v_diet,
                    "ambience": v_amb,
                    "userRating": u_rating,
                    "googleRating": round(rng.uniform(3.6, 4.9), 1),
                }
            )

        # Candidate restaurant nearby
        c_cuisine = rng.choice(CUISINES)
        c_budget = rng.choice(BUDGETS)
        c_diet = rng.choices(DIETS, weights=[0.45, 0.3, 0.15, 0.1])[0]
        c_amb = rng.choice(AMBIENCES)
        c_rating = round(rng.uniform(3.0, 4.9), 1)

        # Random offset within ~10 km
        dist_deg = rng.uniform(0.002, 0.085)
        angle = rng.uniform(0, 2 * np.pi)
        c_lat = user_lat + dist_deg * np.cos(angle)
        c_lon = user_lon + dist_deg * np.sin(angle)

        candidate = {
            "name": rng.choice(RESTAURANT_TEMPLATES[c_cuisine]),
            "cuisine": c_cuisine,
            "budget": c_budget,
            "dietary": c_diet,
            "ambience": c_amb,
            "rating": c_rating,
            "latitude": float(c_lat),
            "longitude": float(c_lon),
        }

        feats, _ = extract_features(
            visits=visits,
            candidate=candidate,
            user_location={"latitude": user_lat, "longitude": user_lon},
        )

        # Ground-truth suitability score with realistic preference interactions & noise
        cuisine_aff, price_aff, diet_aff, amb_aff, text_sim, rating_n, rating_delta, dist_s, hist_c = feats
        latent_utility = (
            2.4 * cuisine_aff
            + 1.3 * price_aff
            + 0.9 * diet_aff
            + 0.7 * amb_aff
            + 1.1 * text_sim
            + 1.6 * rating_n
            + 1.2 * dist_s
            + 0.5 * rating_delta
            - 3.85
            + float(np_rng.normal(0, 0.35))
        )
        suitable = int(latent_utility > 0)

        row = dict(zip(FEATURE_NAMES, feats))
        row["suitable"] = suitable
        rows.append(row)

    return pd.DataFrame(rows)


def train():
    os.makedirs(os.path.dirname(DATA_PATH), exist_ok=True)
    df = generate_training_data(n_samples=2400, seed=42)
    df.to_csv(DATA_PATH, index=False)

    X = df[FEATURE_NAMES]
    y = df["suitable"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    pipeline = Pipeline(
        [
            ("scaler", StandardScaler()),
            (
                "clf",
                GradientBoostingClassifier(
                    n_estimators=160,
                    learning_rate=0.07,
                    max_depth=3,
                    random_state=42,
                ),
            ),
        ]
    )
    pipeline.fit(X_train, y_train)

    preds = pipeline.predict(X_test)
    probs = pipeline.predict_proba(X_test)[:, 1]

    clf = pipeline.named_steps["clf"]
    importances = {
        name: round(float(imp), 4)
        for name, imp in sorted(
            zip(FEATURE_NAMES, clf.feature_importances_), key=lambda x: -x[1]
        )
    }

    metrics = {
        "model": "GradientBoostingClassifier",
        "samples": len(df),
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "positive_rate": round(float(y.mean()), 4),
        "accuracy": round(float(accuracy_score(y_test, preds)), 4),
        "precision": round(float(precision_score(y_test, preds)), 4),
        "recall": round(float(recall_score(y_test, preds)), 4),
        "f1": round(float(f1_score(y_test, preds)), 4),
        "roc_auc": round(float(roc_auc_score(y_test, probs)), 4),
        "feature_importances": importances,
    }

    joblib.dump(pipeline, MODEL_PATH)
    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("Trained DineMate ML Recommender successfully:")
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    train()
