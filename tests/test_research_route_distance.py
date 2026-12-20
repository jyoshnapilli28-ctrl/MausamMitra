from datetime import datetime, timedelta, timezone
from unittest.mock import Mock

from fastapi.testclient import TestClient

from backend.main import app


client = TestClient(app)


def make_route(distance_km: float) -> dict:
    return {
        "route_id": "route_1",
        "distance_km": distance_km,
        "duration_minutes": 420,
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [77.209, 28.614],
                [74.872, 31.634],
            ],
        },
        "geometry_points": 2,
    }


def make_locations() -> dict:
    return {
        "origin": {"latitude": 28.614, "longitude": 77.209},
        "destination": {"latitude": 31.634, "longitude": 74.872},
    }


def test_spatial_analysis_reports_actual_road_distance_and_limit(monkeypatch):
    monkeypatch.setattr(
        "backend.api.analysis.fetch_routes",
        Mock(return_value=[make_route(642.7)]),
    )
    payload = {
        **make_locations(),
        "reference_time": (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat(),
        "interval_km": 30,
    }

    response = client.post("/api/v1/analysis", json=payload)

    assert response.status_code == 422
    assert response.json()["detail"] == (
        "No route is within the 600 km OSRM road-distance limit. "
        "route_1: OSRM road distance 642.7 km exceeds the 600 km prototype limit"
    )


def test_scenario_comparison_reports_actual_road_distance_and_limit(monkeypatch):
    monkeypatch.setattr(
        "backend.api.scenarios.fetch_routes",
        Mock(return_value=[make_route(642.7)]),
    )
    now = datetime.now(timezone.utc)
    payload = {
        **make_locations(),
        "reference_times": [
            (now + timedelta(hours=1)).isoformat(),
            (now + timedelta(hours=4)).isoformat(),
        ],
        "interval_km": 30,
    }

    response = client.post("/api/v1/scenarios/compare", json=payload)

    assert response.status_code == 422
    assert response.json()["detail"] == (
        "OSRM road route is 642.7 km; the prototype limit is 600 km"
    )


def test_scenario_comparison_handles_empty_routing_response(monkeypatch):
    monkeypatch.setattr(
        "backend.api.scenarios.fetch_routes",
        Mock(return_value=[]),
    )
    now = datetime.now(timezone.utc)
    payload = {
        **make_locations(),
        "reference_times": [
            (now + timedelta(hours=1)).isoformat(),
            (now + timedelta(hours=4)).isoformat(),
        ],
        "interval_km": 30,
    }

    response = client.post("/api/v1/scenarios/compare", json=payload)

    assert response.status_code == 422
    assert response.json()["detail"] == (
        "OSRM returned no candidate routes for these locations"
    )
