from functools import lru_cache
from pathlib import Path
from math import isfinite

import numpy as np
import pandas as pd

from scipy.spatial import cKDTree

from backend.services.geography import identify_state


ROOT = Path(__file__).resolve().parents[2]

LOCALITY_FILE = (
    ROOT
    / "data/geospatial/localities/india_localities.csv"
)

EARTH_RADIUS_KM = 6371.0088

MAX_LOCALITY_DISTANCE_KM = 25.0


def spherical_coordinates(latitude, longitude):

    lat = np.radians(latitude)
    lon = np.radians(longitude)

    return np.column_stack((
        np.cos(lat) * np.cos(lon),
        np.cos(lat) * np.sin(lon),
        np.sin(lat),
    ))


@lru_cache(maxsize=1)
def load_locality_index():

    data = pd.read_csv(
        LOCALITY_FILE,
        dtype={
            "geonameid": str,
            "admin1_code": str,
            "admin2_code": str,
        },
        keep_default_na=False,
    )

    if data.empty:
        raise ValueError("Locality dataset is empty")

    if not data["geonameid"].is_unique:
        raise ValueError("Duplicate GeoNames IDs")

    latitude = data["latitude"].to_numpy(
        dtype=np.float64
    )

    longitude = data["longitude"].to_numpy(
        dtype=np.float64
    )

    if not (
        np.isfinite(latitude).all() and
        np.isfinite(longitude).all() and
        (np.abs(latitude) <= 90).all() and
        (np.abs(longitude) <= 180).all()
    ):
        raise ValueError("Invalid locality coordinates")

    points = spherical_coordinates(
        latitude,
        longitude,
    )

    tree = cKDTree(points)

    return tree, data


def chord_to_km(chord_distance):

    angle = 2 * np.arcsin(
        np.clip(chord_distance / 2, 0, 1)
    )

    return float(EARTH_RADIUS_KM * angle)


def nearest_locality(
    latitude: float,
    longitude: float,
):

    if not (
        isfinite(latitude) and
        isfinite(longitude) and
        -90 <= latitude <= 90 and
        -180 <= longitude <= 180
    ):
        raise ValueError("Invalid coordinates")

    state = identify_state(latitude, longitude)

    result = {
        "locality": None,
        "state": state["state"],
        "district": None,
        "geonameid": None,
        "distance_km": None,
        "feature_code": None,
        "display_name": (
            state["state"] or "Location unavailable"
        ),
        "status": "unavailable",
        "approximate": True,
        "source": "GeoNames",
    }

    if state["status"] != "available":
        return result

    tree, data = load_locality_index()

    point = spherical_coordinates(
        [latitude],
        [longitude],
    )[0]

    count = min(16, len(data))

    distances, indices = tree.query(
        point,
        k=count,
    )

    for chord, index in zip(
        np.atleast_1d(distances),
        np.atleast_1d(indices),
    ):

        distance_km = chord_to_km(chord)

        if distance_km > MAX_LOCALITY_DISTANCE_KM:
            break

        record = data.iloc[int(index)]

        candidate_state = identify_state(
            float(record["latitude"]),
            float(record["longitude"]),
        )

        if (
            candidate_state["status"] != "available"
            or candidate_state["state"] != state["state"]
        ):
            continue

        name = str(record["name"])

        result.update({
            "locality": name,
            "geonameid": str(record["geonameid"]),
            "distance_km": round(distance_km, 3),
            "feature_code": str(record["feature_code"]),
            "population": int(record["population"]),
            "locality_latitude": float(record["latitude"]),
            "locality_longitude": float(record["longitude"]),
            "admin1_code": str(record["admin1_code"]),
            "admin2_code": str(record["admin2_code"]),
            "display_name": f"Near {name}",
            "status": "available",
        })

        break

    return result
