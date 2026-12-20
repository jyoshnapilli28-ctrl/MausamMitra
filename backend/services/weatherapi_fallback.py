"""Optional WeatherAPI.com fallback for consumer forecasts (free 3-day horizon).

Only provider-reported measurements are used. Missing or non-equivalent fields
are returned as null; the source and retrieval time are retained.
"""
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import logging
from math import isfinite
import os
from threading import Lock
from time import monotonic, sleep
from zoneinfo import ZoneInfo

import requests

from backend.optimization.sampling import haversine_km
from backend.services.weather import WeatherServiceError

PROVIDER = "WeatherAPI.com"
URL = "https://api.weatherapi.com/v1/forecast.json"
IST = ZoneInfo("Asia/Kolkata")
log = logging.getLogger(__name__)
_lock = Lock()
_cache = OrderedDict()
_next_request = 0.0
_backoff_until = 0.0
TTL = 180
CACHE_LIMIT = 64
# Only closely corresponding conditions; other codes remain unavailable.
CONDITION_CODES = {1000: 0, 1003: 2, 1009: 3, 1135: 45, 1147: 48}
CORE = ("temperature_c", "dew_point_c", "relative_humidity_pct",
        "wind_speed_ms", "provider_visibility_m")


def configured():
    return bool(os.getenv("WEATHERAPI_KEY", "").strip())


def number(value, low=-float("inf"), high=float("inf")):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return float(value) if isfinite(value) and low <= value <= high else None


def convert(value, scale, low=0):
    n = number(value, low)
    return None if n is None else n * scale


def condition(value):
    return CONDITION_CODES.get(value.get("code")) if isinstance(value, dict) else None


def get_payload(latitude, longitude, days):
    global _next_request, _backoff_until
    secret = os.getenv("WEATHERAPI_KEY", "").strip()
    if not secret:
        raise WeatherServiceError("WeatherAPI fallback is not configured")
    days = min(max(days, 1), 3)
    cache_key = (round(latitude, 5), round(longitude, 5), days)
    with _lock:
        now = monotonic()
        cached = _cache.get(cache_key)
        if cached and cached[0] > now:
            _cache.move_to_end(cache_key)
            return cached[1], cached[2]
        if now < _backoff_until:
            raise WeatherServiceError("Fallback weather provider temporarily unavailable")
        start = max(now, _next_request)
        _next_request = start + 0.20  # below the free plan's 10 requests/sec
    sleep(max(0, start - monotonic()))
    with _lock:
        if monotonic() < _backoff_until:
            raise WeatherServiceError("Fallback weather provider temporarily unavailable")
    response = None
    try:
        response = requests.get(URL, params={
            "key": secret, "q": f"{latitude},{longitude}", "days": days,
            "aqi": "no", "alerts": "no",
        }, timeout=(4, 8))
        response.raise_for_status()
        data = response.json()
    except (requests.RequestException, ValueError) as exc:
        status = getattr(response, "status_code", None)
        # Never log the request URL or exception text: it contains the API key.
        log.warning("WeatherAPI fallback failed: HTTP=%s type=%s", status, type(exc).__name__)
        if status in (401, 403, 429) or isinstance(exc, (requests.Timeout, requests.ConnectionError)):
            with _lock:
                _backoff_until = max(_backoff_until, monotonic() + 60)
        raise WeatherServiceError("Fallback weather provider unavailable") from None
    if not isinstance(data, dict) or data.get("error") or not isinstance(data.get("forecast"), dict):
        raise WeatherServiceError("Invalid fallback forecast response")
    retrieved = datetime.now(timezone.utc)
    with _lock:
        _cache[cache_key] = (monotonic() + TTL, data, retrieved)
        _cache.move_to_end(cache_key)
        while len(_cache) > CACHE_LIMIT:
            _cache.popitem(last=False)
    return data, retrieved


def hour_record(hour):
    stamp = datetime.fromtimestamp(hour["time_epoch"], timezone.utc)
    return {
        "timestamp": stamp,
        "temperature_c": number(hour.get("temp_c"), -100, 70),
        "dew_point_c": number(hour.get("dewpoint_c"), -100, 70),
        "relative_humidity_pct": number(hour.get("humidity"), 0, 100),
        "wind_speed_ms": convert(hour.get("wind_kph"), 1 / 3.6),
        "provider_visibility_m": convert(hour.get("vis_km"), 1000),
        "feels_like_c": number(hour.get("feelslike_c"), -150, 100),
        "precipitation_mm": number(hour.get("precip_mm"), 0),
        "snowfall_cm": number(hour.get("snow_cm"), 0),
        # Rain probability is not the probability of all precipitation.
        "precipitation_probability_pct": None,
        # Total precipitation is not rainfall alone.
        "rain_mm": None,
        "cloud_cover_pct": number(hour.get("cloud"), 0, 100),
        "wind_gusts_ms": convert(hour.get("gust_kph"), 1 / 3.6),
        "weather_code": condition(hour.get("condition")),
        "is_day": hour.get("is_day") if hour.get("is_day") in (0, 1) else None,
    }


