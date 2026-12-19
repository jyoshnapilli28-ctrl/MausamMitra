from datetime import timezone

from backend.optimization.exposure import (
    analyze_exposure
)


def compare_scenarios(
    sampled_route,
    duration_minutes,
    reference_times
):

    if not 2 <= len(reference_times) <= 3:
        raise ValueError(
            "Provide two or three reference times"
        )

    normalized_times = []

    for timestamp in reference_times:

        if timestamp.utcoffset() is None:
            raise ValueError(
                "Timezone-aware timestamps required"
            )

        normalized_times.append(
            timestamp.astimezone(timezone.utc)
        )

    if len(set(normalized_times)) != len(normalized_times):
        raise ValueError(
            "Reference times must be distinct"
        )

    forecast_cache = {}
    scenarios = []

    for index, reference_time in enumerate(
        normalized_times
    ):

        result = analyze_exposure(
            sampled_route=sampled_route,
            duration_minutes=duration_minutes,
            reference_time=reference_time,
            forecast_cache=forecast_cache
        )

        scenarios.append({
            "scenario_id": f"scenario_{index + 1}",

            "reference_time":
                reference_time.isoformat(),

            "summary":
                result["summary"],

            "samples":
                result["samples"],

            "failures":
                result["failures"]
        })

    return {
        "scenario_count": len(scenarios),

        "unique_cached_locations":
            len(forecast_cache),

        "scenarios": scenarios,

        "forecast_validated": False,

        "road_level_validated": False,

        "disclaimer": (
            "Experimental comparison of weather estimates. "
            "Not a departure-time recommendation "
            "or travel safety assessment."
        )
    }
