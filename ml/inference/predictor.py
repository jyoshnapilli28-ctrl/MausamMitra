from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from functools import lru_cache

import joblib
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
MODELS = ROOT / "ml" / "models"

THRESHOLD = 0.10


@lru_cache(maxsize=1)
def load_models():

    regressor = joblib.load(
        MODELS / "hist_gradient_boosting.joblib"
    )

    classifier = joblib.load(
        MODELS / "visibility_classifier.joblib"
    )

    if regressor["features"] != classifier["features"]:
        raise ValueError("Model feature mismatch")

    return regressor, classifier


def build_features(
    latitude: float,
    longitude: float,
    temperature_c: float,
    dew_point_c: float,
    wind_speed_ms: float,
    timestamp: datetime
):

    values = [
        latitude,
        longitude,
        temperature_c,
        dew_point_c,
        wind_speed_ms
    ]

    if not np.isfinite(values).all():
        raise ValueError("Inputs must be finite")

    if not -90 <= latitude <= 90:
        raise ValueError("Invalid latitude")

    if not -180 <= longitude <= 180:
        raise ValueError("Invalid longitude")

    if not -50 <= temperature_c <= 60:
        raise ValueError("Invalid temperature")

    if not -80 <= dew_point_c <= 50:
        raise ValueError("Invalid dew point")

    if dew_point_c > temperature_c + 0.5:
        raise ValueError("Dew point exceeds temperature")

    if not 0 <= wind_speed_ms <= 100:
        raise ValueError("Invalid wind speed")

    if timestamp.utcoffset() is None:
        raise ValueError("Timezone-aware timestamp required")

    local = timestamp.astimezone(
        ZoneInfo("Asia/Kolkata")
    )

    hour = local.hour + local.minute / 60
    month = local.month

    humidity = 100 * np.exp(
        (17.625 * dew_point_c) /
        (243.04 + dew_point_c)
        -
        (17.625 * temperature_c) /
        (243.04 + temperature_c)
    )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "temperature_c": temperature_c,
        "dew_point_c": dew_point_c,
        "wind_speed_ms": wind_speed_ms,

        "relative_humidity": float(
            np.clip(humidity, 0, 100)
        ),

        "dew_point_depression":
            temperature_c - dew_point_c,

        "hour_sin":
            float(np.sin(2 * np.pi * hour / 24)),

        "hour_cos":
            float(np.cos(2 * np.pi * hour / 24)),

        "month_sin":
            float(np.sin(2 * np.pi * (month - 1) / 12)),

        "month_cos":
            float(np.cos(2 * np.pi * (month - 1) / 12))
    }


def predict_visibility(
    latitude: float,
    longitude: float,
    temperature_c: float,
    dew_point_c: float,
    wind_speed_ms: float,
    timestamp: datetime
):

    regressor, classifier = load_models()

    features = build_features(
        latitude,
        longitude,
        temperature_c,
        dew_point_c,
        wind_speed_ms,
        timestamp
    )

    X = pd.DataFrame(
        [features],
        columns=regressor["features"]
    )

    visibility = max(
        float(regressor["model"].predict(X)[0]),
        0.0
    )

    score = float(
        classifier["model"].predict_proba(X)[0, 1]
    )

    return {
        "estimated_visibility_m": round(visibility, 2),

        "low_visibility_score": round(score, 4),

        "classification_threshold": THRESHOLD,

        "low_visibility_flag": score >= THRESHOLD,

        "relative_humidity_pct": round(
            features["relative_humidity"], 2
        ),

        "timestamp": timestamp.isoformat(),

        "model_version": "1.0.0-experimental",

        "forecast_validated": False,

        "road_level_validated": False,

        "disclaimer": (
            "Experimental weather estimate. "
            "Not a travel safety assessment."
        )
    }
