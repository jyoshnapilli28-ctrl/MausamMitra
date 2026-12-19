from datetime import datetime, timezone

import numpy as np
import pytest

from ml.inference.predictor import (
    build_features,
    load_models,
    predict_visibility
)


BASE = {
    "latitude": 28.567,
    "longitude": 77.103,
    "temperature_c": 5.0,
    "dew_point_c": 5.0,
    "wind_speed_ms": 0.5,
    "timestamp": datetime.fromisoformat(
        "2025-01-15T06:00:00+05:30"
    )
}


def test_model_loading():
    reg, clf = load_models()

    assert reg["model"] is not None
    assert clf["model"] is not None
    assert reg["features"] == clf["features"]


def test_model_caching():
    assert load_models() is load_models()


def test_feature_count():
    features = build_features(**BASE)

    assert len(features) == 11


def test_feature_names():
    reg, _ = load_models()

    features = build_features(**BASE)

    assert set(features) == set(reg["features"])


def test_features_are_finite():
    features = build_features(**BASE)

    assert np.isfinite(
        list(features.values())
    ).all()


def test_saturated_humidity():
    features = build_features(**BASE)

    assert features["relative_humidity"] == pytest.approx(
        100.0
    )


def test_dew_point_depression():
    features = build_features(**BASE)

    assert features["dew_point_depression"] == 0


def test_timezone_consistency():
    original = build_features(**BASE)

    utc_input = {
        **BASE,
        "timestamp": BASE["timestamp"].astimezone(
            timezone.utc
        )
    }

    converted = build_features(**utc_input)

    assert original == converted


def test_prediction_output():
    result = predict_visibility(**BASE)

    assert result["estimated_visibility_m"] >= 0

    assert 0 <= result["low_visibility_score"] <= 1

    assert isinstance(
        result["low_visibility_flag"], bool
    )

    assert result["classification_threshold"] == 0.10


def test_model_limitations():
    result = predict_visibility(**BASE)

    assert result["forecast_validated"] is False
    assert result["road_level_validated"] is False
    assert result["disclaimer"]


def test_deterministic_prediction():
    first = predict_visibility(**BASE)
    second = predict_visibility(**BASE)

    assert first == second


@pytest.mark.parametrize(
    "field,value",
    [
        ("latitude", 100),
        ("longitude", 200),
        ("temperature_c", 100),
        ("dew_point_c", -100),
        ("dew_point_c", 20),
        ("wind_speed_ms", -5),
        ("wind_speed_ms", 150),
        ("temperature_c", float("nan")),
        ("latitude", float("inf")),
        (
            "timestamp",
            datetime(2025, 1, 15, 6, 0)
        )
    ]
)
def test_invalid_inputs(field, value):
    inputs = {
        **BASE,
        field: value
    }

    with pytest.raises(ValueError):
        predict_visibility(**inputs)
