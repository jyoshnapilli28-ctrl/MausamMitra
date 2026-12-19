from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.main import app
from backend.services.geocoding import GeocodingError
from backend.services.weather import WeatherServiceError


client = TestClient(app)


VALID_PREDICTION = {
    "latitude": 28.567,
    "longitude": 77.103,
    "temperature_c": 5,
    "dew_point_c": 5,
    "wind_speed_ms": 0.5,
    "timestamp": "2025-01-15T06:00:00+05:30"
}


def test_root():

    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["application"] == "FrostRoute"


def test_health():

    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_model_info():

    response = client.get("/api/v1/model/info")

    assert response.status_code == 200
    assert response.json()["feature_count"] == 11


def test_request_tracking():

    response = client.get("/health")

    assert "X-Request-ID" in response.headers
    assert "X-Process-Time" in response.headers


def test_prediction():

    response = client.post(
        "/api/v1/ml/predict",
        json=VALID_PREDICTION
    )

    assert response.status_code == 200

    data = response.json()

    assert data["estimated_visibility_m"] >= 0
    assert 0 <= data["low_visibility_score"] <= 1
    assert data["forecast_validated"] is False
    assert data["road_level_validated"] is False


def test_invalid_latitude():

    payload = {
        **VALID_PREDICTION,
        "latitude": 150
    }

    response = client.post(
        "/api/v1/ml/predict",
        json=payload
    )

    assert response.status_code == 422


def test_invalid_longitude():

    payload = {
        **VALID_PREDICTION,
        "longitude": 200
    }

    response = client.post(
        "/api/v1/ml/predict",
        json=payload
    )

    assert response.status_code == 422


def test_invalid_dew_point():

    payload = {
        **VALID_PREDICTION,
        "dew_point_c": 20
    }

    response = client.post(
        "/api/v1/ml/predict",
        json=payload
    )

    assert response.status_code == 422


def test_negative_wind_speed():

    payload = {
        **VALID_PREDICTION,
        "wind_speed_ms": -5
    }

    response = client.post(
        "/api/v1/ml/predict",
        json=payload
    )

    assert response.status_code == 422


def test_naive_timestamp():

    payload = {
        **VALID_PREDICTION,
        "timestamp": "2025-01-15T06:00:00"
    }

    response = client.post(
        "/api/v1/ml/predict",
        json=payload
    )

    assert response.status_code == 422


def test_missing_field():

    payload = VALID_PREDICTION.copy()

    del payload["temperature_c"]

    response = client.post(
        "/api/v1/ml/predict",
        json=payload
    )

    assert response.status_code == 422


def test_extra_field():

    payload = {
        **VALID_PREDICTION,
        "unknown_field": 100
    }

    response = client.post(
        "/api/v1/ml/predict",
        json=payload
    )

    assert response.status_code == 422


def test_location_search():

    mock_results = [{
        "name": "New Delhi",
        "latitude": 28.6138954,
        "longitude": 77.2090057
    }]

    with patch(
        "backend.api.intelligence.search_location",
        return_value=mock_results
    ):

        response = client.get(
            "/api/v1/locations/search",
            params={"q": "New Delhi"}
        )

    assert response.status_code == 200
    assert response.json()["count"] == 1


def test_geocoding_failure():

    with patch(
        "backend.api.intelligence.search_location",
        side_effect=GeocodingError("Mock failure")
    ):

        response = client.get(
            "/api/v1/locations/search",
            params={"q": "New Delhi"}
        )

    assert response.status_code == 502


def test_weather_failure():

    with patch(
        "backend.api.intelligence.fetch_forecast",
        side_effect=WeatherServiceError("Mock failure")
    ):

        response = client.post(
            "/api/v1/weather/forecast",
            json={
                "latitude": 28.567,
                "longitude": 77.103,
                "forecast_days": 1
            }
        )

    assert response.status_code == 502


def test_invalid_forecast_days():

    response = client.post(
        "/api/v1/weather/forecast",
        json={
            "latitude": 28.567,
            "longitude": 77.103,
            "forecast_days": 30
        }
    )

    assert response.status_code == 422


def test_same_origin_destination():

    response = client.post(
        "/api/v1/analysis",
        json={
            "origin": {
                "latitude": 28.567,
                "longitude": 77.103
            },
            "destination": {
                "latitude": 28.567,
                "longitude": 77.103
            },
            "reference_time":
                "2026-12-19T12:00:00+05:30"
        }
    )

    assert response.status_code == 422


def test_unknown_endpoint():

    response = client.get("/unknown")

    assert response.status_code == 404


def test_analysis_busy():

    from backend.core.middleware import analysis_lock

    analysis_lock.acquire()

    try:

        response = client.post(
            "/api/v1/analysis",
            json={}
        )

        assert response.status_code == 429
        assert "Retry-After" in response.headers

    finally:

        analysis_lock.release()
