from backend.services.geocoding import search_location
from backend.services.routing import fetch_routes

import json
from pathlib import Path


origin = search_location("New Delhi, India")[0]

destination = search_location(
    "Chandigarh, India"
)[0]

print("FROSTROUTE ROUTING TEST")
print("=" * 60)

print("Origin:", origin["display_name"])
print("Destination:", destination["display_name"])

routes = fetch_routes(
    origin_latitude=origin["latitude"],
    origin_longitude=origin["longitude"],
    destination_latitude=destination["latitude"],
    destination_longitude=destination["longitude"]
)

print("\nCandidate routes:", len(routes))

for route in routes:

    print("\n" + "=" * 60)

    print("Route ID:", route["route_id"])
    print("Distance (km):", route["distance_km"])
    print("Duration (min):", route["duration_minutes"])
    print("Geometry points:", route["geometry_points"])
    print("Provider:", route["provider"])

output = Path("data/processed/sample_routes.json")

output.parent.mkdir(
    parents=True,
    exist_ok=True
)

with open(output, "w") as file:

    json.dump(
        routes,
        file,
        indent=2
    )

print("\nSaved:", output)
print("Map data: OpenStreetMap contributors")
print("ROUTING TEST COMPLETED")
