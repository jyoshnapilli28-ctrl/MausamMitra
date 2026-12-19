import requests

URL = "https://api.open-meteo.com/v1/forecast"

params = {
    "latitude": 28.567,
    "longitude": 77.103,
    "hourly": (
        "temperature_2m,"
        "dew_point_2m,"
        "relative_humidity_2m,"
        "wind_speed_10m,"
        "visibility"
    ),
    "temperature_unit": "celsius",
    "wind_speed_unit": "ms",
    "timezone": "GMT",
    "forecast_days": 3
}

print("CONNECTING TO OPEN-METEO")
print("=" * 60)

response = requests.get(
    URL,
    params=params,
    timeout=30
)

response.raise_for_status()

data = response.json()

print("HTTP status:", response.status_code)
print("Latitude:", data["latitude"])
print("Longitude:", data["longitude"])
print("Timezone:", data["timezone"])
print("Elevation:", data.get("elevation"))

print("\nAVAILABLE UNITS")

for key, value in data["hourly_units"].items():
    print(f"{key}: {value}")

hourly = data["hourly"]

print("\nForecast hours:", len(hourly["time"]))

print("\nFIRST FIVE FORECAST RECORDS")
print("=" * 60)

for i in range(5):

    print({
        "time": hourly["time"][i],
        "temperature_c": hourly["temperature_2m"][i],
        "dew_point_c": hourly["dew_point_2m"][i],
        "relative_humidity": hourly[
            "relative_humidity_2m"
        ][i],
        "wind_speed_ms": hourly["wind_speed_10m"][i],
        "provider_visibility_m": hourly["visibility"][i]
    })

print("\nMISSING VALUES")

for key, values in hourly.items():
    missing = sum(value is None for value in values)
    print(f"{key}: {missing}")

print("\nWEATHER API CONNECTIVITY VERIFIED")
