from backend.services.geography import identify_state

from backend.services.geocoding import (
    reverse_location,
    GeocodingError,
)


def identify_location(
    latitude: float,
    longitude: float,
    include_locality: bool = False,
):

    offline = identify_state(latitude, longitude)

    result = {
        "locality": None,
        "locality_type": None,
        "district": None,
        "state": offline["state"],
        "country": (
            "India" if offline["state"] else None
        ),
        "state_source": offline["source"],
        "locality_source": None,
        "approximate": True,
        "status": offline["status"],
    }

    if not include_locality:
        return result

    try:
        online = reverse_location(
            latitude,
            longitude,
        )

    except GeocodingError:
        return result

    result.update({
        "locality": online["locality"],
        "locality_type": online["locality_type"],
        "district": online["district"],
        "state": online["state"] or offline["state"],
        "country": online["country"],
        "state_source": (
            online["provider"]
            if online["state"]
            else offline["source"]
        ),
        "locality_source": online["provider"],
        "status": "available",
    })

    return result
