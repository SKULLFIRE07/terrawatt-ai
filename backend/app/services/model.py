import logging
import pickle
from functools import lru_cache
from pathlib import Path
from typing import Dict, List

import numpy as np
from catboost import CatBoostClassifier

logger = logging.getLogger(__name__)

MODEL_FILENAME = "terrawatt_catboost_final.pkl"
DEFAULT_MODEL_CLASSES: List[str] = ["biomass", "hydro", "mixed", "solar", "wind"]
DEFAULT_MODEL_FEATURES: List[str] = [
    "latitude",
    "longitude",
    "elevation_m",
    "solar_radiation",
    "solar_kwh_per_day",
    "temperature_c",
    "humidity",
    "air_pressure",
    "precipitation_mm",
]


def _get_model_path() -> Path:
    base_dir = Path(__file__).resolve().parents[2]
    model_path = base_dir / MODEL_FILENAME
    if not model_path.exists():
        raise FileNotFoundError(f"CatBoost model not found at {model_path}")
    return model_path


@lru_cache(maxsize=1)
def _load_model() -> CatBoostClassifier:
    model_path = _get_model_path()
    logger.info("Loading CatBoost model from %s", model_path)
    with open(model_path, "rb") as file:
        model = pickle.load(file)

    if not isinstance(model, CatBoostClassifier):
        # Fallback: attempt to load via CatBoost API if pickle returns raw params
        fallback_model = CatBoostClassifier()
        fallback_model.load_model(str(model_path))
        model = fallback_model

    return model


@lru_cache(maxsize=1)
def _get_feature_names() -> List[str]:
    model = _load_model()
    names = getattr(model, "feature_names_", None)
    if names:
        return [str(name) for name in names]
    return DEFAULT_MODEL_FEATURES


@lru_cache(maxsize=1)
def _get_class_names() -> List[str]:
    model = _load_model()
    classes = getattr(model, "classes_", None)
    if classes is not None:
        return [str(cls).lower() for cls in classes]
    return DEFAULT_MODEL_CLASSES


def _build_feature_vector(metrics: Dict[str, float]) -> np.ndarray:
    feature_row = [
        float(metrics.get(feature, 0.0)) for feature in _get_feature_names()
    ]
    return np.array([feature_row], dtype=float)


def predict_source_scores(metrics: Dict[str, float]) -> Dict[str, float]:
    """
    Run CatBoost inference and return probability scores for each energy source.
    """
    model = _load_model()
    features = _build_feature_vector(metrics)
    probabilities = model.predict_proba(features)[0]

    class_names = _get_class_names()
    scores = {cls: 0.0 for cls in class_names}

    for idx, prob in enumerate(probabilities):
        if idx < len(class_names):
            scores[class_names[idx]] = float(prob)

    # Normalize to ensure they sum to 1 (guard against floating drift)
    total = sum(scores.values())
    if total > 0:
        scores = {k: v / total for k, v in scores.items()}

    return scores

