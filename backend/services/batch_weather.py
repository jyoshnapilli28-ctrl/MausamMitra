from datetime import datetime, timezone
from math import isfinite

import requests
import logging

from backend.services.provider_http import get_provider_json

log = logging.getLogger(__name__)

from backend.services.weather import WeatherServiceError
from backend.services import weatherapi_fallback
from backend.optimization.sampling import haversine_km


URL = "https://api.open-meteo.com/v1/forecast"

BATCH_SIZE = 12
MAX_LOCATIONS = 36

FIELDS = {
    "temperature_2m": (
        "temperature_c", "°C", -100, 70
    ),
    "dew_point_2m": (
        "dew_point_c", "°C", -100, 70
    ),
    "relative_humidity_2m": (
        "relative_humidity_pct", "%", 0, 100
    ),
    "apparent_temperature": (
        "feels_like_c", "°C", -150, 100
    ),
    "precipitation_probability": (
        "precipitation_probability_pct", "%", 0, 100
    ),
    "precipitation": (
        "precipitation_mm", "mm", 0, float("inf")
    ),
    "rain": (
        "rain_mm", "mm", 0, float("inf")
    ),
    "snowfall": (
        "snowfall_cm", "cm", 0, float("inf")
    ),
    "weather_code": (
        "weather_code", "wmo code", 0, 99
    ),
    "cloud_cover": (
        "cloud_cover_pct", "%", 0, 100
    ),
    "visibility": (
        "provider_visibility_m", "m", 0, float("inf")
    ),
    "wind_speed_10m": (
        "wind_speed_ms", "m/s", 0, float("inf")
    ),
    "wind_gusts_10m": (
        "wind_gusts_ms", "m/s", 0, float("inf")
    ),
    "is_day": (
        "is_day", "", 0, 1
    ),
}

VALID_CODES = {
    0, 1, 2, 3, 45, 48,
    51, 53, 55, 56, 57,
    61, 63, 65, 66, 67,
    71, 73, 75, 77,
    80, 81, 82, 85, 86,
    95, 96, 99,
}


def valid_number(value):
    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and isfinite(value)
    )


def read_field(hourly, units, field, index, count):

    _, unit, minimum, maximum = FIELDS[field]

    values = hourly.get(field)

    if (
        units.get(field) != unit
        or not isinstance(values, list)
        or len(values) != count
    ):
        return None

    value = values[index]

    if (
        not valid_number(value)
        or not minimum <= value <= maximum
    ):
        return None

    if field == "weather_code":
        return int(value) if value in VALID_CODES else None

    if field == "is_day":
        return int(value) if value in (0, 1) else None

    return float(value)


def parse_location(data, latitude, longitude):

    if not isinstance(data, dict):
        raise WeatherServiceError(
            "Invalid location response"
        )

    if data.get("utc_offset_seconds") != 0:
        raise WeatherServiceError(
            "Unexpected forecast timezone"
        )

    grid_lat = data.get("latitude")
    grid_lon = data.get("longitude")

    if not (
        valid_number(grid_lat)
        and valid_number(grid_lon)
        and -90 <= grid_lat <= 90
        and -180 <= grid_lon <= 180
    ):
        raise WeatherServiceError(
            "Invalid forecast grid coordinates"
        )

    grid_distance = haversine_km(
        (longitude, latitude),
        (grid_lon, grid_lat),
    )

    if grid_distance > 50:
        raise WeatherServiceError(
            "Forecast grid too far from requested location"
        )

    hourly = data.get("hourly")
    units = data.get("hourly_units")

    if not (
        isinstance(hourly, dict)
        and isinstance(units, dict)
    ):
        raise WeatherServiceError(
            "Missing hourly forecast"
        )

    times = hourly.get("time")

    if not isinstance(times, list) or not times:
        raise WeatherServiceError(
            "Missing forecast timestamps"
        )

    records = []
    previous = None

    for index, value in enumerate(times):

        try:
            timestamp = datetime.fromisoformat(value)

            if timestamp.tzinfo is None:
                timestamp = timestamp.replace(
                    tzinfo=timezone.utc
                )
            else:
                timestamp = timestamp.astimezone(
                    timezone.utc
                )

        except (ValueError, TypeError) as exc:
            raise WeatherServiceError(
                "Invalid forecast timestamp"
            ) from exc

        if previous is not None and timestamp <= previous:
            raise WeatherServiceError(
                "Forecast timestamps not ordered"
            )

        previous = timestamp

        record = {
            "timestamp": timestamp,
        }

        for field, config in FIELDS.items():
            record[config[0]] = read_field(
                hourly,
                units,
                field,
                index,
                len(times),
            )

        records.append(record)

    return {
        "requested_latitude": latitude,
        "requested_longitude": longitude,
        "grid_latitude": grid_lat,
        "grid_longitude": grid_lon,
        "grid_distance_km": round(grid_distance, 3),
        "records": records,
    }


