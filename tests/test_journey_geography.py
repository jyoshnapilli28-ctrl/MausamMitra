from copy import deepcopy
from unittest.mock import Mock

import pytest

from backend.optimization.journey_geography import (
    enrich_journey_geography,
)


def make_routes():
    return [
        {
            "route_id": "route-1",
            "samples": [
                {
                    "sample_id": 1,
                    "latitude": 28.5,
                    "longitude": 77.1,
                    "weather_status": "available",
                    "forecast": {"status": "available"},
                },
                {
                    "sample_id": 2,
                    "latitude": 29.5,
                    "longitude": 77.1,
                },
            ],
        },
        {
            "route_id": "route-2",
            "samples": [
                {
                    "sample_id": 1,
                    "latitude": 28.5,
                    "longitude": 77.1,
                },
                {
                    "sample_id": 2,
                    "latitude": 30.5,
                    "longitude": 77.1,
                },
            ],
        },
    ]


def make_location(name=None, state=None):
    return {
        "locality": name,
        "state": state,
        "district": None,
        "geonameid": "101" if name else None,
        "distance_km": 1 if name else None,
        "feature_code": "PPL" if name else None,
        "display_name": (
            f"Near {name}" if name
            else state or "Location unavailable"
        ),
        "status": "available" if name else "unavailable",
        "approximate": True,
        "source": "GeoNames",
    }


@pytest.fixture
def lookup(monkeypatch):
    mock = Mock(
        return_value=make_location("Alpha", "State A")
    )

    monkeypatch.setattr(
        "backend.optimization.journey_geography.nearest_locality",
        mock,
    )

    return mock


def test_complete_coverage(lookup):
    result = enrich_journey_geography(make_routes())

    summary = result["summary"]

    assert summary["total_samples"] == 4
    assert summary["resolved_samples"] == 4
    assert summary["coverage_pct"] == 100
    assert summary["external_lookup_requests"] == 0


def test_duplicate_coordinates_cached(lookup):
    result = enrich_journey_geography(make_routes())

    assert lookup.call_count == 3
    assert result["summary"]["unique_coordinates"] == 3


def test_mixed_coverage(lookup):
    lookup.side_effect = [
        make_location("Alpha", "State A"),
        make_location(state="State B"),
        make_location(),
    ]

    result = enrich_journey_geography(make_routes())

    summary = result["summary"]

    assert summary["resolved_samples"] == 2
    assert summary["state_only_samples"] == 1
    assert summary["unavailable_samples"] == 1
    assert summary["coverage_pct"] == 50


@pytest.mark.parametrize("error", [OSError, ValueError])
def test_lookup_failure(lookup, error):
    lookup.side_effect = error("Synthetic failure")

    result = enrich_journey_geography(make_routes())

    assert result["summary"]["unavailable_samples"] == 4
    assert result["summary"]["coverage_pct"] == 0


def test_weather_information_preserved(lookup):
    result = enrich_journey_geography(make_routes())

    sample = result["routes"][0]["samples"][0]

    assert sample["weather_status"] == "available"
    assert sample["forecast"] == {"status": "available"}
    assert sample["location"]["locality"] == "Alpha"


def test_original_routes_not_modified(lookup):
    routes = make_routes()
    original = deepcopy(routes)

    enrich_journey_geography(routes)

    assert routes == original


def test_cached_locations_are_copied(lookup):
    result = enrich_journey_geography(make_routes())

    first = result["routes"][0]["samples"][0]["location"]
    second = result["routes"][1]["samples"][0]["location"]

    assert first == second
    assert first is not second


def test_empty_routes(lookup):
    result = enrich_journey_geography([])

    assert result["routes"] == []
    assert result["summary"]["total_samples"] == 0
    assert result["summary"]["coverage_pct"] == 0

    lookup.assert_not_called()
