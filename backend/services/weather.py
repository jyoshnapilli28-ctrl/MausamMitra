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


# Additional consumer weather parameters.
# Missing optional values must not invalidate core records.
OPTIONAL_VARIABLES = {
    "apparent_temperature": ("feels_like_c", "°C"),
    "precipitation_probability": ("precipitation_probability_pct", "%"),
    "precipitation": ("precipitation_mm", "mm"),
    "rain": ("rain_mm", "mm"),
    "snowfall": ("snowfall_cm", "cm"),
    "weather_code": ("weather_code", "wmo code"),
    "wind_gusts_10m": ("wind_gusts_ms", "m/s"),
    "cloud_cover": ("cloud_cover_pct", "%"),
    "is_day": ("is_day", "")
}


def optional_weather_value(hourly, units, variable, index, count):
    expected_unit = OPTIONAL_VARIABLES[variable][1]
    values = hourly.get(variable)

    if units.get(variable) != expected_unit:
        return None

    if not isinstance(values, list) or len(values) != count:
        return None

    value = values[index]

    if isinstance(value, bool):
        return None

    if not isinstance(value, (int, float)) or not isfinite(value):
        return None

    if variable in ("precipitation_probability", "cloud_cover"):
        if not 0 <= value <= 100:
            return None

    if variable in ("precipitation", "rain", "snowfall", "wind_gusts_10m"):
        if value < 0:
            return None

    if variable == "is_day" and value not in (0, 1):
        return None

    if variable == "weather_code":
        valid_codes = {
            0, 1, 2, 3, 45, 48, 51, 53, 55,
            56, 57, 61, 63, 65, 66, 67, 71,
            73, 75, 77, 80, 81, 82, 85, 86,
            95, 96, 99
        }
        if value not in valid_codes:
            return None

    return value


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
        "hourly": ",".join(VARIABLES + list(OPTIONAL_VARIABLES)),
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
            "provider_visibility_m": values["visibility"],
            **{
                field: optional_weather_value(
                    hourly, units, variable, i, len(times)
                )
                for variable, (field, _) in OPTIONAL_VARIABLES.items()
            }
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