def solar(date, value):
    try:
        return datetime.strptime(f"{date} {value}", "%Y-%m-%d %I:%M %p").replace(tzinfo=IST)
    except (TypeError, ValueError):
        return None


def complete_extreme(hours, key, function, multiplier=1, low=-float("inf")):
    vals = [number(h.get(key), low) for h in hours]
    if len(vals) != 24 or any(v is None for v in vals):
        return None
    return function(vals) * multiplier


def daily_record(entry):
    date = entry["date"]
    daily = entry["day"]
    hours = entry["hour"]
    astro = entry.get("astro") or {}
    rise, setting = solar(date, astro.get("sunrise")), solar(date, astro.get("sunset"))
    daylight = (setting - rise).total_seconds() if rise and setting and setting >= rise else None
    return {
        "date": date,
        "weather_code": condition(daily.get("condition")),
        "temperature_min_c": number(daily.get("mintemp_c"), -100, 70),
        "temperature_max_c": number(daily.get("maxtemp_c"), -100, 70),
        "feels_like_min_c": complete_extreme(hours, "feelslike_c", min),
        "feels_like_max_c": complete_extreme(hours, "feelslike_c", max),
        "daylight_duration_seconds": daylight,
        "precipitation_mm": number(daily.get("totalprecip_mm"), 0),
        "precipitation_probability_max_pct": None,
        "rain_mm": None,
        "snowfall_cm": number(daily.get("totalsnow_cm"), 0),
        "wind_speed_max_ms": convert(daily.get("maxwind_kph"), 1 / 3.6),
        "wind_gusts_max_ms": complete_extreme(hours, "gust_kph", max, 1 / 3.6, 0),
        "uv_index_max": complete_extreme(hours, "uv", max, 1, 0),
        "sunrise": rise.isoformat() if rise else None,
        "sunset": setting.isoformat() if setting else None,
    }


def parsed_forecast(latitude, longitude, days):
    data, retrieved = get_payload(latitude, longitude, days)
    try:
        loc = data["location"]
        if loc.get("tz_id") not in {"Asia/Kolkata", "Asia/Calcutta"}:
            raise ValueError("Provider location outside Indian time zone")
        grid_lat, grid_lon = number(loc["lat"], -90, 90), number(loc["lon"], -180, 180)
        if grid_lat is None or grid_lon is None:
            raise ValueError("Invalid provider coordinates")
        distance = haversine_km((longitude, latitude), (grid_lon, grid_lat))
        if distance > 50:
            raise ValueError("Provider location more than 50 km away")
        forecast_days = data["forecast"]["forecastday"]
        if not 1 <= len(forecast_days) <= min(days, 3):
            raise ValueError("Invalid forecast range")
        records = [hour_record(hour) for entry in forecast_days for hour in entry["hour"]]
        if not records or any(b["timestamp"] <= a["timestamp"] for a, b in zip(records, records[1:])):
            raise ValueError("Invalid hourly timestamps")
        daily = [daily_record(entry) for entry in forecast_days]
        return grid_lat, grid_lon, distance, retrieved, records, daily
    except (KeyError, ValueError, TypeError, OverflowError, AttributeError) as exc:
        log.warning("WeatherAPI forecast validation failed: %s", type(exc).__name__)
        raise WeatherServiceError("Invalid fallback weather data") from None


def fetch_consumer_forecast(latitude, longitude, days, include_daily=False):
    lat, lon, _distance, retrieved, records, daily = parsed_forecast(latitude, longitude, days)
    complete = [r for r in records if all(r[k] is not None for k in CORE)]
    if not complete:
        raise WeatherServiceError("No complete fallback hourly records")
    result = {
        "provider": PROVIDER,
        "requested_latitude": latitude,
        "requested_longitude": longitude,
        "grid_latitude": lat,
        "grid_longitude": lon,
        "retrieved_at": retrieved.isoformat(),
        "timezone": "UTC",
        "records_count": len(complete),
        "skipped_records": len(records) - len(complete),
        "records": complete,
    }
    if include_daily:
        result["daily"] = {"provider": PROVIDER, "timezone": "Asia/Kolkata",
                           "records_count": len(daily), "records": daily}
        result["daily_status"] = "available"
    return result


def fetch_journey_locations(locations):
    def one(coordinates):
        try:
            lat, lon, distance, retrieved, records, _daily = parsed_forecast(*coordinates, 3)
            if not any(any(r[k] is not None for k in CORE) for r in records):
                raise WeatherServiceError("No usable fallback records")
            return coordinates, {
                "status": "available",
                "retrieved_at": retrieved,
                "forecast": {
                    "requested_latitude": coordinates[0], "requested_longitude": coordinates[1],
                    "grid_latitude": lat, "grid_longitude": lon,
                    "grid_distance_km": round(distance, 3), "records": records,
                },
            }
        except WeatherServiceError as exc:
            return coordinates, {"status": "unavailable", "reason": str(exc)}
    # At most four concurrent calls, globally paced below provider's quota.
    with ThreadPoolExecutor(max_workers=4) as pool:
        return dict(pool.map(one, locations))
