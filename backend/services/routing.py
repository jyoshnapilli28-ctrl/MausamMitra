from math import isfinite

import requests


URL = "https://router.project-osrm.org/route/v1/driving"


class RoutingError(Exception):
    pass


def validate_coordinates(latitude, longitude):

    if not isfinite(latitude) or not -90 <= latitude <= 90:
        raise ValueError("Invalid latitude")

    if not isfinite(longitude) or not -180 <= longitude <= 180:
        raise ValueError("Invalid longitude")


def fetch_routes(
    origin_latitude: float,
    origin_longitude: float,
    destination_latitude: float,
    destination_longitude: float
):

    validate_coordinates(
        origin_latitude,
        origin_longitude
    )

    validate_coordinates(
        destination_latitude,
        destination_longitude
    )

    if (
        origin_latitude == destination_latitude
        and origin_longitude == destination_longitude
    ):
        raise ValueError(
            "Origin and destination must differ"
        )

    coordinates = (
        f"{origin_longitude},{origin_latitude};"
        f"{destination_longitude},{destination_latitude}"
    )

    params = {
        "alternatives": "true",
        "overview": "full",
        "geometries": "geojson",
        "steps": "false"
    }

    try:
        response = requests.get(
            f"{URL}/{coordinates}",
            params=params,
            timeout=45
        )

        response.raise_for_status()
        data = response.json()

    except (requests.RequestException, ValueError) as exc:

        raise RoutingError(
            "Route geometry retrieval failed"
        ) from exc

    if data.get("code") != "Ok":

        raise RoutingError(
            data.get("message", "No route available")
        )

    results = []

    for index, route in enumerate(data.get("routes", [])):

        geometry = route["geometry"]["coordinates"]

        if len(geometry) < 2:
            continue

        distance = float(route["distance"])
        duration = float(route["duration"])

        if not (
            isfinite(distance)
            and isfinite(duration)
            and distance > 0
            and duration > 0
        ):
            continue

        results.append({
            "route_id": f"route_{index + 1}",

            "distance_km": round(
                distance / 1000, 2
            ),

            "duration_minutes": round(
                duration / 60, 2
            ),

            "geometry": {
                "type": "LineString",
                "coordinates": geometry
            },

            "geometry_points": len(geometry),

            "provider": "OSRM",

            "traffic_validated": False,

            "disclaimer": (
                "Experimental route geometry. "
                "Not a travel safety assessment."
            )
        })

    if not results:
        raise RoutingError(
            "No usable route geometries returned"
        )

    return results
