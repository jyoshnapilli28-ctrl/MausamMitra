import json
from datetime import datetime

from ml.inference.predictor import predict_visibility

scenarios = [
    {
        "name": "Cold and saturated air",
        "temperature_c": 5.0,
        "dew_point_c": 5.0,
        "wind_speed_ms": 0.5,
        "timestamp": "2025-01-15T06:00:00+05:30"
    },
    {
        "name": "Moderate winter conditions",
        "temperature_c": 15.0,
        "dew_point_c": 10.0,
        "wind_speed_ms": 2.5,
        "timestamp": "2025-01-15T10:00:00+05:30"
    },
    {
        "name": "Warm and dry conditions",
        "temperature_c": 32.0,
        "dew_point_c": 15.0,
        "wind_speed_ms": 4.0,
        "timestamp": "2025-06-15T14:00:00+05:30"
    }
]

for scenario in scenarios:

    print("\n" + "=" * 60)
    print(scenario["name"])
    print("=" * 60)

    result = predict_visibility(
        latitude=28.567,
        longitude=77.103,
        temperature_c=scenario["temperature_c"],
        dew_point_c=scenario["dew_point_c"],
        wind_speed_ms=scenario["wind_speed_ms"],
        timestamp=datetime.fromisoformat(
            scenario["timestamp"]
        )
    )

    print(json.dumps(result, indent=4))

print("\nINFERENCE DEMONSTRATION COMPLETED")
