"""Shared feature engineering for training and serving DineMate's ML recommender."""

import math
import re
from typing import Any, Dict, List, Optional, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

FEATURE_NAMES = [
    "cuisine_affinity",
    "price_affinity",
    "dietary_affinity",
    "ambience_affinity",
    "text_cosine_sim",
    "candidate_rating_norm",
    "rating_above_user_avg",
    "distance_score",
    "history_confidence",
]

PRICE_MAP = {
    "PRICE_LEVEL_FREE": 1.0,
    "PRICE_LEVEL_INEXPENSIVE": 1.0,
    "budget": 1.0,
    "1": 1.0,
    "PRICE_LEVEL_MODERATE": 2.0,
    "moderate": 2.0,
    "2": 2.0,
    "PRICE_LEVEL_EXPENSIVE": 3.0,
    "premium": 3.0,
    "3": 3.0,
    "PRICE_LEVEL_VERY_EXPENSIVE": 4.0,
    "4": 4.0,
}

CUISINE_KEYWORDS = {
    "Indian": r"\b(indian|biryani|tandoor|masala|thali|curry|dosa|idli|chaat|paneer|naan|dhaba|mughlai|south indian|north indian|saffron|spice)\b",
    "Italian": r"\b(italian|pizza|pasta|trattoria|osteria|risotto|lasagna|gelato|pizzeria|focaccia|fiore)\b",
    "Chinese": r"\b(chinese|dim\s?sum|noodle|wok|manchurian|szechuan|sichuan|hakka|cantonese|dumpling)\b",
    "Asian": r"\b(asian|sushi|ramen|thai|pho|bao|teriyaki|korean|bibimbap|japanese|vietnamese|pan[-\s]?asian)\b",
    "Mexican": r"\b(mexican|taco|burrito|nacho|quesadilla|salsa|guacamole|fajita|taqueria)\b",
}

DIETARY_KEYWORDS = {
    "vegetarian": r"\b(veg|vegetarian|pure veg|thali|satvik|jain)\b",
    "vegan": r"\b(vegan|plant[-\s]?based|green)\b",
    "gluten free": r"\b(gluten[-\s]?free|gf)\b",
}

