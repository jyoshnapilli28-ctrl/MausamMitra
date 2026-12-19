from pathlib import Path
import json
import subprocess
from datetime import datetime, timezone

from backend.main import app

ROOT = Path.cwd()

print("FROSTROUTE BACKEND COMPLETION AUDIT")
print("=" * 65)

print("\n1. SOURCE CODE INVENTORY")

inventory = {}

for directory in ["backend", "ml", "scripts", "tests"]:

    files = sorted(Path(directory).rglob("*.py"))

    lines = sum(
        len(file.read_text().splitlines())
        for file in files
    )

    inventory[directory] = {
        "python_files": len(files),
        "source_lines": lines
    }

    print(
        f"{directory:12} | "
        f"Files: {len(files):3} | "
        f"Lines: {lines:5}"
    )


print("\n2. API ENDPOINT INVENTORY")

endpoints = []

for route_path, operations in app.openapi()["paths"].items():

    for method in operations:

        if method.upper() not in {
            "GET", "POST", "PUT", "PATCH",
            "DELETE", "HEAD", "OPTIONS"
        }:
            continue

        endpoints.append({
            "method": method.upper(),
            "path": route_path
        })

        print(f"{method.upper():6} {route_path}")

print("Total endpoints:", len(endpoints))


print("\n3. MODEL ARTIFACTS")

models = []

for path in sorted(
    Path("ml/models").glob("*.joblib")
):

    size = path.stat().st_size

    models.append({
        "file": path.name,
        "size_bytes": size
    })

    print(
        f"{path.name:40} "
        f"{size / 1024:.2f} KB"
    )


print("\n4. REQUIRED FILES")

required = [
    "backend/main.py",
    "backend/api/intelligence.py",
    "backend/api/analysis.py",
    "backend/api/scenarios.py",
    "backend/core/middleware.py",
    "backend/schemas/requests.py",
    "backend/services/weather.py",
    "backend/services/geocoding.py",
    "backend/services/routing.py",
    "backend/optimization/sampling.py",
    "backend/optimization/exposure.py",
    "backend/optimization/scenarios.py",
    "ml/inference/predictor.py",
    "ml/models/hist_gradient_boosting.joblib",
    "ml/models/visibility_classifier.joblib",
    "tests/test_api.py",
    "tests/test_predictor.py",
    "requirements.txt",
    ".gitignore",
    ".env.example"
]

missing = []

for filename in required:

    exists = Path(filename).is_file()

    print(
        f"{'OK' if exists else 'MISSING':8} "
        f"{filename}"
    )

    if not exists:
        missing.append(filename)


print("\n5. EVALUATION METRICS")

metrics_path = Path(
    "reports/metrics/final_test_metrics.json"
)

metrics = {}

if metrics_path.exists():

    metrics = json.loads(
        metrics_path.read_text()
    )

    print(json.dumps(metrics, indent=2))

else:

    print("Evaluation metrics file missing")


print("\n6. GIT STATUS")

subprocess.run(
    ["git", "status", "--short"],
    check=False
)


print("\n7. AUDIT SUMMARY")

report = {
    "generated_at": datetime.now(
        timezone.utc
    ).isoformat(),

    "source_inventory": inventory,

    "total_python_files": sum(
        item["python_files"]
        for item in inventory.values()
    ),

    "total_source_lines": sum(
        item["source_lines"]
        for item in inventory.values()
    ),

    "endpoint_count": len(endpoints),

    "endpoints": endpoints,

    "models": models,

    "required_files": len(required),

    "missing_files": missing,

    "forecast_validated": False,

    "road_level_validated": False,

    "production_ready": False
}

print(json.dumps(report, indent=2))

output = Path(
    "reports/metrics/backend_audit.json"
)

output.parent.mkdir(
    parents=True,
    exist_ok=True
)

output.write_text(
    json.dumps(report, indent=2)
)

print("\nSaved:", output)

if missing:
    raise SystemExit("Required files missing")

print("BACKEND INVENTORY AUDIT COMPLETED")
