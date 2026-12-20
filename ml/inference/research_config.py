from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
MANIFEST_PATH = ROOT / "reports" / "winter_expansion" / "research_manifest.json"
EXPECTED_EXPERIMENT = "winter_expansion_15_cities"
EXPECTED_FEATURES = [
    "latitude",
    "longitude",
    "temperature_c",
    "dew_point_c",
    "wind_speed_ms",
    "relative_humidity",
    "dew_point_depression",
    "hour_sin",
    "hour_cos",
    "month_sin",
    "month_cos",
]


@lru_cache(maxsize=1)
def load_research_manifest() -> dict:
    if not MANIFEST_PATH.is_file():
        raise FileNotFoundError(
            f"Expanded research manifest is required: {MANIFEST_PATH}"
        )

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    if manifest.get("schema_version") != 1:
        raise ValueError("Unsupported expanded research manifest schema")
    if manifest.get("experiment_id") != EXPECTED_EXPERIMENT:
        raise ValueError("Research manifest experiment identity mismatch")
    if manifest.get("features") != EXPECTED_FEATURES:
        raise ValueError("Research manifest feature names or order are invalid")

    cities = manifest.get("cities")
    if not isinstance(cities, list) or len(cities) != 15:
        raise ValueError("Expanded experiment must define exactly 15 research stations")
    station_ids = {city.get("station") for city in cities}
    if len(station_ids) != 15 or None in station_ids:
        raise ValueError("Research station identifiers are missing or duplicated")

    dataset = manifest.get("dataset", {})
    models = manifest.get("models", {})
    if dataset.get("training_period") != "2021–2023" or dataset.get("validation_period") != "2024":
        raise ValueError("Expanded model chronological split metadata is inconsistent")

    validation_metrics = models.get("validation_metrics", [])
    winner = min(validation_metrics, key=lambda row: row["mae"], default=None)
    if (
        models.get("selection_metric") != "validation_mae"
        or models.get("selected_regressor") != "hist_gradient_boosting"
        or winner is None
        or winner.get("model") != models.get("selected_regressor")
    ):
        raise ValueError("Selected regression model does not match 2024 validation results")

    bounds = manifest.get("inference_coverage", {})
    required_bounds = {
        "min_latitude",
        "max_latitude",
        "min_longitude",
        "max_longitude",
    }
    if not required_bounds.issubset(bounds):
        raise ValueError("Expanded research inference bounds are incomplete")
    if not (
        bounds["min_latitude"] < bounds["max_latitude"]
        and bounds["min_longitude"] < bounds["max_longitude"]
    ):
        raise ValueError("Expanded research inference bounds are invalid")
    for city in cities:
        if not (
            bounds["min_latitude"] <= city["latitude"] <= bounds["max_latitude"]
            and bounds["min_longitude"] <= city["longitude"] <= bounds["max_longitude"]
        ):
            raise ValueError(f"{city['city']} lies outside the declared inference envelope")

    return manifest


def is_inside_research_coverage(latitude: float, longitude: float) -> bool:
    bounds = load_research_manifest()["inference_coverage"]
    return (
        bounds["min_latitude"] <= latitude <= bounds["max_latitude"]
        and bounds["min_longitude"] <= longitude <= bounds["max_longitude"]
    )
