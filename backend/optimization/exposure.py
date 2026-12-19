from datetime import timedelta, timezone
from statistics import mean

from backend.services.weather import fetch_forecast
from ml.inference.predictor import predict_visibility


def nearest_forecast(records, timestamp):

    if not records:
        raise ValueError("No forecast records")

    record = min(
        records,
        key=lambda item: abs(
            item["timestamp"] - timestamp
        )
    )

    offset = abs(
        record["timestamp"] - timestamp
    ).total_seconds()

    if offset > 1800:
        raise ValueError(
            "No forecast within 30 minutes"
        )

    return record


def analyze_exposure(
    sampled_route,
    duration_minutes,
    reference_time,
    forecast_cache=None
):

    if reference_time.utcoffset() is None:
        raise ValueError(
            "Timezone-aware reference time required"
        )

    reference_time = reference_time.astimezone(
        timezone.utc
    )

    results = []
    failures = []

    for sample in sampled_route["samples"]:

        latitude = sample["latitude"]
        longitude = sample["longitude"]

        elapsed = (
            duration_minutes
            * sample["geometry_fraction"]
        )

        timestamp = reference_time + timedelta(
            minutes=elapsed
        )

        try:

            key = (latitude, longitude)

            if (
                forecast_cache is not None
                and key in forecast_cache
            ):
                forecast = forecast_cache[key]

            else:
                forecast = fetch_forecast(
                    latitude=latitude,
                    longitude=longitude,
                    forecast_days=3
                )

                if forecast_cache is not None:
                    forecast_cache[key] = forecast

            record = nearest_forecast(
                forecast["records"],
                timestamp
            )

            prediction = predict_visibility(
                latitude=latitude,
                longitude=longitude,
                temperature_c=record["temperature_c"],
                dew_point_c=record["dew_point_c"],
                wind_speed_ms=record["wind_speed_ms"],
                timestamp=record["timestamp"]
            )

            provider = record[
                "provider_visibility_m"
            ]

            estimated = prediction[
                "estimated_visibility_m"
            ]

            results.append({
                **sample,

                "simulated_elapsed_minutes":
                    round(elapsed, 2),

                "simulated_timestamp":
                    timestamp.isoformat(),

                "forecast_timestamp":
                    record["timestamp"].isoformat(),

                "temperature_c":
                    record["temperature_c"],

                "relative_humidity_pct":
                    prediction["relative_humidity_pct"],

                "provider_visibility_m":
                    provider,

                "ml_visibility_m":
                    estimated,

                "low_visibility_score":
                    prediction["low_visibility_score"],

                "experimental_flag":
                    prediction["low_visibility_flag"],

                "absolute_disagreement_m":
                    round(abs(provider-estimated), 2)
            })

        except Exception as exc:

            failures.append({
                "sample_id": sample["sample_id"],
                "error": str(exc)
            })

    total = len(sampled_route["samples"])

    summary = {
        "total_samples": total,
        "successful_samples": len(results),
        "failed_samples": len(failures),
        "coverage_pct": round(
            100 * len(results) / total, 2
        ) if total else 0,

        "forecast_validated": False,
        "road_level_validated": False,

        "disclaimer": (
            "Experimental spatial weather analysis. "
            "Not a navigation or travel safety assessment."
        )
    }

    if results:

        summary.update({

            "mean_provider_visibility_m": round(
                mean(
                    item["provider_visibility_m"]
                    for item in results
                ), 2
            ),

            "mean_ml_visibility_m": round(
                mean(
                    item["ml_visibility_m"]
                    for item in results
                ), 2
            ),

            "mean_disagreement_m": round(
                mean(
                    item["absolute_disagreement_m"]
                    for item in results
                ), 2
            ),

            "experimental_flag_count": sum(
                item["experimental_flag"]
                for item in results
            )
        })

    return {
        "summary": summary,
        "samples": results,
        "failures": failures
    }
