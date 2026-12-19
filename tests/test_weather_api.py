from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.main import app
from backend.services.weather import WeatherServiceError


client = TestClient(app)

URL = "/api/v1/weather/forecast"

PAYLOAD = {
    "latitude": 17.6868,
    "longitude": 83.2185,
    "forecast_days": 7,
}

HOURLY = {
    "provider": "Open-Meteo",
    "records_count": 1,
    "records": [
        {
            "timestamp": "2026-12-19T12:00:00+00:00",
            "temperature_c": 25.0,
            "relative_humidity_pct": 75.0,
            "wind_speed_ms": 4.0,
            "dew_point_c": 20.0,
            "provider_visibility_m": 8000.0,
        }
    ],
}

DAILY = {
    "provider": "Open-Meteo",
    "timezone": "Asia/Kolkata",
    "records_count": 7,
    "records": [
        {
            "date": f"2026-12-{day}",
            "temperature_max_c": 28.0,
            "temperature_min_c": 20.0,
        }
        for day in range(19, 26)
    ],
}


@patch("backend.api.intelligence.fetch_daily_forecast")
@patch("backend.api.intelligence.fetch_forecast")
def test_hourly_only_default(hourly, daily):
    hourly.return_value = HOURLY.copy()

    response = client.post(URL, json=PAYLOAD)

    assert response.status_code == 200
    assert "daily" not in response.json()
    daily.assert_not_called()


@patch("backend.api.intelligence.fetch_daily_forecast")
@patch("backend.api.intelligence.fetch_forecast")
def test_hourly_and_daily_success(hourly, daily):
    hourly.return_value = HOURLY.copy()
    daily.return_value = DAILY.copy()

    response = client.post(
        URL,
        json={**PAYLOAD, "include_daily": True},
    )

    assert response.status_code == 200

    result = response.json()

    assert result["daily_status"] == "available"
    assert result["daily"]["records_count"] == 7
    assert result["records"] == HOURLY["records"]

    daily.assert_called_once_with(
        latitude=17.6868,
        longitude=83.2185,
        forecast_days=7,
    )


@patch("backend.api.intelligence.fetch_daily_forecast")
@patch("backend.api.intelligence.fetch_forecast")
def test_daily_failure_preserves_hourly(hourly, daily):
    hourly.return_value = HOURLY.copy()

    daily.side_effect = WeatherServiceError(
        "Daily provider unavailable"
    )

    response = client.post(
        URL,
        json={**PAYLOAD, "include_daily": True},
    )

    assert response.status_code == 200

    result = response.json()

    assert result["daily"] is None
    assert result["daily_status"] == "unavailable"
    assert result["records"] == HOURLY["records"]


@patch("backend.api.intelligence.fetch_daily_forecast")
@patch("backend.api.intelligence.fetch_forecast")
def test_hourly_provider_failure(hourly, daily):
    hourly.side_effect = WeatherServiceError(
        "Hourly provider unavailable"
    )

    response = client.post(
        URL,
        json={**PAYLOAD, "include_daily": True},
    )

    assert response.status_code == 502
    daily.assert_not_called()


@patch("backend.api.intelligence.fetch_forecast")
def test_invalid_forecast_duration(hourly):
    response = client.post(
        URL,
        json={**PAYLOAD, "forecast_days": 8},
    )

    assert response.status_code == 422
    hourly.assert_not_called()


@patch("backend.api.intelligence.fetch_forecast")
def test_invalid_coordinates(hourly):
    response = client.post(
        URL,
        json={**PAYLOAD, "latitude": 100},
    )

    assert response.status_code == 422
    hourly.assert_not_called()


@patch("backend.api.intelligence.fetch_forecast")
def test_unknown_request_field(hourly):
    response = client.post(
        URL,
        json={**PAYLOAD, "unknown_field": True},
    )

    assert response.status_code == 422
    hourly.assert_not_called()
