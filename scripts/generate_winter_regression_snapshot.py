from pathlib import Path
import json
import math
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]

REPORTS = ROOT / "reports/winter_expansion"

OUTPUT = (
    ROOT / "frontend/src/data/winterRegressors.generated.ts"
)

validation = pd.read_csv(
    REPORTS / "regression_validation_benchmark.csv"
).to_dict(orient="records")

test = json.loads(
    (REPORTS / "regression_test_benchmark.json").read_text()
)

selection = json.loads(
    (REPORTS / "regression_model_selection.json").read_text()
)

research_manifest = json.loads(
    (REPORTS / "research_manifest.json").read_text()
)

calibration = pd.read_csv(
    REPORTS / "expanded_test_calibration.csv"
).to_dict(orient="records")

names = {
    "dummy",
    "linear_regression",
    "random_forest",
    "hist_gradient_boosting",
}

assert len(validation) == 4
assert {row["model"] for row in validation} == names

assert len(test) == 48

assert len({
    (
        row["experiment"],
        row["model"],
        row["scope"],
        row["season"],
    )
    for row in test
}) == 48

winner = min(validation, key=lambda row: row["mae"])

assert winner["model"] == selection["selected_model"]

for row in validation + test:

    for field in ["mae", "rmse", "r2"]:
        assert math.isfinite(row[field])

    assert row["mae"] >= 0
    assert row["rmse"] >= 0

    for field in [
        "low_visibility_precision",
        "low_visibility_recall",
        "low_visibility_f1",
    ]:
        assert 0 <= row[field] <= 1

snapshot = {
    "validation": validation,
    "test": test,
    "selection": selection,
    "classifier": {
        "threshold": research_manifest["models"]["classification_threshold"],
        "validation": research_manifest["models"]["classifier_validation_metrics"],
        "test": research_manifest["models"]["classifier_test_metrics"],
        "calibration": calibration,
    },
}

OUTPUT.write_text(
    "// Generated from FrostRoute regression benchmark reports.\n"
    "// Do not manually edit.\n\n"
    "export const WINTER_REGRESSORS = "
    + json.dumps(snapshot, indent=2, allow_nan=False)
    + " as const;\n",
    encoding="utf-8",
)

print("Validation models:", len(validation))
print("Test comparisons:", len(test))
print("Selected model:", winner["model"])
print("Dedicated classifier test slices:", len(snapshot["classifier"]["test"]))
print("PASS: Regression benchmark snapshot generated")
