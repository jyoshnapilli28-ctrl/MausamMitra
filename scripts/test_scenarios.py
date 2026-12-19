import json
from pathlib import Path
from datetime import datetime, timezone, timedelta
from time import perf_counter

from backend.optimization.scenarios import (
    compare_scenarios
)


routes = json.loads(
    Path(
        "data/processed/sample_routes.json"
    ).read_text()
)

sampled_routes = json.loads(
    Path(
        "data/processed/sampled_routes.json"
    ).read_text()
)

route = routes[0]
sampled = sampled_routes[0]

now = datetime.now(timezone.utc)

reference_times = [
    now + timedelta(hours=1),
    now + timedelta(hours=4),
    now + timedelta(hours=7)
]

print("FROSTROUTE SCENARIO COMPARISON")
print("=" * 65)

start = perf_counter()

result = compare_scenarios(
    sampled_route=sampled,
    duration_minutes=route["duration_minutes"],
    reference_times=reference_times
)

elapsed = perf_counter() - start

print("\nScenarios:", result["scenario_count"])

print(
    "Unique cached locations:",
    result["unique_cached_locations"]
)

print(f"Execution time: {elapsed:.2f} seconds")

for scenario in result["scenarios"]:

    print("\n" + "=" * 65)

    print("Scenario:", scenario["scenario_id"])

    print(
        "Reference time:",
        scenario["reference_time"]
    )

    print(
        json.dumps(
            scenario["summary"],
            indent=4
        )
    )

output = Path(
    "data/processed/scenario_comparison.json"
)

output.write_text(
    json.dumps(result, indent=2)
)

print("\nSaved:", output)
print("SCENARIO COMPARISON COMPLETED")
