from datetime import timezone
from unittest.mock import Mock

import pytest
import requests

from backend.services.batch_weather import (
    FIELDS,
    read_field,
    parse_location,
    fetch_batch,
    fetch_batch_weather,
    WeatherServiceError,
)


def make_forecast(lat=28.5, lon=77.1):
    return {
        "latitude": lat,
        "longitude": lon,
        "utc_offset_seconds": 0,
        "hourly_units": {
            field: config[1]
            for field, config in FIELDS.items()
        },
        "hourly": {
            "time": [
                "2026-12-20T10:00",
                "2026-12-20T11:00",
            ],
            **{
                field: [1, 1]
                for field in FIELDS
            },
        },
    }


def test_valid_location_forecast():
    result = parse_location(
        make_forecast(), 28.5, 77.1
    )

    assert len(result["records"]) == 2
    assert result["grid_distance_km"] == 0

    record = result["records"][0]

    assert record["timestamp"].tzinfo == timezone.utc
    assert record["temperature_c"] == 1
    assert len(record) == len(FIELDS) + 1


def test_missing_field_preserves_forecast():
    data = make_forecast()
    del data["hourly"]["visibility"]

    result = parse_location(data, 28.5, 77.1)

    assert result["records"][0]["provider_visibility_m"] is None
    assert result["records"][0]["temperature_c"] == 1


@pytest.mark.parametrize("value", [
    None, True, "20", float("nan"),
    float("inf"), -101, 71,
])
def test_invalid_temperature(value):
    assert read_field(
        {"temperature_2m": [value]},
        {"temperature_2m": "°C"},
        "temperature_2m", 0, 1,
    ) is None


def test_zero_measurement_preserved():
    assert read_field(
        {"visibility": [0]},
        {"visibility": "m"},
        "visibility", 0, 1,
    ) == 0


def test_incorrect_units():
    assert read_field(
        {"wind_speed_10m": [10]},
        {"wind_speed_10m": "km/h"},
        "wind_speed_10m", 0, 1,
    ) is None


def test_incorrect_array_length():
    assert read_field(
        {"temperature_2m": [20]},
        {"temperature_2m": "°C"},
        "temperature_2m", 0, 2,
    ) is None


def test_invalid_weather_code():
    assert read_field(
        {"weather_code": [42]},
        {"weather_code": "wmo code"},
        "weather_code", 0, 1,
    ) is None


def test_invalid_day_indicator():
    assert read_field(
        {"is_day": [0.5]},
        {"is_day": ""},
        "is_day", 0, 1,
    ) is None


def test_unexpected_timezone():
    data = make_forecast()
    data["utc_offset_seconds"] = 19800

    with pytest.raises(WeatherServiceError):
        parse_location(data, 28.5, 77.1)


def test_distant_grid_rejected():
    with pytest.raises(WeatherServiceError):
        parse_location(
            make_forecast(), 18.5, 83.1
        )


def test_unordered_timestamps():
    data = make_forecast()
    data["hourly"]["time"].reverse()

    with pytest.raises(WeatherServiceError):
        parse_location(data, 28.5, 77.1)


def test_duplicate_timestamps():
    data = make_forecast()
    data["hourly"]["time"][1] = (
        data["hourly"]["time"][0]
    )

    with pytest.raises(WeatherServiceError):
        parse_location(data, 28.5, 77.1)


def test_single_location_response(monkeypatch):
    response = Mock()
    response.json.return_value = make_forecast()

    get = Mock(return_value=response)

    monkeypatch.setattr(
        "backend.services.batch_weather.requests.get",
        get,
    )

    result = fetch_batch([(28.5, 77.1)])

    assert result[(28.5, 77.1)]["status"] == "available"
    get.assert_called_once()


def test_provider_count_mismatch(monkeypatch):
    response = Mock()
    response.json.return_value = []

    monkeypatch.setattr(
        "backend.services.batch_weather.requests.get",
        Mock(return_value=response),
    )

    with pytest.raises(WeatherServiceError):
        fetch_batch([(28.5, 77.1)])


def test_provider_timeout(monkeypatch):
    monkeypatch.setattr(
        "backend.services.batch_weather.requests.get",
        Mock(side_effect=requests.Timeout),
    )

    with pytest.raises(WeatherServiceError):
        fetch_batch([(28.5, 77.1)])


def test_partial_location_failure(monkeypatch):
    response = Mock()
    response.json.return_value = [
        make_forecast(),
        {},
    ]

    monkeypatch.setattr(
        "backend.services.batch_weather.requests.get",
        Mock(return_value=response),
    )

    result = fetch_batch([
        (28.5, 77.1),
        (29.5, 77.1),
    ])

    assert result[(28.5, 77.1)]["status"] == "available"
    assert result[(29.5, 77.1)]["status"] == "unavailable"


def test_deduplication_and_batch_limits(monkeypatch):
    locations = [
        (28.0 + i * 0.01, 77.1)
        for i in range(13)
    ]

    def fake_batch(batch):
        return {
            point: {"status": "available"}
            for point in batch
        }

    fetch = Mock(side_effect=fake_batch)

    monkeypatch.setattr(
        "backend.services.batch_weather.fetch_batch",
        fetch,
    )

    result = fetch_batch_weather(
        locations + [locations[0]]
    )

    assert result["requested_locations"] == 14
    assert result["unique_locations"] == 13
    assert result["request_count"] == 2
    assert len(result["locations"]) == 13

    assert [
        len(call.args[0])
        for call in fetch.call_args_list
    ] == [12, 1]


def test_batch_failure_preserves_other_batches(monkeypatch):
    locations = [
        (28.0 + i * 0.01, 77.1)
        for i in range(13)
    ]

    fetch = Mock(side_effect=[
        WeatherServiceError("Synthetic failure"),
        {locations[-1]: {"status": "available"}},
    ])

    monkeypatch.setattr(
        "backend.services.batch_weather.fetch_batch",
        fetch,
    )

    result = fetch_batch_weather(locations)

    assert result["request_count"] == 2
    assert result["locations"][locations[0]]["status"] == "unavailable"
    assert result["locations"][locations[-1]]["status"] == "available"


@pytest.mark.parametrize("count", [0, 37])
def test_invalid_total_location_count(count):
    with pytest.raises(ValueError):
        fetch_batch_weather([(28.5, 77.1)] * count)
