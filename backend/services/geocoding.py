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
