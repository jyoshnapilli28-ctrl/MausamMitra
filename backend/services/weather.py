from datetime import datetime, timezone
from math import isfinite

import requests


URL = "https://api.open-meteo.com/v1/forecast"

VARIABLES = [
    "temperature_2m",
    "dew_point_2m",
    "relative_humidity_2m",
    "wind_speed_10m",
    "visibility"
]

EXPECTED_UNITS = {
    "temperature_2m": "°C",
    "dew_point_2m": "°C",
    "relative_humidity_2m": "%",
    "wind_speed_10m": "m/s",
    "visibility": "m"
}


class WeatherServiceError(Exception):
    pass


def fetch_forecast(
    latitude: float,
    longitude: float,
    forecast_days: int = 3
):

    if not -90 <= latitude <= 90:
        raise ValueError("Invalid latitude")

    if not -180 <= longitude <= 180:
        raise ValueError("Invalid longitude")

    if not 1 <= forecast_days <= 7:
        raise ValueError("Invalid forecast window")

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "hourly": ",".join(VARIABLES),
        "temperature_unit": "celsius",
        "wind_speed_unit": "ms",
        "timezone": "GMT",
        "forecast_days": forecast_days
    }

    try:
        response = requests.get(
            URL,
            params=params,
            timeout=30
        )

        response.raise_for_status()
        data = response.json()

    except (requests.RequestException, ValueError) as exc:
        raise WeatherServiceError(
            "Unable to retrieve weather forecast"
        ) from exc

    hourly = data.get("hourly")
    units = data.get("hourly_units", {})

    if not hourly:
        raise WeatherServiceError(
            "Hourly forecast unavailable"
        )

    if data.get("utc_offset_seconds") != 0:
        raise WeatherServiceError(
            "Unexpected forecast timezone"
        )

    for variable, expected in EXPECTED_UNITS.items():

        if units.get(variable) != expected:
            raise WeatherServiceError(
                f"Unexpected unit for {variable}"
            )

    times = hourly.get("time", [])

    for variable in VARIABLES:

        if len(hourly.get(variable, [])) != len(times):
            raise WeatherServiceError(
                f"Invalid forecast array: {variable}"
            )

    records = []
    skipped = 0

    for i, timestamp in enumerate(times):

        values = {
            variable: hourly[variable][i]
            for variable in VARIABLES
        }

        if any(
            not isinstance(value, (int, float))
            or not isfinite(value)
            for value in values.values()
        ):
            skipped += 1
            continue

        dt = datetime.fromisoformat(timestamp)

        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        else:
            dt = dt.astimezone(timezone.utc)

        records.append({
            "timestamp": dt,
            "temperature_c": values["temperature_2m"],
            "dew_point_c": values["dew_point_2m"],
            "relative_humidity_pct":
                values["relative_humidity_2m"],
            "wind_speed_ms": values["wind_speed_10m"],
            "provider_visibility_m": values["visibility"]
        })

    if not records:
        raise WeatherServiceError(
            "No complete forecast records"
        )

    return {
        "provider": "Open-Meteo",

        "requested_latitude": latitude,
        "requested_longitude": longitude,

        "grid_latitude": data["latitude"],
        "grid_longitude": data["longitude"],

        "retrieved_at": datetime.now(
            timezone.utc
        ).isoformat(),

        "timezone": "UTC",

        "records_count": len(records),
        "skipped_records": skipped,

        "records": records
    }
