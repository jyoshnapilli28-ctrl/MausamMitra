from math import (
    radians,
    sin,
    cos,
    asin,
    sqrt,
    isfinite
)

EARTH_RADIUS_KM = 6371.0088


def haversine_km(point_a, point_b):

    lon1, lat1 = map(radians, point_a)
    lon2, lat2 = map(radians, point_b)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        sin(dlat / 2) ** 2
        + cos(lat1)
        * cos(lat2)
        * sin(dlon / 2) ** 2
    )

    return (
        2 * EARTH_RADIUS_KM
        * asin(sqrt(min(1.0, max(0.0, a))))
    )


def sample_geometry(
    coordinates,
    interval_km=30.0
):

    if len(coordinates) < 2:
        raise ValueError(
            "At least two coordinates required"
        )

    if not isfinite(interval_km) or interval_km <= 0:
        raise ValueError(
            "Sampling interval must be positive"
        )

    cumulative = [0.0]

    for i in range(1, len(coordinates)):

        distance = haversine_km(
            coordinates[i - 1],
            coordinates[i]
        )

        cumulative.append(
            cumulative[-1] + distance
        )

    total = cumulative[-1]

    if total <= 0:
        raise ValueError("Empty route geometry")

    targets = [0.0]

    while targets[-1] + interval_km < total:

        targets.append(
            targets[-1] + interval_km
        )

    targets.append(total)

    samples = []
    segment = 1

    for index, target in enumerate(targets):

        while (
            segment < len(cumulative) - 1
            and cumulative[segment] < target
        ):
            segment += 1

        start = cumulative[segment - 1]
        end = cumulative[segment]

        length = end - start

        fraction = (
            (target - start) / length
            if length > 0
            else 0.0
        )

        lon1, lat1 = coordinates[segment - 1]
        lon2, lat2 = coordinates[segment]

        latitude = lat1 + fraction * (lat2 - lat1)
        longitude = lon1 + fraction * (lon2 - lon1)

        samples.append({
            "sample_id": index + 1,
            "latitude": round(latitude, 6),
            "longitude": round(longitude, 6),
            "distance_from_origin_km": round(
                target, 3
            ),
            "geometry_fraction": target / total
        })

    return {
        "geometry_length_km": round(total, 3),
        "original_points": len(coordinates),
        "sample_count": len(samples),
        "interval_km": interval_km,
        "samples": samples
    }
