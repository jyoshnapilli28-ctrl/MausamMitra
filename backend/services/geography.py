import json

from functools import lru_cache
from pathlib import Path
from math import isfinite

from shapely.geometry import Point, shape
from shapely.strtree import STRtree


ROOT = Path(__file__).resolve().parents[2]

STATE_FILE = (
    ROOT
    / "data/geospatial/boundaries/india_adm1.geojson"
)


@lru_cache(maxsize=1)
def load_state_index():

    data = json.loads(
        STATE_FILE.read_text(encoding="utf-8")
    )

    if data.get("type") != "FeatureCollection":
        raise ValueError("Invalid boundary dataset")

    geometries = []
    properties = []

    for feature in data["features"]:

        geometry = shape(feature["geometry"])
        metadata = feature["properties"]

        if geometry.is_empty or not geometry.is_valid:
            raise ValueError(
                f"Invalid geometry: {metadata.get('shapeName')}"
            )

        if geometry.geom_type not in (
            "Polygon", "MultiPolygon"
        ):
            raise ValueError("Unsupported geometry")

        geometries.append(geometry)
        properties.append(metadata)

    if len(geometries) != 36:
        raise ValueError("Unexpected state boundary count")

    return STRtree(geometries), properties


def identify_state(latitude: float, longitude: float):

    if not (
        isfinite(latitude)
        and isfinite(longitude)
        and -90 <= latitude <= 90
        and -180 <= longitude <= 180
    ):
        raise ValueError("Invalid coordinates")

    tree, properties = load_state_index()

    point = Point(longitude, latitude)

    matches = tree.query(
        point,
        predicate="covered_by"
    )

    if len(matches) != 1:

        return {
            "state": None,
            "state_code": None,
            "status": (
                "ambiguous"
                if len(matches) > 1
                else "unavailable"
            ),
            "source": "geoBoundaries / DataMeet",
        }

    metadata = properties[int(matches[0])]

    return {
        "state": metadata["shapeName"],
        "state_code": metadata.get("shapeISO"),
        "status": "available",
        "source": "geoBoundaries / DataMeet",
        "boundary_id": "IND-ADM1-93758946",
        "represented_year": 2011,
    }
