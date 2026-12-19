from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, HTTPException

from backend.schemas.requests import (
    ScenarioComparisonRequest
)

from backend.services.routing import (
    fetch_routes,
    RoutingError
)

from backend.optimization.sampling import (
    sample_geometry
)

from backend.optimization.scenarios import (
    compare_scenarios
)


router = APIRouter(
    prefix="/api/v1",
    tags=["Scenario Comparison"]
)

MAX_DISTANCE_KM = 600
MAX_SAMPLES = 32


@router.post("/scenarios/compare")
def scenarios(request: ScenarioComparisonRequest):

    now = datetime.now(timezone.utc)

    for timestamp in request.reference_times:

        timestamp = timestamp.astimezone(
            timezone.utc
        )

        if not (
            now <= timestamp
            <= now + timedelta(hours=24)
        ):

            raise HTTPException(
                status_code=422,
                detail="Reference time outside forecast window"
            )

    for point in [
        request.origin,
        request.destination
    ]:

        if not (
            24 <= point.latitude <= 33
            and 73 <= point.longitude <= 85
        ):

            raise HTTPException(
                status_code=422,
                detail="Outside experimental pilot region"
            )

    try:

        routes = fetch_routes(
            origin_latitude=request.origin.latitude,
            origin_longitude=request.origin.longitude,
            destination_latitude=request.destination.latitude,
            destination_longitude=request.destination.longitude
        )

    except RoutingError as exc:

        raise HTTPException(
            status_code=502,
            detail="Routing service unavailable"
        ) from exc

    route = routes[0]

    if route["distance_km"] > MAX_DISTANCE_KM:

        raise HTTPException(
            status_code=422,
            detail="Route exceeds prototype distance limit"
        )

    sampled = sample_geometry(
        route["geometry"]["coordinates"],
        interval_km=request.interval_km
    )

    if sampled["sample_count"] > MAX_SAMPLES:

        raise HTTPException(
            status_code=422,
            detail="Sampling budget exceeded"
        )

    comparison = compare_scenarios(
        sampled_route=sampled,
        duration_minutes=route["duration_minutes"],
        reference_times=request.reference_times
    )

    total = sum(
        item["summary"]["total_samples"]
        for item in comparison["scenarios"]
    )

    successful = sum(
        item["summary"]["successful_samples"]
        for item in comparison["scenarios"]
    )

    if successful == 0:

        raise HTTPException(
            status_code=502,
            detail="Scenario analysis unavailable"
        )

    return {
        "application": "FrostRoute",

        "status": (
            "completed"
            if successful == total
            else "partial"
        ),

        "generated_at":
            datetime.now(timezone.utc).isoformat(),

        "route": {
            "route_id": route["route_id"],
            "distance_km": route["distance_km"],
            "duration_minutes": route["duration_minutes"],
            "geometry": route["geometry"],
            "sample_count": sampled["sample_count"]
        },

        "available_routes": len(routes),

        "total_evaluations": total,

        "successful_evaluations": successful,

        "coverage_pct": round(
            100 * successful / total, 2
        ),

        **comparison,

        "traffic_validated": False,

        "attribution": {
            "maps": "OpenStreetMap contributors",
            "routing": "OSRM",
            "weather": "Open-Meteo",
            "historical_data": "NOAA Global Hourly"
        }
    }
