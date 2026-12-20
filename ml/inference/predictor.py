from datetime import datetime
from zoneinfo import ZoneInfo
from functools import lru_cache

import joblib
import numpy as np
import pandas as pd

from ml.inference.research_config import (
    EXPECTED_EXPERIMENT,
    EXPECTED_FEATURES,
    ROOT,
    is_inside_research_coverage,
    load_research_manifest,
)


@lru_cache(maxsize=1)
def load_models():
    manifest = load_research_manifest()
    model_config = manifest["models"]
    artifacts = model_config["artifacts"]
    regression_name = model_config["selected_regressor"]
    regression_spec = artifacts[regression_name]
    classifier_spec = artifacts["visibility_classifier"]
    training_years = [
        row["year"]
        for row in manifest["dataset"]["by_year"]
        if row["split"] == "training"
    ]
    validation_year = next(
        row["year"]
        for row in manifest["dataset"]["by_year"]
        if row["split"] == "validation"
    )
    training_stations = sorted(city["station"] for city in manifest["cities"])

    def load_artifact(spec: dict, expected_target: str) -> dict:
        if spec.get("experiment") != EXPECTED_EXPERIMENT:
            raise ValueError("Model configuration has the wrong experiment identity")
        if spec.get("features") != EXPECTED_FEATURES:
            raise ValueError("Model configuration has unexpected feature names or order")
        artifact_path = (ROOT / spec["path"]).resolve()
        if not artifact_path.is_relative_to(ROOT):
            raise ValueError("Model artifact path escapes the repository root")
        if not artifact_path.is_file():
            raise FileNotFoundError(f"Required expanded model artifact missing: {artifact_path}")

        artifact = joblib.load(artifact_path)
        if artifact.get("experiment") != EXPECTED_EXPERIMENT:
            raise ValueError(f"Model artifact experiment mismatch: {artifact_path.name}")
        if artifact.get("target") != expected_target:
            raise ValueError(f"Model artifact target mismatch: {artifact_path.name}")
        if artifact.get("features") != EXPECTED_FEATURES:
            raise ValueError(f"Model artifact feature names or order mismatch: {artifact_path.name}")
        if artifact.get("training_years") != training_years:
            raise ValueError(f"Model artifact training period mismatch: {artifact_path.name}")
        if artifact.get("validation_year") != validation_year:
            raise ValueError(f"Model artifact validation period mismatch: {artifact_path.name}")
        if artifact.get("training_samples") != manifest["dataset"]["training_observations"]:
            raise ValueError(f"Model artifact training sample count mismatch: {artifact_path.name}")
        if sorted(artifact.get("training_stations", [])) != training_stations:
            raise ValueError(f"Model artifact station coverage mismatch: {artifact_path.name}")
        return artifact

    regressor = load_artifact(regression_spec, "visibility_m")
    classifier = load_artifact(classifier_spec, "visibility_below_1000m")

    if regressor["features"] != classifier["features"]:
        raise ValueError("Model feature mismatch")
    if classifier.get("threshold") != model_config["classification_threshold"]:
        raise ValueError("Classifier threshold does not match research metadata")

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
    features = build_features(
        latitude,
        longitude,
        temperature_c,
        dew_point_c,
        wind_speed_ms,
        timestamp
    )

    if not is_inside_research_coverage(latitude, longitude):
        raise ValueError(
            "Coordinates are outside the 15-station research inference envelope"
        )

    regressor, classifier = load_models()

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
    manifest = load_research_manifest()
    threshold = float(classifier["threshold"])

    return {
        "estimated_visibility_m": round(visibility, 2),

        "low_visibility_score": round(score, 4),

        "classification_threshold": threshold,

        "low_visibility_flag": score >= threshold,

        "relative_humidity_pct": round(
            features["relative_humidity"], 2
        ),

        "timestamp": timestamp.isoformat(),

        "model_version": manifest["experiment_id"],

        "model_experiment": manifest["experiment_id"],

        "regression_model": manifest["models"]["selected_regressor"],

        "forecast_validated": False,

        "road_level_validated": False,

        "disclaimer": (
            "Experimental weather estimate. "
            "Not a travel safety assessment."
        )
    }
