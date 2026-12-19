from datetime import date, timedelta
from unittest.mock import Mock, patch

import pytest

from backend.services.daily_weather import (
    DAILY_FIELDS,
    fetch_daily_forecast,
)
from backend.services.weather import WeatherServiceError


def make_payload(days=7):
    dates = [
        (date(2026, 12, 19) + timedelta(days=i)).isoformat()
        for i in range(days)
    ]

    values = {
        "weather_code": 2,
        "temperature_2m_max": 28.0,
        "temperature_2m_min": 20.0,
        "apparent_temperature_max": 30.0,
        "apparent_temperature_min": 21.0,
        "daylight_duration": 40000,
        "precipitation_sum": 2.0,
        "precipitation_probability_max": 60,
        "rain_sum": 2.0,
        "snowfall_sum": 0.0,
        "wind_speed_10m_max": 5.0,
        "wind_gusts_10m_max": 10.0,
        "uv_index_max": 5.0,
    }

    daily = {"time": dates}
    units = {}

    for variable, (_, unit) in DAILY_FIELDS.items():
        daily[variable] = [values[variable]] * days
        units[variable] = unit

    daily["sunrise"] = [
        f"{day}T06:20" for day in dates
    ]
    daily["sunset"] = [
        f"{day}T17:30" for day in dates
    ]

    units["sunrise"] = "iso8601"
    units["sunset"] = "iso8601"

    return {
        "timezone": "Asia/Kolkata",
        "utc_offset_seconds": 19800,
        "daily_units": units,
        "daily": daily,
    }


def fetch_mocked(payload, days=7):
    response = Mock()
    response.json.return_value = payload

    with patch(
        "backend.services.daily_weather.requests.get",
        return_value=response,
    ):
        return fetch_daily_forecast(
            17.6868, 83.2185, days
        )


def test_valid_seven_day_forecast():
    result = fetch_mocked(make_payload())

    assert result["provider"] == "Open-Meteo"
    assert result["timezone"] == "Asia/Kolkata"
    assert result["records_count"] == 7
    assert len(result["records"]) == 7


def test_temperature_mapping():
    result = fetch_mocked(make_payload())
    record = result["records"][0]

    assert record["temperature_max_c"] == 28.0
    assert record["temperature_min_c"] == 20.0


def test_solar_time_timezone():
    result = fetch_mocked(make_payload())
    record = result["records"][0]

    assert record["sunrise"].endswith("+05:30")
    assert record["sunset"].endswith("+05:30")


def test_missing_optional_value():
    payload = make_payload()
    payload["daily"]["uv_index_max"][0] = None

    result = fetch_mocked(payload)

    assert result["records"][0]["uv_index_max"] is None
    assert result["records_count"] == 7


def test_invalid_probability():
    payload = make_payload()
    payload["daily"]["precipitation_probability_max"][0] = 150

    result = fetch_mocked(payload)

    assert result["records"][0][
        "precipitation_probability_max_pct"
    ] is None


def test_negative_rainfall():
    payload = make_payload()
    payload["daily"]["rain_sum"][0] = -5

    result = fetch_mocked(payload)

    assert result["records"][0]["rain_mm"] is None


def test_invalid_weather_code():
    payload = make_payload()
    payload["daily"]["weather_code"][0] = 999

    result = fetch_mocked(payload)

    assert result["records"][0]["weather_code"] is None


def test_invalid_units():
    payload = make_payload()
    payload["daily_units"]["temperature_2m_max"] = "°F"

    result = fetch_mocked(payload)

    assert result["records"][0]["temperature_max_c"] is None


def test_inverted_temperature_range():
    payload = make_payload()
    payload["daily"]["temperature_2m_max"][0] = 10

    result = fetch_mocked(payload)
    record = result["records"][0]

    assert record["temperature_max_c"] is None
    assert record["temperature_min_c"] is None


def test_invalid_timezone_offset():
    payload = make_payload()
    payload["utc_offset_seconds"] = 0

    with pytest.raises(WeatherServiceError):
        fetch_mocked(payload)


def test_nonconsecutive_dates():
    payload = make_payload()
    payload["daily"]["time"][1] = "2026-12-30"

    with pytest.raises(WeatherServiceError):
        fetch_mocked(payload)


def test_incomplete_daily_records():
    payload = make_payload()
    payload["daily"]["time"].pop()

    with pytest.raises(WeatherServiceError):
        fetch_mocked(payload)


def test_provider_connection_failure():
    import requests

    with patch(
        "backend.services.daily_weather.requests.get",
        side_effect=requests.ConnectionError("Offline"),
    ):
        with pytest.raises(WeatherServiceError):
            fetch_daily_forecast(17.6868, 83.2185, 7)


def test_single_day_forecast():
    result = fetch_mocked(make_payload(1), days=1)

    assert result["records_count"] == 1
