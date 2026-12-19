from fastapi import APIRouter, Query, HTTPException

from backend.services.location_intelligence import (
    identify_location,
)

router = APIRouter(
    prefix="/api/v1/locations",
    tags=["Location Intelligence"],
)


@router.get("/reverse")
def reverse_geography(
    latitude: float = Query(
        ...,
        ge=-90,
        le=90,
    ),
    longitude: float = Query(
        ...,
        ge=-180,
        le=180,
    ),
    include_locality: bool = Query(False),
):

    try:
        result = identify_location(
            latitude=latitude,
            longitude=longitude,
            include_locality=include_locality,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail="Invalid coordinates or boundary data",
        ) from exc

    except OSError as exc:
        raise HTTPException(
            status_code=503,
            detail="Geographical dataset unavailable",
        ) from exc

    names = []

    for field in ("locality", "district", "state"):
        value = result.get(field)

        if value and value not in names:
            names.append(value)

    if result["locality"]:
        display_name = f"Near {result['locality']}"
    elif result["district"]:
        display_name = result["district"]
    elif result["state"]:
        display_name = result["state"]
    else:
        display_name = "Location unavailable"

    return {
        "latitude": latitude,
        "longitude": longitude,
        **result,
        "display_name": display_name,
        "full_name": ", ".join(names) or None,
        "locality_requested": include_locality,
        "locality_resolved": bool(result["locality"]),
        "attribution": {
            "boundaries": (
                "geoBoundaries / DataMeet India, CC BY 2.5 IN"
            ),
            "locality": (
                "OpenStreetMap contributors"
                if result["locality_source"]
                else None
            ),
        },
        "disclaimer": (
            "Approximate geographical identification. "
            "Not an authoritative administrative address."
        ),
    }
