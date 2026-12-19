from backend.services.localities import nearest_locality


def enrich_journey_geography(routes):

    cache = {}

    total = 0
    resolved = 0
    state_only = 0
    unavailable = 0

    enriched_routes = []

    for route in routes:

        enriched_samples = []

        for sample in route["samples"]:

            latitude = sample["latitude"]
            longitude = sample["longitude"]

            key = (latitude, longitude)

            if key not in cache:

                try:
                    cache[key] = nearest_locality(
                        latitude,
                        longitude,
                    )

                except (OSError, ValueError):
                    cache[key] = {
                        "locality": None,
                        "district": None,
                        "state": None,
                        "geonameid": None,
                        "distance_km": None,
                        "feature_code": None,
                        "display_name": "Location unavailable",
                        "status": "unavailable",
                        "approximate": True,
                        "source": "GeoNames",
                    }

            location = cache[key]

            total += 1

            if location["locality"]:
                resolved += 1

            elif location["state"]:
                state_only += 1

            else:
                unavailable += 1

            enriched_samples.append({
                **sample,
                "location": dict(location),
            })

        enriched_routes.append({
            **route,
            "samples": enriched_samples,
        })

    return {
        "routes": enriched_routes,
        "summary": {
            "provider": "GeoNames",
            "method": "offline_nearest_populated_place",
            "total_samples": total,
            "resolved_samples": resolved,
            "state_only_samples": state_only,
            "unavailable_samples": unavailable,
            "unique_coordinates": len(cache),
            "coverage_pct": round(
                resolved / total * 100, 2
            ) if total else 0.0,
            "approximate": True,
            "external_lookup_requests": 0,
            "disclaimer": (
                "Names represent nearby populated places, "
                "not exact administrative containment."
            ),
        },
    }
