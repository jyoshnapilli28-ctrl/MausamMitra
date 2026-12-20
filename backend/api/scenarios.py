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
from ml.inference.research_config import (
    is_inside_research_coverage,
    load_research_manifest,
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

        if not is_inside_research_coverage(
            point.latitude,
            point.longitude,
        ):

            raise HTTPException(
                status_code=422,
                detail=(
                    "Outside the 15-station research inference "
                    "envelope"
                )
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

    if not routes:
        raise HTTPException(
            status_code=422,
            detail="OSRM returned no candidate routes for these locations"
        )

    route = routes[0]

    if route["distance_km"] > MAX_DISTANCE_KM:

        raise HTTPException(
            status_code=422,
            detail=(
                f"OSRM road route is {route['distance_km']:.1f} km; "
                f"the prototype limit is {MAX_DISTANCE_KM} km"
            )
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
    research_manifest = load_research_manifest()
    model_metadata = research_manifest["models"]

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

        "model_experiment": research_manifest["experiment_id"],

        "regression_model": model_metadata["selected_regressor"],

        "classification_threshold": model_metadata["classification_threshold"],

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
