from math import isfinite

from backend.optimization.sampling import (
    haversine_km,
    sample_geometry,
)


def adaptive_sample(
    coordinates,
    max_samples=12,
    min_interval_km=20.0,
):
    if max_samples < 2:
        raise ValueError("At least two samples required")

    if len(coordinates) < 2:
        raise ValueError("Invalid route geometry")

    if (
        not isfinite(min_interval_km)
        or min_interval_km <= 0
    ):
        raise ValueError("Invalid minimum interval")

    for lon, lat in coordinates:
        if not (
            isfinite(lon)
            and isfinite(lat)
            and -180 <= lon <= 180
            and -90 <= lat <= 90
        ):
            raise ValueError("Invalid geometry coordinates")

    total_distance = sum(
        haversine_km(
            coordinates[i - 1],
            coordinates[i],
        )
        for i in range(1, len(coordinates))
    )

    if total_distance <= 0:
        raise ValueError("Empty route geometry")

    interval = max(
        min_interval_km,
        total_distance / (max_samples - 1) * 1.000001,
    )

    sampled = sample_geometry(
        coordinates,
        interval_km=interval,
    )

    if sampled["sample_count"] > max_samples:
        raise ValueError("Sampling budget exceeded")

    return sampled
