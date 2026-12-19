from datetime import datetime, timedelta, timezone
from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient

from backend.main import app
from backend.services.routing import RoutingError


client = TestClient(app)

URL = "/api/v1/journey/plan"


def make_payload():
    return {
        "origin": {
            "latitude": 28.567,
            "longitude": 77.103,
        },
        "destination": {
            "latitude": 30.733,
            "longitude": 76.883,
        },
        "departure_time": (
            datetime.now(timezone.utc)
            + timedelta(hours=1)
        ).isoformat(),
    }


def make_route(route_id="route-1", distance=270):
    return {
        "route_id": route_id,
        "distance_km": distance,
        "duration_minutes": 240,
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [77.103, 28.567],
                [76.950, 29.500],
                [76.883, 30.733],
            ],
        },
        "geometry_points": 3,
        "provider": "OSRM",
        "traffic_validated": False,
        "disclaimer": "Synthetic test route",
    }


@pytest.fixture
def providers(monkeypatch):
    routing = Mock(return_value=[make_route()])

    weather = Mock(
        side_effect=AssertionError(
            "Unexpected weather request"
        )
    )

    locality = Mock(return_value={
        "locality": "Test locality",
        "state": "Test state",
        "district": None,
        "geonameid": "123",
        "distance_km": 1.0,
        "feature_code": "PPL",
        "display_name": "Near Test locality",
        "status": "available",
        "approximate": True,
        "source": "GeoNames",
    })

    monkeypatch.setattr(
        "backend.api.journey.fetch_routes",
        routing,
    )

    monkeypatch.setattr(
        "backend.api.journey.enrich_journey_weather",
        weather,
    )

    monkeypatch.setattr(
        "backend.optimization.journey_geography.nearest_locality",
        locality,
    )

    return routing, weather, locality


def test_journey_success(providers):
    routing, weather, locality = providers

    response = client.post(URL, json=make_payload())

    assert response.status_code == 200

    result = response.json()

    assert result["application"] == "MausamMitra"
    assert result["status"] == "routes_ready"
    assert result["planner_version"] == "0.3.0"
    assert result["planned_routes"] == 1
    assert result["weather_status"] == "not_requested"
    assert result["ml_status"] == "not_requested"
    assert result["traffic_validated"] is False
    assert result["road_level_validated"] is False

    assert result["geography_summary"]["coverage_pct"] == 100

    routing.assert_called_once()
    weather.assert_not_called()
    assert locality.call_count > 0


def test_route_and_sample_limits(providers):
    routing, _, _ = providers

    routing.return_value = [
        make_route(f"route-{i}")
        for i in range(5)
    ]

    response = client.post(URL, json=make_payload())

    assert response.status_code == 200

    result = response.json()

    assert result["available_routes"] == 5
    assert result["planned_routes"] == 3
    assert result["total_samples"] <= 36
    assert len(result["skipped_routes"]) == 2

    assert result["total_samples"] == sum(
        route["sample_count"]
        for route in result["routes"]
    )


def test_estimated_arrival_times(providers):
    response = client.post(URL, json=make_payload())

    assert response.status_code == 200

    route = response.json()["routes"][0]

    departure = datetime.fromisoformat(
        route["estimated_departure"]
    )

    arrival = datetime.fromisoformat(
        route["estimated_arrival"]
    )

    assert arrival - departure == timedelta(minutes=240)

    samples = route["samples"]

    assert samples[0]["estimated_elapsed_minutes"] == 0
    assert samples[-1]["estimated_elapsed_minutes"] == 240

    times = [
        datetime.fromisoformat(sample["estimated_timestamp"])
        for sample in samples
    ]

    assert times == sorted(times)
    assert times[0] == departure
    assert times[-1] == arrival


def test_identical_locations_rejected(providers):
    routing, _, _ = providers

    payload = make_payload()
    payload["destination"] = payload["origin"].copy()

    assert client.post(URL, json=payload).status_code == 422
    routing.assert_not_called()


def test_invalid_coordinates_rejected(providers):
    routing, _, _ = providers

    payload = make_payload()
    payload["origin"]["latitude"] = 100

    assert client.post(URL, json=payload).status_code == 422
    routing.assert_not_called()


def test_unknown_field_rejected(providers):
    routing, _, _ = providers

    payload = make_payload()
    payload["unexpected"] = True

    assert client.post(URL, json=payload).status_code == 422
    routing.assert_not_called()


def test_naive_departure_rejected(providers):
    routing, _, _ = providers

    payload = make_payload()
    payload["departure_time"] = (
        datetime.now(timezone.utc)
        + timedelta(hours=1)
    ).replace(tzinfo=None).isoformat()

    assert client.post(URL, json=payload).status_code == 422
    routing.assert_not_called()


