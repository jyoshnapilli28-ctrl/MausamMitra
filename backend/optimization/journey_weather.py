from datetime import datetime, timezone
from bisect import bisect_left

from backend.services.batch_weather import (
    FIELDS,
    fetch_batch_weather,
)


MAX_TIME_DIFFERENCE_MINUTES = 30

WEATHER_FIELDS = tuple(
    config[0] for config in FIELDS.values()
)


def normalize_timestamp(value):

    if isinstance(value, str):
        value = datetime.fromisoformat(
            value.replace("Z", "+00:00")
        )

    if not isinstance(value, datetime):
        raise ValueError("Invalid timestamp")

    if value.tzinfo is None or value.utcoffset() is None:
        raise ValueError("Timezone-aware timestamp required")

    return value.astimezone(timezone.utc)


def match_forecast(records, estimated_timestamp):

    target = normalize_timestamp(estimated_timestamp)

    if not records:
        return {
            "status": "unavailable",
            "reason": "No forecast records",
        }

    times = [
        normalize_timestamp(record["timestamp"])
        for record in records
    ]

    if any(
        current <= previous
        for previous, current in zip(times, times[1:])
    ):
        raise ValueError(
            "Forecast timestamps must be strictly ordered"
        )

    if target < times[0] or target > times[-1]:
        return {
            "status": "unavailable",
            "reason": "Outside available forecast period",
        }

    index = bisect_left(times, target)

    candidates = []

    if index < len(times):
        candidates.append(index)

    if index > 0:
        candidates.append(index - 1)

    selected = min(
        candidates,
        key=lambda i: (
            abs((times[i] - target).total_seconds()),
            times[i],
        ),
    )

    difference = abs(
        (times[selected] - target).total_seconds()
    ) / 60

    if difference > MAX_TIME_DIFFERENCE_MINUTES:
        return {
            "status": "unavailable",
            "reason": "No forecast within 30 minutes",
        }

    record = records[selected]

    weather = {
        field: record.get(field)
        for field in WEATHER_FIELDS
    }

    missing = [
        field
        for field, value in weather.items()
        if value is None
    ]

    if len(missing) == len(WEATHER_FIELDS):
        return {
            "status": "unavailable",
            "reason": "All weather fields unavailable",
        }

    return {
        "status": "partial" if missing else "available",
        "forecast_timestamp": times[selected],
        "time_difference_minutes": round(difference, 2),
        "weather": weather,
        "missing_fields": missing,
    }


def enrich_journey_weather(routes):

    locations = [
        (sample["latitude"], sample["longitude"])
        for route in routes
        for sample in route["samples"]
    ]

    if not locations:
        raise ValueError("No journey samples provided")

    batch = fetch_batch_weather(locations)

    enriched_routes = []

    total_available = 0
    total_partial = 0
    total_unavailable = 0

    for route in routes:

        enriched_samples = []

        counts = {
            "available": 0,
            "partial": 0,
            "unavailable": 0,
        }

        for sample in route["samples"]:

            coordinates = (
                sample["latitude"],
                sample["longitude"],
            )

            location = batch["locations"].get(coordinates)

            if not location:
                matched = {
                    "status": "unavailable",
                    "reason": "Location forecast missing",
                }

            elif location["status"] != "available":
                matched = {
                    "status": "unavailable",
                    "reason": location.get(
                        "reason",
                        "Location forecast unavailable",
                    ),
                }

            else:
                forecast = location["forecast"]

                matched = match_forecast(
                    forecast["records"],
                    sample["estimated_timestamp"],
                )

                matched["grid_latitude"] = (
                    forecast["grid_latitude"]
                )

                matched["grid_longitude"] = (
                    forecast["grid_longitude"]
                )

                matched["grid_distance_km"] = (
                    forecast["grid_distance_km"]
                )

            counts[matched["status"]] += 1

            enriched_samples.append({
                **sample,
                "forecast": matched,
            })

        count = len(enriched_samples)

        usable = (
            counts["available"] + counts["partial"]
        )

        enriched_routes.append({
            **route,
            "samples": enriched_samples,
            "weather_summary": {
                "total_samples": count,
                "available_samples": counts["available"],
                "partial_samples": counts["partial"],
                "unavailable_samples": counts["unavailable"],
                "coverage_pct": round(
                    100 * usable / count, 2
                ) if count else 0,
            },
        })

        total_available += counts["available"]
        total_partial += counts["partial"]
        total_unavailable += counts["unavailable"]

    total = len(locations)

    if total_available == total:
        status = "available"
    elif total_available + total_partial > 0:
        status = "partial"
    else:
        status = "unavailable"

    return {
        "status": status,
        "provider": batch["provider"],
        "retrieved_at": batch["retrieved_at"],
        "request_count": batch["request_count"],
        "unique_locations": batch["unique_locations"],
        "total_samples": total,
        "available_samples": total_available,
        "partial_samples": total_partial,
        "unavailable_samples": total_unavailable,
        "coverage_pct": round(
            100 * (total_available + total_partial) / total,
            2,
        ),
        "routes": enriched_routes,
        "road_level_validated": False,
        "disclaimer": (
            "Weather forecasts are grid-based estimates "
            "matched to simulated arrival times. "
            "Conditions between samples may differ. "
            "Not a road safety assessment."
        ),
    }
