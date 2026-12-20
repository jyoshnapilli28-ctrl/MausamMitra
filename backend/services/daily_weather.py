from datetime import date, datetime, timedelta
from math import isfinite
from zoneinfo import ZoneInfo

import requests

from backend.services.provider_http import get_provider_json

from backend.services.weather import WeatherServiceError

URL = "https://api.open-meteo.com/v1/forecast"
IST = ZoneInfo("Asia/Kolkata")

DAILY_FIELDS = {
    "weather_code": ("weather_code", "wmo code"),
    "temperature_2m_max": ("temperature_max_c", "°C"),
    "temperature_2m_min": ("temperature_min_c", "°C"),
    "apparent_temperature_max": ("feels_like_max_c", "°C"),
    "apparent_temperature_min": ("feels_like_min_c", "°C"),
    "daylight_duration": ("daylight_duration_seconds", "s"),
    "precipitation_sum": ("precipitation_mm", "mm"),
    "precipitation_probability_max": (
        "precipitation_probability_max_pct", "%"
    ),
    "rain_sum": ("rain_mm", "mm"),
    "snowfall_sum": ("snowfall_cm", "cm"),
    "wind_speed_10m_max": ("wind_speed_max_ms", "m/s"),
    "wind_gusts_10m_max": ("wind_gusts_max_ms", "m/s"),
    "uv_index_max": ("uv_index_max", ""),
}

VALID_CODES = {
    0, 1, 2, 3, 45, 48, 51, 53, 55,
    56, 57, 61, 63, 65, 66, 67, 71,
    73, 75, 77, 80, 81, 82, 85, 86,
    95, 96, 99
}


def read_value(daily, units, variable, index, count):
    expected_unit = DAILY_FIELDS[variable][1]
    values = daily.get(variable)

    if units.get(variable) != expected_unit:
        return None

    if not isinstance(values, list) or len(values) != count:
        return None

    value = values[index]

    if isinstance(value, bool):
        return None

    if not isinstance(value, (int, float)):
        return None

    if not isfinite(value):
        return None

    if variable == "weather_code":
        return value if value in VALID_CODES else None

    if variable == "precipitation_probability_max":
        return value if 0 <= value <= 100 else None

    if variable == "daylight_duration":
        return value if 0 <= value <= 86400 else None

    if "temperature" not in variable and value < 0:
        return None

    return value


def read_solar_time(daily, variable, index, count, day):
    values = daily.get(variable)

    if not isinstance(values, list) or len(values) != count:
        return None

    try:
        value = datetime.fromisoformat(values[index])

        if value.tzinfo is None:
            value = value.replace(tzinfo=IST)
        else:
            value = value.astimezone(IST)

        if value.date() != day:
            return None

        return value.isoformat()

    except (TypeError, ValueError):
        return None


def fetch_daily_forecast(
    latitude: float,
    longitude: float,
    forecast_days: int = 7,
):
    if not -90 <= latitude <= 90:
        raise ValueError("Invalid latitude")

    if not -180 <= longitude <= 180:
        raise ValueError("Invalid longitude")

    if not 1 <= forecast_days <= 7:
        raise ValueError("Invalid forecast window")

    try:
        data, _retrieved_at = get_provider_json(
            URL,
            params={
                "latitude": latitude,
                "longitude": longitude,
                "daily": ",".join(
                    list(DAILY_FIELDS) + ["sunrise", "sunset"]
                ),
                "timezone": "Asia/Kolkata",
                "forecast_days": forecast_days,
                "temperature_unit": "celsius",
                "wind_speed_unit": "ms",
            },
            timeout=30,
        )

    except (requests.RequestException, ValueError) as exc:
        raise WeatherServiceError(
            "Unable to retrieve daily forecast"
        ) from exc

    if not isinstance(data, dict):
        raise WeatherServiceError("Invalid daily response")

    if data.get("utc_offset_seconds") != 19800:
        raise WeatherServiceError("Unexpected daily timezone")

    daily = data.get("daily")
    units = data.get("daily_units")

    if not isinstance(daily, dict) or not isinstance(units, dict):
        raise WeatherServiceError("Daily forecast unavailable")

    dates = daily.get("time")

    if not isinstance(dates, list) or len(dates) != forecast_days:
        raise WeatherServiceError("Invalid daily forecast count")

    records = []

    for index, value in enumerate(dates):
        try:
            day = date.fromisoformat(value)
        except (TypeError, ValueError) as exc:
            raise WeatherServiceError(
                "Invalid daily forecast date"
            ) from exc

        if records:
            previous = date.fromisoformat(records[-1]["date"])
            if day != previous + timedelta(days=1):
                raise WeatherServiceError(
                    "Non-consecutive forecast dates"
                )

        record = {
            "date": day.isoformat(),
            **{
                field: read_value(
                    daily, units, variable, index, len(dates)
                )
                for variable, (field, _) in DAILY_FIELDS.items()
            },
            "sunrise": read_solar_time(
                daily, "sunrise", index, len(dates), day
            ),
            "sunset": read_solar_time(
                daily, "sunset", index, len(dates), day
            ),
        }

        for minimum, maximum in [
            ("temperature_min_c", "temperature_max_c"),
            ("feels_like_min_c", "feels_like_max_c"),
        ]:
            if (
                record[minimum] is not None
                and record[maximum] is not None
                and record[minimum] > record[maximum]
            ):
                record[minimum] = None
                record[maximum] = None

        records.append(record)

    return {
        "provider": "Open-Meteo",
        "timezone": "Asia/Kolkata",
        "records_count": len(records),
        "records": records,
    }
