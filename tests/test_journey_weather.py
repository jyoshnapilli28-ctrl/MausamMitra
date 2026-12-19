from datetime import datetime, timezone
from unittest.mock import Mock

import pytest

from backend.optimization.journey_weather import (
    WEATHER_FIELDS,
    normalize_timestamp,
    match_forecast,
    enrich_journey_weather,
)


def make_records():
    return [
        {
            "timestamp": f"2026-12-20T{hour}:00:00Z",
            **{
                field: 1.0
                for field in WEATHER_FIELDS
            },
        }
        for hour in (10, 11, 12)
    ]


def test_timezone_normalization():
    result = normalize_timestamp(
        "2026-12-20T15:30:00+05:30"
    )

    assert result.hour == 10
    assert result.minute == 0
    assert result.tzinfo == timezone.utc


@pytest.mark.parametrize("value", [
    "2026-12-20T10:00:00",
    "invalid",
    None,
    123,
])
def test_invalid_timestamp(value):
    with pytest.raises(ValueError):
        normalize_timestamp(value)


def test_exact_forecast_match():
    result = match_forecast(
        make_records(),
        "2026-12-20T11:00:00Z",
    )

    assert result["status"] == "available"
    assert result["time_difference_minutes"] == 0
    assert result["missing_fields"] == []


def test_nearest_forecast_match():
    result = match_forecast(
        make_records(),
        "2026-12-20T10:40:00Z",
    )

    assert result["forecast_timestamp"].hour == 11
    assert result["time_difference_minutes"] == 20


def test_equal_distance_prefers_earlier():
    result = match_forecast(
        make_records(),
        "2026-12-20T10:30:00Z",
    )

    assert result["forecast_timestamp"].hour == 10
    assert result["time_difference_minutes"] == 30


@pytest.mark.parametrize("target", [
    "2026-12-20T09:59:00Z",
    "2026-12-20T12:01:00Z",
])
def test_outside_forecast_period(target):
    assert match_forecast(
        make_records(), target
    )["status"] == "unavailable"


def test_forecast_gap_exceeds_tolerance():
    records = make_records()
    del records[1]

    result = match_forecast(
        records,
        "2026-12-20T11:00:00Z",
    )

    assert result["status"] == "unavailable"


def test_partial_weather():
    records = make_records()
    records[0]["temperature_c"] = None

    result = match_forecast(
        records,
        "2026-12-20T10:00:00Z",
    )

    assert result["status"] == "partial"
    assert result["missing_fields"] == ["temperature_c"]


def test_all_weather_missing():
    records = make_records()

    for field in WEATHER_FIELDS:
        records[0][field] = None

    assert match_forecast(
        records,
        "2026-12-20T10:00:00Z",
    )["status"] == "unavailable"


def test_empty_forecast():
    assert match_forecast(
        [],
        "2026-12-20T10:00:00Z",
    )["status"] == "unavailable"


def test_unordered_forecast():
    with pytest.raises(ValueError):
        match_forecast(
            list(reversed(make_records())),
            "2026-12-20T10:00:00Z",
        )


def test_empty_journey():
    with pytest.raises(ValueError):
        enrich_journey_weather([])


def test_journey_weather_enrichment(monkeypatch):
    routes = [{
        "route_id": "route-1",
        "samples": [
            {
                "sample_id": i,
                "latitude": lat,
                "longitude": 77.1,
                "estimated_timestamp":
                    "2026-12-20T10:00:00Z",
            }
            for i, lat in enumerate(
                [28.5, 29.5, 30.5], start=1
            )
        ],
    }]

    partial = make_records()
    partial[0]["temperature_c"] = None

    def available(lat, records):
        return {
            "status": "available",
            "forecast": {
                "records": records,
                "grid_latitude": lat,
                "grid_longitude": 77.1,
                "grid_distance_km": 0,
            },
        }

    batch = Mock(return_value={
        "provider": "Open-Meteo",
        "retrieved_at": datetime.now(timezone.utc),
        "request_count": 1,
        "unique_locations": 3,
        "locations": {
            (28.5, 77.1): available(
                28.5, make_records()
            ),
            (29.5, 77.1): available(
                29.5, partial
            ),
            (30.5, 77.1): {
                "status": "unavailable",
                "reason": "Synthetic provider failure",
            },
        },
    })

    monkeypatch.setattr(
        "backend.optimization.journey_weather.fetch_batch_weather",
        batch,
    )

    result = enrich_journey_weather(routes)

    assert result["status"] == "partial"
    assert result["available_samples"] == 1
    assert result["partial_samples"] == 1
    assert result["unavailable_samples"] == 1
    assert result["coverage_pct"] == 66.67
    assert result["road_level_validated"] is False

    samples = result["routes"][0]["samples"]

    assert [
        sample["forecast"]["status"]
        for sample in samples
    ] == ["available", "partial", "unavailable"]

    assert "forecast" not in routes[0]["samples"][0]

    batch.assert_called_once()
