import csv
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "reports/metrics/test_metrics_by_city.csv"

OUTPUT = (
    ROOT / "frontend/src/data/winterResearch.generated.ts"
)

records = []

with SOURCE.open(encoding="utf-8", newline="") as file:

    for row in csv.DictReader(file):

        record = {
            "city": row["city"],
            "samples": int(row["samples"]),
            "positiveCases": int(row["positive_cases"]),
            "mae": float(row["mae"]),
            "rmse": float(row["rmse"]),
            "precision": float(row["precision"]),
            "recall": float(row["recall"]),
            "f1": float(row["f1"]),
        }

        assert record["samples"] > 0

        assert (
            0 <= record["positiveCases"]
            <= record["samples"]
        )

        for field in ["precision", "recall", "f1"]:
            assert 0 <= record[field] <= 1

        for field in ["mae", "rmse"]:
            assert math.isfinite(record[field])
            assert record[field] >= 0

        records.append(record)

assert records

assert len({r["city"] for r in records}) == len(records)

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

OUTPUT.write_text(
    "// Generated from FrostRoute historical evaluation reports.\n"
    "// Do not manually edit.\n\n"
    "export const WINTER_BASELINE = "
    + json.dumps(records, indent=2, allow_nan=False)
    + " as const;\n",
    encoding="utf-8",
)

print("Evaluated cities:", len(records))
print("Test samples:", sum(r["samples"] for r in records))
print("Positive cases:", sum(r["positiveCases"] for r in records))
print("PASS: Research baseline generated")