def fetch_batch(locations):

    if not 1 <= len(locations) <= BATCH_SIZE:
        raise ValueError("Invalid batch size")

    for lat, lon in locations:
        if not (
            valid_number(lat)
            and valid_number(lon)
            and -90 <= lat <= 90
            and -180 <= lon <= 180
        ):
            raise ValueError("Invalid location")

    params = {
        "latitude": ",".join(
            str(lat) for lat, _ in locations
        ),
        "longitude": ",".join(
            str(lon) for _, lon in locations
        ),
        "hourly": ",".join(FIELDS),
        "temperature_unit": "celsius",
        "wind_speed_unit": "ms",
        "timezone": "GMT",
        "forecast_days": 7,
    }

    try:
        data, retrieved_at = get_provider_json(
            URL, params=params, timeout=(5, 30)
        )

    except (requests.RequestException, ValueError) as exc:
        raise WeatherServiceError(
            "Batch weather provider unavailable"
        ) from exc

    if isinstance(data, dict) and len(locations) == 1:
        data = [data]

    if (
        not isinstance(data, list)
        or len(data) != len(locations)
    ):
        raise WeatherServiceError(
            "Forecast location count mismatch"
        )

    results = {}

    for coordinates, item in zip(locations, data):

        try:
            results[coordinates] = {
                "status": "available",
                "retrieved_at": retrieved_at,
                "forecast": parse_location(
                    item, *coordinates
                ),
            }

        except WeatherServiceError as exc:
            log.warning("Open-Meteo batch location validation failed: %s", exc)
            results[coordinates] = {
                "status": "unavailable",
                "reason": str(exc),
            }

    return results


def fetch_batch_weather(locations):

    if not 1 <= len(locations) <= MAX_LOCATIONS:
        raise ValueError("Invalid total location count")

    unique = list(dict.fromkeys(locations))

    results = {}
    request_count = 0

    for start in range(0, len(unique), BATCH_SIZE):

        batch = unique[start:start + BATCH_SIZE]

        request_count += 1

        try:
            results.update(fetch_batch(batch))

        except WeatherServiceError as exc:

            log.warning("Open-Meteo batch unavailable (%d locations): %s", len(batch), exc)
            for coordinates in batch:
                results[coordinates] = {
                    "status": "unavailable",
                    "reason": str(exc),
                }

    provider = "Open-Meteo"
    # Never mix model sources within one journey. If the primary fails
    # for all sample locations, use the independent configured provider.
    if weatherapi_fallback.configured() and not any(
        result["status"] == "available" for result in results.values()
    ):
        fallback = weatherapi_fallback.fetch_journey_locations(unique)
        request_count += len(unique)
        results = fallback
        provider = weatherapi_fallback.PROVIDER

    return {
        "provider": provider,
        "retrieved_at": min(
            (result["retrieved_at"] for result in results.values() if "retrieved_at" in result),
            default=datetime.now(timezone.utc),
        ),
        "requested_locations": len(locations),
        "unique_locations": len(unique),
        "request_count": request_count,
        "locations": results,
    }
