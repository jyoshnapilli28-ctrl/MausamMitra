import json
from pathlib import Path
from datetime import datetime, timezone, timedelta

import requests


URL = "http://127.0.0.1:8000/api/v1/analysis"

payload = {
    "origin": {
        "latitude": 28.6138954,
        "longitude": 77.2090057
    },

    "destination": {
        "latitude": 30.7334421,
        "longitude": 76.7797143
    },

    "reference_time": (
        datetime.now(timezone.utc)
        + timedelta(hours=1)
    ).isoformat(),

    "interval_km": 30
}


print("FROSTROUTE INTEGRATED API TEST")
print("=" * 60)

print("\nREQUEST")
print(json.dumps(payload, indent=4))

print("\nExecuting complete analysis pipeline...")

response = requests.post(
    URL,
    json=payload,
    timeout=1400
)

print("\nHTTP Status:", response.status_code)

if response.status_code != 200:

    print(response.text)
    raise SystemExit(1)

data = response.json()

print("\nAPI RESPONSE SUMMARY")
print("=" * 60)

for key in [
    "application",
    "analysis_version",
    "status",
    "available_routes",
    "analyzed_routes",
    "total_samples",
    "successful_samples",
    "coverage_pct"
]:

    print(f"{key}: {data[key]}")

for route in data["routes"]:

    print("\nROUTE:", route["route_id"])
    print("Distance:", route["distance_km"])
    print("Duration:", route["duration_minutes"])
    print("Samples:", route["sample_count"])

    print("\nEXPOSURE SUMMARY")

    print(
        json.dumps(
            route["analysis"]["summary"],
            indent=4
        )
    )

output = Path(
    "data/processed/api_analysis_response.json"
)

output.write_text(
    json.dumps(data, indent=2)
)

print("\nSaved:", output)
print("INTEGRATED API TEST COMPLETED")
