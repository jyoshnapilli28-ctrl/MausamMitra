from datetime import datetime, timezone

from backend.services.weather import fetch_forecast
from ml.inference.predictor import predict_visibility


latitude = 28.567
longitude = 77.103

forecast = fetch_forecast(
    latitude=latitude,
    longitude=longitude,
    forecast_days=3
)

print("FROSTROUTE WEATHER INTEGRATION")
print("=" * 60)

print("Provider:", forecast["provider"])
print("Records:", forecast["records_count"])
print("Skipped:", forecast["skipped_records"])
print("Retrieved:", forecast["retrieved_at"])

now = datetime.now(timezone.utc)

future_records = [
    record
    for record in forecast["records"]
    if record["timestamp"] >= now
]

print("\nUPCOMING FORECAST COMPARISON")
print("=" * 60)

for record in future_records[:12]:

    try:
        prediction = predict_visibility(
            latitude=latitude,
            longitude=longitude,
            temperature_c=record["temperature_c"],
            dew_point_c=record["dew_point_c"],
            wind_speed_ms=record["wind_speed_ms"],
            timestamp=record["timestamp"]
        )

    except ValueError as exc:
        print("Skipped invalid ML input:", exc)
        continue

    provider_visibility = record[
        "provider_visibility_m"
    ]

    ml_visibility = prediction[
        "estimated_visibility_m"
    ]

    difference = abs(
        provider_visibility - ml_visibility
    )

    print(
        f"\nTime: {record['timestamp'].isoformat()}"
    )

    print(
        f"Temperature: "
        f"{record['temperature_c']} C"
    )

    print(
        f"Provider visibility: "
        f"{provider_visibility:.2f} m"
    )

    print(
        f"ML visibility: "
        f"{ml_visibility:.2f} m"
    )

    print(
        f"Absolute disagreement: "
        f"{difference:.2f} m"
    )

    print(
        "Low-visibility score:",
        prediction["low_visibility_score"]
    )

    print(
        "Experimental flag:",
        prediction["low_visibility_flag"]
    )

print("\nForecast-input accuracy is not validated.")
print("Disagreement is not a prediction error.")
print("Not a travel safety assessment.")
print("\nWEATHER INTEGRATION COMPLETED")
