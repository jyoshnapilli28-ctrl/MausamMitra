from pathlib import Path
import json
import math
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]

REPORTS = ROOT / "reports/winter_expansion"

OUTPUT = (
    ROOT / "frontend/src/data/winterExpansion.generated.ts"
)

dataset = json.loads(
    (REPORTS / "combined_dataset_manifest.json").read_text()
)

research_manifest = json.loads(
    (REPORTS / "research_manifest.json").read_text()
)

comparisons = json.loads(
    (REPORTS / "comparison_test_metrics.json").read_text()
)

city_df = pd.read_csv(
    REPORTS / "comparison_city_metrics.csv"
)


def metrics(row):

    result = {
        "samples": int(row["samples"]),
        "positiveCases": int(row["positive_cases"]),
        "mae": float(row["mae"]),
        "rmse": float(row["rmse"]),
        "r2": float(row["r2"]),
        "precision": float(row["precision"]),
        "recall": float(row["recall"]),
        "f1": float(row["f1"]),
        "brierScore": float(row["brier_score"]),
    }

    for name in ["roc_auc", "average_precision"]:
        value = row[name]

        result[
            "rocAuc" if name == "roc_auc"
            else "averagePrecision"
        ] = None if pd.isna(value) else float(value)

    assert result["samples"] > 0

    assert (
        0 <= result["positiveCases"]
        <= result["samples"]
    )

    for field in [
        "precision", "recall", "f1",
        "brierScore", "rocAuc", "averagePrecision",
    ]:
        value = result[field]

        if value is not None:
            assert math.isfinite(value)
            assert 0 <= value <= 1

    for field in ["mae", "rmse", "r2"]:
        assert math.isfinite(result[field])

    assert result["mae"] >= 0
    assert result["rmse"] >= 0

    return result


comparison_rows = [
    {
        "model": row["model"],
        "scope": row["scope"],
        "season": row["season"],
        **metrics(row),
    }
    for row in comparisons
]

assert len(comparison_rows) == 12

assert len({
    (r["model"], r["scope"], r["season"])
    for r in comparison_rows
}) == 12

cities = []

for city, group in city_df.groupby("city"):

    assert len(group) == 2

    baseline = group[
        group["model"] == "baseline_5"
    ].iloc[0]

    expanded = group[
        group["model"] == "expanded_15"
    ].iloc[0]

    assert baseline["samples"] == expanded["samples"]

    assert (
        baseline["positive_cases"]
        == expanded["positive_cases"]
    )

    cities.append({
        "city": city,
        "cohort": expanded["cohort"],
        "baseline": metrics(baseline),
        "expanded": metrics(expanded),
    })

assert len(cities) == 15

all_city_test = next(
    row for row in comparison_rows
    if row["model"] == "expanded_15"
    and row["scope"] == "all_15"
    and row["season"] == "all_2025"
)

assert sum(c["expanded"]["samples"] for c in cities) == all_city_test["samples"]
assert sum(c["expanded"]["positiveCases"] for c in cities) == all_city_test["positiveCases"]

assert sum(
    c["cohort"] == "original" for c in cities
) == sum(city["cohort"] == "original_5" for city in research_manifest["cities"])

snapshot = {
    "dataset": {
        "baselineRows": dataset["baseline_rows"],
        "additionalRows": dataset["candidate_rows"],
        "combinedRows": dataset["combined_rows"],
        "stations": dataset["stations"],
        "rawRows": research_manifest["dataset"]["raw_observations"],
        "lowVisibilityRows": dataset["visibility_below_1000m"],
        "trainingRows": research_manifest["dataset"]["training_observations"],
        "validationRows": research_manifest["dataset"]["validation_observations"],
        "testRows": research_manifest["dataset"]["independent_test_observations"],
        "winterTestRows": research_manifest["dataset"]["winter_2025_test_observations"],
        "byYear": research_manifest["dataset"]["by_year"],
        "firstObservation": research_manifest["dataset"]["first_observation"],
        "lastObservation": research_manifest["dataset"]["last_observation"],
        "missingValuesAfterPreprocessing": research_manifest["dataset"][
            "missing_values_after_preprocessing"
        ],
        "duplicateStationTimestampsAfterPreprocessing": research_manifest["dataset"][
            "duplicate_station_timestamps_after_preprocessing"
        ],
    },
    "comparisons": comparison_rows,
    "cities": cities,
    "stations": research_manifest["cities"],
    "quality": research_manifest["quality"],
    "inferenceCoverage": {
        "minLat": research_manifest["inference_coverage"]["min_latitude"],
        "maxLat": research_manifest["inference_coverage"]["max_latitude"],
        "minLon": research_manifest["inference_coverage"]["min_longitude"],
        "maxLon": research_manifest["inference_coverage"]["max_longitude"],
        "validatedForForecasts": research_manifest["inference_coverage"][
            "validated_for_forecasts"
        ],
        "validatedForRoadConditions": research_manifest["inference_coverage"][
            "validated_for_road_conditions"
        ],
        "description": research_manifest["inference_coverage"]["description"],
    },
    "features": research_manifest["features"],
    "model": {
        "experimentId": research_manifest["experiment_id"],
        "selectedRegressor": research_manifest["models"]["selected_regressor"],
        "classificationThreshold": research_manifest["models"][
            "classification_threshold"
        ],
        "validationSamples": research_manifest["dataset"]["validation_observations"],
        "classifierValidationMetrics": research_manifest["models"][
            "classifier_validation_metrics"
        ],
        "classifierTestMetrics": research_manifest["models"][
            "classifier_test_metrics"
        ],
    },
    "threshold": 0.10,
    "trainingYears": [2021, 2022, 2023],
    "validationYear": 2024,
    "testYear": 2025,
}

OUTPUT.write_text(
    "// Generated from verified FrostRoute expansion reports.\n"
    "// Do not manually edit.\n\n"
    "export const WINTER_EXPANSION = "
    + json.dumps(snapshot, indent=2, allow_nan=False)
    + " as const;\n",
    encoding="utf-8",
)

print("Evaluated cities:", len(cities))
print("Comparative results:", len(comparison_rows))
print("Combined observations:", dataset["combined_rows"])
print("2025 test observations:", research_manifest["dataset"]["independent_test_observations"])
print("PASS: Research snapshot generated")