AMBIENCE_KEYWORDS = {
    "Casual": r"\b(casual|cafe|bistro|street|quick|dhaba|express)\b",
    "Romantic": r"\b(romantic|rooftop|candle|wine|lounge|terrace|fine dining)\b",
    "Family": r"\b(family|buffet|kitchen|dining|palace)\b",
    "Business": r"\b(business|grill|steakhouse|club|executive|hotel)\b",
}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Great-circle distance in kilometers between two lat/lon points."""
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def parse_price(raw: Any) -> float:
    if raw is None or raw == "":
        return 2.0
    key = str(raw).strip()
    return PRICE_MAP.get(key, PRICE_MAP.get(key.lower(), 2.0))


def infer_cuisine(item: Dict[str, Any]) -> str:
    explicit = (item.get("cuisine") or "").strip()
    if explicit:
        return explicit
    haystack = " ".join(
        [
            str(item.get("name") or item.get("restaurantName") or ""),
            str(item.get("address") or ""),
            " ".join(item.get("types") or []),
            str(item.get("notes") or ""),
        ]
    ).lower()
    for cuisine, pattern in CUISINE_KEYWORDS.items():
        if re.search(pattern, haystack):
            return cuisine
    return "Other"


def infer_dietary(item: Dict[str, Any]) -> str:
    explicit = (item.get("dietary") or "").strip().lower()
    if explicit:
        return explicit
    haystack = " ".join(
        [
            str(item.get("name") or item.get("restaurantName") or ""),
            " ".join(item.get("types") or []),
            str(item.get("notes") or ""),
        ]
    ).lower()
    for diet, pattern in DIETARY_KEYWORDS.items():
        if re.search(pattern, haystack):
            return diet
    return ""


def infer_ambience(item: Dict[str, Any]) -> str:
    explicit = (item.get("ambience") or "").strip()
    if explicit:
        return explicit
    haystack = " ".join(
        [
            str(item.get("name") or item.get("restaurantName") or ""),
            " ".join(item.get("types") or []),
            str(item.get("notes") or ""),
        ]
    ).lower()
    for amb, pattern in AMBIENCE_KEYWORDS.items():
        if re.search(pattern, haystack):
            return amb
    return ""


def build_text_blob(item: Dict[str, Any]) -> str:
    parts = [
        str(item.get("name") or item.get("restaurantName") or ""),
        infer_cuisine(item),
        infer_dietary(item),
        infer_ambience(item),
        str(item.get("address") or ""),
        " ".join(item.get("types") or []),
        str(item.get("notes") or ""),
    ]
    return " ".join(p for p in parts if p).strip()


def extract_features(
    visits: List[Dict[str, Any]],
    candidate: Dict[str, Any],
    user_location: Optional[Dict[str, Any]] = None,
    preferences: Optional[Dict[str, Any]] = None,
) -> Tuple[List[float], Dict[str, Any]]:
    """
    Compute the 9-dimensional ML feature vector comparing a candidate restaurant
    against the user's previously visited restaurants (and optional location/prefs).
    Returns (feature_vector, metadata_dict_for_explanations).
    """
    preferences = preferences or {}
    cand_cuisine = infer_cuisine(candidate)
    cand_price = parse_price(candidate.get("priceLevel") or candidate.get("budget"))
    cand_diet = infer_dietary(candidate)
    cand_amb = infer_ambience(candidate)

    try:
        cand_rating = float(candidate.get("rating") or candidate.get("googleRating") or 4.0)
    except (TypeError, ValueError):
        cand_rating = 4.0
    cand_rating = max(1.0, min(5.0, cand_rating))

    # Distance calculation
    distance_km: Optional[float] = None
    if (
        user_location
        and user_location.get("latitude") is not None
        and user_location.get("longitude") is not None
        and candidate.get("latitude") is not None
        and candidate.get("longitude") is not None
    ):
        distance_km = round(
            haversine_km(
                float(user_location["latitude"]),
                float(user_location["longitude"]),
                float(candidate["latitude"]),
                float(candidate["longitude"]),
            ),
            2,
        )
    effective_dist = distance_km if distance_km is not None else 2.5
    distance_score = math.exp(-effective_dist / 4.0)

    # Cold-start fallback if user has no previously visited restaurants yet
    if not visits:
        pref_cuisine = (preferences.get("cuisine") or "").strip()
        cuisine_aff = 0.85 if pref_cuisine and pref_cuisine == cand_cuisine else 0.5
        pref_price = parse_price(preferences.get("budget")) if preferences.get("budget") else 2.0
        price_aff = max(0.0, 1.0 - abs(cand_price - pref_price) / 3.0)
        pref_diet = (preferences.get("dietary") or "").strip().lower()
        diet_aff = 0.85 if pref_diet and pref_diet == cand_diet else 0.5
        pref_amb = (preferences.get("ambience") or "").strip()
        amb_aff = 0.85 if pref_amb and pref_amb == cand_amb else 0.5

        feats = [
            cuisine_aff,
            price_aff,
            diet_aff,
            amb_aff,
            0.35,
            (cand_rating - 1.0) / 4.0,
            (cand_rating - 3.8) / 4.0,
            distance_score,
            0.0,
        ]
        meta = {
            "cand_cuisine": cand_cuisine,
            "cuisine_matches": 0,
            "distance_km": distance_km,
            "price_aff": price_aff,
            "text_sim": 0.35,
            "liked_visits": 0,
        }
        return feats, meta

    # Aggregate user taste profile from previously visited restaurants
    liked_weights = []
    disliked_cuisines = set()
    cuisine_score_sum = 0.0
    total_liked_weight = 0.0
    price_weighted_sum = 0.0
    diet_score_sum = 0.0
    amb_score_sum = 0.0
    liked_ratings = []
    liked_blobs = []
    cuisine_match_count = 0

    for v in visits:
        u_rating = float(v.get("userRating") or v.get("googleRating") or 4.0)
        v_cuisine = infer_cuisine(v)
        v_price = parse_price(v.get("priceLevel") or v.get("budget"))
        v_diet = infer_dietary(v)
        v_amb = infer_ambience(v)

        if u_rating <= 2.5:
            disliked_cuisines.add(v_cuisine)
            continue

        w = max(0.2, (u_rating - 2.0) / 3.0)  # 3.0 -> 0.33, 4.0 -> 0.67, 5.0 -> 1.0
        total_liked_weight += w
        liked_ratings.append(u_rating)
        liked_weights.append(w)
        liked_blobs.append(build_text_blob(v))

        if v_cuisine == cand_cuisine and cand_cuisine != "Other":
            cuisine_score_sum += w
            cuisine_match_count += 1
        elif v_cuisine == cand_cuisine:
            cuisine_score_sum += w * 0.5

        price_weighted_sum += w * v_price
        if v_diet and cand_diet and v_diet == cand_diet:
            diet_score_sum += w
        elif not v_diet:
            diet_score_sum += w * 0.5

        if v_amb and cand_amb and v_amb == cand_amb:
            amb_score_sum += w
        elif not v_amb:
            amb_score_sum += w * 0.5

    if total_liked_weight == 0:
        # User disliked all past places -> avoid matching disliked cuisines
        cuisine_aff = 0.1 if cand_cuisine in disliked_cuisines else 0.55
        price_aff = 0.5
        diet_aff = 0.5
        amb_aff = 0.5
        avg_liked_rating = 3.8
        text_sim = 0.2
    else:
        cuisine_aff = cuisine_score_sum / total_liked_weight
        if cand_cuisine in disliked_cuisines and cuisine_match_count == 0:
            cuisine_aff = max(0.0, cuisine_aff - 0.25)

        user_avg_price = price_weighted_sum / total_liked_weight
        price_aff = max(0.0, 1.0 - abs(cand_price - user_avg_price) / 3.0)
        diet_aff = min(1.0, diet_score_sum / total_liked_weight)
        amb_aff = min(1.0, amb_score_sum / total_liked_weight)
        avg_liked_rating = sum(liked_ratings) / len(liked_ratings)

        # TF-IDF cosine similarity between user's liked visits corpus and candidate
        user_corpus = " ".join(liked_blobs)
        cand_blob = build_text_blob(candidate)
        if user_corpus.strip() and cand_blob.strip():
            vec = TfidfVectorizer(stop_words="english")
            tfidf = vec.fit_transform([user_corpus, cand_blob])
            text_sim = float(cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0])
        else:
            text_sim = 0.2

    feats = [
        round(cuisine_aff, 4),
        round(price_aff, 4),
        round(diet_aff, 4),
        round(amb_aff, 4),
        round(text_sim, 4),
        round((cand_rating - 1.0) / 4.0, 4),
        round((cand_rating - avg_liked_rating) / 4.0, 4),
        round(distance_score, 4),
        round(min(len(visits), 10) / 10.0, 4),
    ]

    meta = {
        "cand_cuisine": cand_cuisine,
        "cuisine_matches": cuisine_match_count,
        "distance_km": distance_km,
        "price_aff": round(price_aff, 2),
        "text_sim": round(text_sim, 2),
        "liked_visits": len(liked_ratings),
    }
    return feats, meta
