import json
from datetime import datetime, timezone, timedelta
from pathlib import Path

from backend.optimization.exposure import (
    analyze_exposure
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

route_lookup = {
    route["route_id"]: route
    for route in routes
}

reference_time = (
    datetime.now(timezone.utc)
    + timedelta(hours=1)
)

results = []

print("FROSTROUTE EXPERIMENTAL EXPOSURE ANALYSIS")
print("=" * 65)

for sampled in sampled_routes:

    route = route_lookup[
        sampled["route_id"]
    ]

    print("\nAnalyzing:", route["route_id"])
    print("Samples:", sampled["sample_count"])

    result = analyze_exposure(
        sampled_route=sampled,
        duration_minutes=route["duration_minutes"],
        reference_time=reference_time
    )

    print("\nANALYSIS SUMMARY")

    print(
        json.dumps(
            result["summary"],
            indent=4
        )
    )

    print("\nSAMPLE COMPARISONS")
    print("-" * 65)

    for sample in result["samples"]:

        print(
            f"Sample {sample['sample_id']:02d} | "
            f"Provider: "
            f"{sample['provider_visibility_m']:8.2f} m | "
            f"ML: "
            f"{sample['ml_visibility_m']:8.2f} m | "
            f"Score: "
            f"{sample['low_visibility_score']:.4f}"
        )

    if result["failures"]:

        print("\nFAILED SAMPLES")

        print(
            json.dumps(
                result["failures"],
                indent=4
            )
        )

    results.append({
        "route_id": route["route_id"],
        **result
    })

output = Path(
    "data/processed/exposure_analysis.json"
)

output.write_text(
    json.dumps(results, indent=2)
)

print("\nSaved:", output)
print("EXPERIMENTAL EXPOSURE ANALYSIS COMPLETED")
