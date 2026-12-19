import pandas as pd

from backend.services.weather import fetch_forecast
from ml.inference.predictor import predict_visibility

df = pd.read_csv(
    "data/processed/weather_clean.csv",
    dtype={"station": str}
)

train = df[
    df["year"].between(2021, 2023)
]

delhi = train[
    train["station"] == "42181099999"
]

december = delhi[
    delhi["month"] == 12
]

features = [
    "temperature_c",
    "dew_point_c",
    "wind_speed_ms",
    "relative_humidity",
    "visibility_m"
]

print("DELHI HISTORICAL TRAINING DATA")
print("=" * 60)

print("Total Delhi observations:", len(delhi))
print("December observations:", len(december))

print(
    december[features]
    .describe()
    .round(2)
    .to_string()
)

print("\nDECEMBER VISIBILITY DISTRIBUTION")

for threshold in [1000, 2000, 5000, 7000, 10000]:

    percentage = (
        december["visibility_m"] >= threshold
    ).mean() * 100

    print(
        f"Visibility >= {threshold} m: "
        f"{percentage:.2f}%"
    )

print("\nMOST COMMON VISIBILITY VALUES")

print(
    december["visibility_m"]
    .value_counts()
    .head(15)
)

forecast = fetch_forecast(
    latitude=28.567,
    longitude=77.103,
    forecast_days=3
)

results = []

for record in forecast["records"]:

    try:
        prediction = predict_visibility(
            latitude=28.567,
            longitude=77.103,
            temperature_c=record["temperature_c"],
            dew_point_c=record["dew_point_c"],
            wind_speed_ms=record["wind_speed_ms"],
            timestamp=record["timestamp"]
        )

    except ValueError:
        continue

    results.append({
        "temperature_c": record["temperature_c"],
        "dew_point_c": record["dew_point_c"],
        "wind_speed_ms": record["wind_speed_ms"],
        "relative_humidity": prediction[
            "relative_humidity_pct"
        ],
        "provider_visibility_m": record[
            "provider_visibility_m"
        ],
        "ml_visibility_m": prediction[
            "estimated_visibility_m"
        ]
    })

live = pd.DataFrame(results)

print("\nFORECAST INPUT DISTRIBUTION")
print("=" * 60)

print(live.describe().round(2).to_string())

print("\nHISTORICAL VS FORECAST FEATURE RANGES")

for feature in features[:-1]:

    historical = december[feature]
    current = live[feature]

    outside = (
        (current < historical.quantile(0.01))
        |
        (current > historical.quantile(0.99))
    ).mean() * 100

    print(f"\n{feature}")

    print(
        "Historical 1st-99th percentile:",
        round(historical.quantile(0.01), 2),
        "to",
        round(historical.quantile(0.99), 2)
    )

    print(
        "Forecast range:",
        round(current.min(), 2),
        "to",
        round(current.max(), 2)
    )

    print(
        "Outside historical range:",
        f"{outside:.2f}%"
    )

print("\nMODEL DIAGNOSTIC COMPLETED")
