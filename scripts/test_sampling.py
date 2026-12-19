import json
from pathlib import Path

from backend.optimization.sampling import (
    sample_geometry
)

routes = json.loads(
    Path(
        "data/processed/sample_routes.json"
    ).read_text()
)

results = []

print("FROSTROUTE SPATIAL SAMPLING")
print("=" * 60)

for route in routes:

    result = sample_geometry(
        route["geometry"]["coordinates"],
        interval_km=30
    )

    print("\nRoute:", route["route_id"])
    print("OSRM distance:", route["distance_km"])
    print(
        "Geometry distance:",
        result["geometry_length_km"]
    )

    print(
        "Original points:",
        result["original_points"]
    )

    print(
        "Sampled points:",
        result["sample_count"]
    )

    reduction = (
        1
        - result["sample_count"]
        / result["original_points"]
    ) * 100

    print(
        f"Point reduction: {reduction:.2f}%"
    )

    print("\nSAMPLED COORDINATES")
    print("-" * 60)

    for sample in result["samples"]:

        print(
            f"Point {sample['sample_id']:02d} | "
            f"Distance: "
            f"{sample['distance_from_origin_km']:8.3f} km | "
            f"Lat: {sample['latitude']:.6f} | "
            f"Lon: {sample['longitude']:.6f}"
        )

    results.append({
        "route_id": route["route_id"],
        **result
    })

output = Path(
    "data/processed/sampled_routes.json"
)

output.write_text(
    json.dumps(results, indent=2)
)

print("\nSaved:", output)
print("SPATIAL SAMPLING COMPLETED")
