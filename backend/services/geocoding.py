from functools import lru_cache
from threading import Lock
from time import monotonic, sleep
from math import isfinite

import requests


URL = "https://nominatim.openstreetmap.org/search"

HEADERS = {
    "User-Agent": "FrostRoute/1.0 EducationalPrototype",
    "Accept": "application/json"
}

_request_lock = Lock()
_last_request = 0.0


class GeocodingError(Exception):
    pass


@lru_cache(maxsize=256)
def _search_cached(query):

    global _last_request

    params = {
        "q": query,
        "format": "jsonv2",
        "addressdetails": 1,
        "countrycodes": "in",
        "limit": 5
    }

    try:

        with _request_lock:

            wait = 1.1 - (
                monotonic() - _last_request
            )

            if wait > 0:
                sleep(wait)

            try:
                response = requests.get(
                    URL,
                    params=params,
                    headers=HEADERS,
                    timeout=20
                )
            finally:
                _last_request = monotonic()

        response.raise_for_status()
        data = response.json()

    except (requests.RequestException, ValueError) as exc:

        raise GeocodingError(
            "Location search failed"
        ) from exc

    if not isinstance(data, list):
        raise GeocodingError(
            "Unexpected geocoding response"
        )

    results = []

    for item in data:

        latitude = float(item["lat"])
        longitude = float(item["lon"])

        if not (
            isfinite(latitude)
            and isfinite(longitude)
            and -90 <= latitude <= 90
            and -180 <= longitude <= 180
        ):
            continue

        results.append({
            "name": item.get("name", ""),
            "display_name": item["display_name"],
            "latitude": latitude,
            "longitude": longitude,
            "type": item.get("type"),
            "provider": "OpenStreetMap Nominatim"
        })

    return results


def search_location(query: str):

    query = " ".join(query.strip().split())

    if len(query) < 2 or len(query) > 200:
        raise ValueError("Invalid location query")

    return [
        dict(result)
        for result in _search_cached(query)
    ]


REVERSE_URL = "https://nominatim.openstreetmap.org/reverse"


@lru_cache(maxsize=1024)
def _reverse_cached(latitude, longitude):

    global _last_request

    params = {
        "lat": latitude,
        "lon": longitude,
        "format": "jsonv2",
        "addressdetails": 1,
        "zoom": 14,
        "accept-language": "en",
    }

    try:
        with _request_lock:

            wait = 1.1 - (
                monotonic() - _last_request
            )

            if wait > 0:
                sleep(wait)

            try:
                response = requests.get(
                    REVERSE_URL,
                    params=params,
                    headers=HEADERS,
                    timeout=(5, 15),
                )
            finally:
                _last_request = monotonic()

        response.raise_for_status()
        data = response.json()

    except (requests.RequestException, ValueError) as exc:
        raise GeocodingError(
            "Reverse geocoding unavailable"
        ) from exc

    if not isinstance(data, dict):
        raise GeocodingError(
            "Invalid reverse geocoding response"
        )

    address = data.get("address")

    if not isinstance(address, dict):
        raise GeocodingError(
            "No geographical address available"
        )

    if address.get("country_code") != "in":
        raise GeocodingError(
            "Location outside supported country"
        )

    locality = None
    locality_type = None

    for field in (
        "city",
        "town",
        "village",
        "hamlet",
        "municipality",
    ):
        value = address.get(field)

        if isinstance(value, str) and value.strip():
            locality = value.strip()
            locality_type = field
            break

    return {
        "locality": locality,
        "locality_type": locality_type,
        "district": address.get("state_district"),
        "state": address.get("state"),
        "country": address.get("country"),
        "provider": "OpenStreetMap Nominatim",
        "approximate": True,
    }


def reverse_location(latitude: float, longitude: float):

    if not (
        isfinite(latitude)
        and isfinite(longitude)
        and -90 <= latitude <= 90
        and -180 <= longitude <= 180
    ):
        raise ValueError("Invalid coordinates")

    return dict(
        _reverse_cached(latitude, longitude)
    )
