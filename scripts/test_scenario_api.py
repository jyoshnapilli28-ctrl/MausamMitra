import json
import requests

from pathlib import Path
from time import perf_counter
from datetime import datetime, timezone, timedelta


URL = (
    "http://127.0.0.1:8000"
    "/api/v1/scenarios/compare"
)

now = datetime.now(timezone.utc)

payload = {
    "origin": {
        "latitude": 28.6138954,
        "longitude": 77.2090057
    },

    "destination": {
        "latitude": 30.7334421,
        "longitude": 76.7797143
    },

    "reference_times": [
        (now + timedelta(hours=1)).isoformat(),
        (now + timedelta(hours=4)).isoformat(),
        (now + timedelta(hours=7)).isoformat()
    ],

    "interval_km": 30
}

print("FROSTROUTE SCENARIO API TEST")
print("=" * 65)

start = perf_counter()

response = requests.post(
    URL,
    json=payload,
    timeout=1000
)

elapsed = perf_counter() - start

print("HTTP Status:", response.status_code)
print(f"Execution time: {elapsed:.2f} seconds")

if response.status_code != 200:

    print(response.text)
    raise SystemExit(1)

data = response.json()

print("\nAPI SUMMARY")
print("=" * 65)

for key in [
    "status",
    "scenario_count",
    "unique_cached_locations",
    "total_evaluations",
    "successful_evaluations",
    "coverage_pct"
]:

    print(f"{key}: {data[key]}")

for scenario in data["scenarios"]:

    print("\nScenario:", scenario["scenario_id"])

    print(
        json.dumps(
            scenario["summary"],
            indent=4
        )
    )

output = Path(
    "data/processed/scenario_api_response.json"
)

output.write_text(
    json.dumps(data, indent=2)
)

print("\nSaved:", output)
print("SCENARIO API TEST COMPLETED")
