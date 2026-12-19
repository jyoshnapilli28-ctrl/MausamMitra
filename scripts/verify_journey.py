from datetime import datetime, timezone, timedelta
from time import perf_counter, sleep

import requests


URL = "http://127.0.0.1:8000/api/v1/journey/plan"

CITIES = {
    "Delhi": (28.6139, 77.2090),
    "Chandigarh": (30.7333, 76.7794),
    "Srikakulam": (18.2949, 83.8938),
    "Visakhapatnam": (17.6868, 83.2185),
    "Chennai": (13.0827, 80.2707),
    "Bengaluru": (12.9716, 77.5946),
    "Mumbai": (19.0760, 72.8777),
    "Pune": (18.5204, 73.8567),
    "Kolkata": (22.5726, 88.3639),
    "Bhubaneswar": (20.2961, 85.8245),
    "Guwahati": (26.1445, 91.7362),
    "Shillong": (25.5788, 91.8933),
    "Srinagar": (34.0837, 74.7973),
    "Jammu": (32.7266, 74.8570),
    "Bhopal": (23.2599, 77.4126),
    "Indore": (22.7196, 75.8577),
    "Ahmedabad": (23.0225, 72.5714),
    "Jaipur": (26.9124, 75.7873),
}

JOURNEYS = [
    ("Delhi", "Chandigarh"),
    ("Srikakulam", "Visakhapatnam"),
    ("Chennai", "Bengaluru"),
    ("Mumbai", "Pune"),
    ("Kolkata", "Bhubaneswar"),
    ("Guwahati", "Shillong"),
    ("Srinagar", "Jammu"),
    ("Bhopal", "Indore"),
    ("Ahmedabad", "Jaipur"),
    ("Delhi", "Chennai"),
]


def coordinates(city):
    lat, lon = CITIES[city]

    return {
        "latitude": lat,
        "longitude": lon,
    }


def verify_response(data):
    assert data["status"] == "routes_ready"
    assert 1 <= data["planned_routes"] <= 3
    assert data["planned_routes"] == len(data["routes"])
    assert data["total_samples"] <= 36

    assert data["total_samples"] == sum(
        route["sample_count"]
        for route in data["routes"]
    )

    for route in data["routes"]:
        assert route["distance_km"] > 0
        assert route["duration_minutes"] > 0
        assert route["sample_count"] >= 2
        assert route["sample_count"] == len(
            route["samples"]
        )

        samples = route["samples"]

        assert samples[0]["geometry_fraction"] == 0
        assert abs(
            samples[-1]["geometry_fraction"] - 1
        ) < 1e-8

        assert all(
            a["geometry_fraction"] <= b["geometry_fraction"]
            for a, b in zip(samples, samples[1:])
        )

        assert route["traffic_validated"] is False

    assert data["weather_status"] == "not_requested"
    assert data["ml_status"] == "not_requested"


passed = 0
failed = 0

print("=" * 70)
print("MAUSAMMITRA — NATIONWIDE ROUTING VERIFICATION")
print("=" * 70)

for origin, destination in JOURNEYS:

    payload = {
        "origin": coordinates(origin),
        "destination": coordinates(destination),
        "departure_time": (
            datetime.now(timezone.utc)
            + timedelta(hours=1)
        ).isoformat(),
    }

    print(f"\n{origin} -> {destination}")

    start = perf_counter()

    try:
        response = requests.post(
            URL,
            json=payload,
            timeout=60,
        )

        elapsed = perf_counter() - start

        if response.status_code != 200:
            print("FAIL:", response.status_code)
            print(response.text[:500])
            failed += 1
            continue

        data = response.json()

        verify_response(data)

        print(f"PASS | Response time: {elapsed:.2f}s")
        print("Routes:", data["planned_routes"])
        print("Total samples:", data["total_samples"])

        for route in data["routes"]:
            print(
                f"  {route['route_id']}: "
                f"{route['distance_km']:.2f} km | "
                f"{route['duration_minutes']:.2f} min | "
                f"{route['sample_count']} samples | "
                f"interval: "
                f"{route['sampling_interval_km']:.2f} km"
            )

        passed += 1

    except Exception as exc:
        print("FAIL:", type(exc).__name__, str(exc))
        failed += 1

    finally:
        sleep(2)


print("\n" + "=" * 70)
print("FINAL RESULTS")
print("=" * 70)
print("Total journeys:", len(JOURNEYS))
print("Passed:", passed)
print("Failed:", failed)
print(f"Success rate: {passed / len(JOURNEYS) * 100:.1f}%")

raise SystemExit(1 if failed else 0)
