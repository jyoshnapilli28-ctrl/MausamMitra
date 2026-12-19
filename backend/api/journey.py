from backend.optimization.journey_geography import enrich_journey_geography
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, HTTPException

from backend.schemas.journey import JourneyRequest

from backend.services.routing import (
    fetch_routes,
    RoutingError,
)

from backend.optimization.journey_sampling import (
    adaptive_sample,
)

from backend.optimization.journey_weather import (
    enrich_journey_weather,
)


router = APIRouter(
    prefix="/api/v1/journey",
    tags=["Consumer Journey Planner"],
)

MAX_ROUTES = 3
MAX_DISTANCE_KM = 5000
MAX_TOTAL_SAMPLES = 36


@router.post("/plan")
def plan_journey(request: JourneyRequest):

    now = datetime.now(timezone.utc)

    departure = request.departure_time.astimezone(
        timezone.utc
    )

    if not (
        now - timedelta(minutes=5)
        <= departure
        <= now + timedelta(hours=72)
    ):
        raise HTTPException(
            status_code=422,
            detail=(
                "Departure must be within "
                "the next 72 hours"
            ),
        )

    try:
        candidates = fetch_routes(
            origin_latitude=request.origin.latitude,
            origin_longitude=request.origin.longitude,
            destination_latitude=request.destination.latitude,
            destination_longitude=request.destination.longitude,
        )

    except RoutingError as exc:
        raise HTTPException(
            status_code=502,
            detail="Road routing unavailable",
        ) from exc

    eligible = []
    skipped = []

    for route in candidates:
        if route["distance_km"] > MAX_DISTANCE_KM:
            skipped.append({
                "route_id": route["route_id"],
                "reason": "Distance exceeds prototype limit",
            })

        elif len(eligible) >= MAX_ROUTES:
            skipped.append({
                "route_id": route["route_id"],
                "reason": "Route candidate limit reached",
            })

        else:
            eligible.append(route)

    if not eligible:
        raise HTTPException(
            status_code=422,
            detail="No routes within supported limits",
        )

    budget_per_route = (
        MAX_TOTAL_SAMPLES // len(eligible)
    )

    results = []

    for route in eligible:
        try:
            sampled = adaptive_sample(
                route["geometry"]["coordinates"],
                max_samples=budget_per_route,
            )

        except (ValueError, TypeError, KeyError):
            skipped.append({
                "route_id": route["route_id"],
                "reason": "Invalid route geometry",
            })
            continue

        samples = []

        for point in sampled["samples"]:

            elapsed = (
                route["duration_minutes"]
                * point["geometry_fraction"]
            )

            estimated_time = departure + timedelta(
                minutes=elapsed
            )

            samples.append({
                **point,
                "estimated_elapsed_minutes": round(
                    elapsed, 2
                ),
                "estimated_timestamp":
                    estimated_time.isoformat(),
                "weather_status": "not_requested",
            })

        arrival = departure + timedelta(
            minutes=route["duration_minutes"]
        )

        results.append({
            **route,
            "estimated_departure":
                departure.isoformat(),
            "estimated_arrival":
                arrival.isoformat(),
            "sampling_interval_km":
                round(sampled["interval_km"], 3),
            "sample_count":
                sampled["sample_count"],
            "samples": samples,
        })

    if not results:
        raise HTTPException(
            status_code=502,
            detail="No usable route geometry",
        )

    response = {
        "application": "MausamMitra",
        "planner_version": "0.1.0",
        "status": "routes_ready",
        "origin": request.origin.model_dump(),
        "destination": request.destination.model_dump(),
        "departure_time": departure.isoformat(),
        "generated_at": datetime.now(
            timezone.utc
        ).isoformat(),
        "available_routes": len(candidates),
        "planned_routes": len(results),
        "total_samples": sum(
            route["sample_count"]
            for route in results
        ),
        "routes": results,
        "skipped_routes": skipped,
        "weather_status": "not_requested",
        "ml_status": "not_requested",
        "traffic_validated": False,
        "road_level_validated": False,
        "attribution": {
            "maps": "OpenStreetMap contributors",
            "routing": "OSRM",
        },
        "disclaimer": (
            "Estimated routes and travel times only. "
            "Live traffic and road closures are not "
            "verified. Not a navigation or travel "
            "safety assessment."
        ),
    }


    if request.include_weather:

        enrichment = enrich_journey_weather(results)

        enriched_routes = enrichment["routes"]

        for route in enriched_routes:
            for sample in route["samples"]:
                sample["weather_status"] = (
                    sample["forecast"]["status"]
                )

        response["routes"] = enriched_routes

        response["weather_status"] = enrichment["status"]

        response["weather_summary"] = {
            key: value
            for key, value in enrichment.items()
            if key != "routes"
        }

        response["attribution"]["weather"] = (
            enrichment["provider"]
        )

        response["planner_version"] = "0.2.0"

        response["disclaimer"] += (
            " Weather forecasts are grid-based estimates "
            "matched to estimated arrival times. "
            "Conditions between samples may differ."
        )


    geography = enrich_journey_geography(
        response["routes"]
    )

    response["routes"] = geography["routes"]

    response["geography_summary"] = geography["summary"]

    response["attribution"]["localities"] = (
        "GeoNames, CC BY 4.0"
    )

    response["attribution"]["boundaries"] = (
        "geoBoundaries / DataMeet India, CC BY 2.5 IN"
    )

    response["planner_version"] = "0.3.0"

    response["disclaimer"] += (
        " Locality names represent nearby populated "
        "places, not exact administrative addresses."
    )

    return response