@pytest.mark.parametrize("hours", [-1, 73])
def test_departure_outside_window(providers, hours):
    routing, _, _ = providers

    payload = make_payload()
    payload["departure_time"] = (
        datetime.now(timezone.utc)
        + timedelta(hours=hours)
    ).isoformat()

    assert client.post(URL, json=payload).status_code == 422
    routing.assert_not_called()


def test_routing_provider_failure(providers):
    routing, _, _ = providers

    routing.side_effect = RoutingError(
        "Synthetic provider failure"
    )

    assert client.post(
        URL, json=make_payload()
    ).status_code == 502


def test_no_route_candidates(providers):
    routing, _, _ = providers
    routing.return_value = []

    assert client.post(
        URL, json=make_payload()
    ).status_code == 422


def test_route_distance_limit(providers):
    routing, _, _ = providers
    routing.return_value = [
        make_route(distance=5001)
    ]

    assert client.post(
        URL, json=make_payload()
    ).status_code == 422


def test_invalid_geometry_failure(providers):
    routing, _, _ = providers

    route = make_route()
    route["geometry"]["coordinates"] = []

    routing.return_value = [route]

    assert client.post(
        URL, json=make_payload()
    ).status_code == 502


def test_invalid_route_does_not_remove_valid_route(providers):
    routing, _, _ = providers

    invalid = make_route("invalid")
    invalid["geometry"]["coordinates"] = []

    routing.return_value = [
        invalid,
        make_route("valid"),
    ]

    response = client.post(URL, json=make_payload())

    assert response.status_code == 200

    result = response.json()

    assert result["planned_routes"] == 1
    assert result["routes"][0]["route_id"] == "valid"
    assert len(result["skipped_routes"]) == 1


def test_locality_failure_preserves_journey(providers):
    _, _, locality = providers

    locality.side_effect = OSError(
        "Synthetic missing dataset"
    )

    response = client.post(URL, json=make_payload())

    assert response.status_code == 200

    result = response.json()

    assert result["geography_summary"]["coverage_pct"] == 0

    assert (
        result["geography_summary"]["unavailable_samples"]
        == result["total_samples"]
    )


@pytest.mark.parametrize("mode", [
    "available",
    "partial",
    "unavailable",
])
def test_weather_enabled_journey(
    providers, monkeypatch, mode
):
    from backend.optimization.journey_weather import (
        WEATHER_FIELDS,
        enrich_journey_weather,
    )

    routing, _, locality = providers

    monkeypatch.setattr(
        "backend.api.journey.enrich_journey_weather",
        enrich_journey_weather,
    )

    payload = make_payload()
    payload["include_weather"] = True

    departure = datetime.fromisoformat(
        payload["departure_time"]
    )

    def fake_batch(locations):
        results = {}

        for index, point in enumerate(
            dict.fromkeys(locations)
        ):
            lat, lon = point

            if mode == "unavailable":
                results[point] = {
                    "status": "unavailable",
                    "reason": "Synthetic provider failure",
                }
                continue

            records = []

            for hour in range(6):
                weather = {
                    field: 1.0
                    for field in WEATHER_FIELDS
                }

                if mode == "partial" and index == 0:
                    weather["temperature_c"] = None

                records.append({
                    "timestamp": (
                        departure + timedelta(hours=hour)
                    ),
                    **weather,
                })

            results[point] = {
                "status": "available",
                "forecast": {
                    "records": records,
                    "grid_latitude": lat,
                    "grid_longitude": lon,
                    "grid_distance_km": 0,
                },
            }

        return {
            "provider": "Open-Meteo",
            "retrieved_at": datetime.now(timezone.utc),
            "request_count": 1,
            "unique_locations": len(results),
            "locations": results,
        }

    batch = Mock(side_effect=fake_batch)

    monkeypatch.setattr(
        "backend.optimization.journey_weather.fetch_batch_weather",
        batch,
    )

    response = client.post(URL, json=payload)

    assert response.status_code == 200

    result = response.json()

    assert result["weather_status"] == mode
    assert result["planner_version"] == "0.3.0"
    assert result["geography_summary"]["coverage_pct"] == 100
    assert result["road_level_validated"] is False
    assert result["attribution"]["weather"] == "Open-Meteo"

    summary = result["weather_summary"]

    assert summary["total_samples"] == result["total_samples"]

    assert summary["coverage_pct"] == (
        0 if mode == "unavailable" else 100
    )

    for route in result["routes"]:
        for sample in route["samples"]:
            assert (
                sample["weather_status"]
                == sample["forecast"]["status"]
            )

            assert sample["location"]["status"] == "available"

    batch.assert_called_once()
    routing.assert_called_once()
