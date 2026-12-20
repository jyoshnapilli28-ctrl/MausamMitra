from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, HTTPException

from backend.schemas.requests import AnalysisRequest

from backend.services.routing import (
    fetch_routes,
    RoutingError
)

from backend.optimization.sampling import (
    sample_geometry
)

from backend.optimization.exposure import (
    analyze_exposure
)
from ml.inference.research_config import (
    is_inside_research_coverage,
    load_research_manifest,
)


router = APIRouter(
    prefix="/api/v1",
    tags=["Spatial Weather Analysis"]
)

MAX_ROUTES = 2
MAX_DISTANCE_KM = 600
MAX_TOTAL_SAMPLES = 40


@router.post("/analysis")
def analysis(request: AnalysisRequest):

    now = datetime.now(timezone.utc)

    reference_time = request.reference_time.astimezone(
        timezone.utc
    )

    if not (
        now - timedelta(minutes=5)
        <= reference_time
        <= now + timedelta(hours=24)
    ):

        raise HTTPException(
            status_code=422,
            detail=(
                "Reference time must be within "
                "the supported forecast window"
            )
        )

    for point in [request.origin, request.destination]:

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

    results = []
    skipped_routes = []
    total_samples = 0

    for route in routes[:MAX_ROUTES]:

        if route["distance_km"] > MAX_DISTANCE_KM:

            skipped_routes.append({
                "route_id": route["route_id"],
                "reason": (
                    f"OSRM road distance {route['distance_km']:.1f} km exceeds "
                    f"the {MAX_DISTANCE_KM} km prototype limit"
                )
            })

            continue

        sampled = sample_geometry(
            route["geometry"]["coordinates"],
            interval_km=request.interval_km
        )

        if (
            total_samples + sampled["sample_count"]
            > MAX_TOTAL_SAMPLES
        ):

            skipped_routes.append({
                "route_id": route["route_id"],
                "reason": "Sampling budget exceeded"
            })

            continue

        total_samples += sampled["sample_count"]

        exposure = analyze_exposure(
            sampled_route=sampled,
            duration_minutes=route["duration_minutes"],
            reference_time=reference_time
        )

        results.append({
            "route_id": route["route_id"],

            "distance_km":
                route["distance_km"],

            "duration_minutes":
                route["duration_minutes"],

            "geometry":
                route["geometry"],

            "original_geometry_points":
                route["geometry_points"],

            "sample_count":
                sampled["sample_count"],

            "sampling_interval_km":
                request.interval_km,

            "analysis":
                exposure
        })

    if not results:

        if skipped_routes and all(
            route["reason"].startswith("OSRM road distance")
            for route in skipped_routes
        ):
            distances = ", ".join(
                f"{route['route_id']}: {route['reason']}"
                for route in skipped_routes
            )
            raise HTTPException(
                status_code=422,
                detail=f"No route is within the {MAX_DISTANCE_KM} km OSRM road-distance limit. {distances}"
            )

        raise HTTPException(
            status_code=422,
            detail="No candidates within prototype limits"
        )

    successful = sum(
        item["analysis"]["summary"]["successful_samples"]
        for item in results
    )
    research_manifest = load_research_manifest()
    model_metadata = research_manifest["models"]

    if successful == 0:

        raise HTTPException(
            status_code=502,
            detail="Weather analysis unavailable"
        )

    return {
        "application": "FrostRoute",

        "analysis_version": "1.0.0-experimental",

        "model_experiment": research_manifest["experiment_id"],

        "regression_model": model_metadata["selected_regressor"],

        "classification_threshold": model_metadata["classification_threshold"],

        "status": (
            "completed"
            if successful == total_samples
            else "partial"
        ),

        "reference_time":
            reference_time.isoformat(),

        "generated_at":
            datetime.now(timezone.utc).isoformat(),

        "available_routes": len(routes),

        "analyzed_routes": len(results),

        "total_samples": total_samples,

        "successful_samples": successful,

        "coverage_pct": round(
            100 * successful / total_samples, 2
        ),

        "routes": results,

        "skipped_routes": skipped_routes,

        "forecast_validated": False,

        "road_level_validated": False,

        "traffic_validated": False,

        "attribution": {
            "maps": "OpenStreetMap contributors",
            "routing": "OSRM",
            "weather": "Open-Meteo",
            "historical_data": "NOAA Global Hourly"
        },

        "disclaimer": (
            "Experimental spatial weather analysis. "
            "Not a navigation or travel safety assessment."
        )
    }
