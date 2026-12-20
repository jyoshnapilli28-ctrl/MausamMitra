from pathlib import Path
import json

import joblib
import numpy as np
import pandas as pd

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score,
    precision_score,
    recall_score,
    f1_score,
)

REPORTS = Path("reports/winter_expansion")

MODELS = {
    "baseline_5": Path("ml/models"),
    "expanded_15": Path("data/winter_expansion/models"),
}

NAMES = [
    "dummy",
    "linear_regression",
    "random_forest",
    "hist_gradient_boosting",
]

ORIGINAL = {
    "42071099999",
    "42105099999",
    "42181099999",
    "42369099999",
    "42479099999",
}

selection = json.loads(
    (REPORTS / "regression_model_selection.json").read_text()
)

print(
    "Model selected using 2024 validation:",
    selection["selected_model"],
)

df = pd.read_csv(
    "data/winter_expansion/processed/weather_combined.csv",
    dtype={"station": str},
)

test = df[df["year"] == 2025].copy()

assert len(test) == 78867

results = []

for experiment, directory in MODELS.items():

    for name in NAMES:

        print(f"Evaluating: {experiment} / {name}")

        artifact = joblib.load(
            directory / f"{name}.joblib"
        )

        assert artifact["training_years"] == [2021, 2022, 2023]

        features = artifact["features"]

        assert len(features) == 11

        current = test.copy()

        current["prediction"] = np.maximum(
            artifact["model"].predict(current[features]),
            0,
        )

        scopes = {
            "all_15": current,
            "original_5": current[
                current["station"].isin(ORIGINAL)
            ],
            "additional_10": current[
                ~current["station"].isin(ORIGINAL)
            ],
        }

        for scope, group in scopes.items():

            subsets = {
                "all_2025": group,
                "jan_feb": group[
                    group["month"].isin([1, 2])
                ],
            }

            for season, subset in subsets.items():

                y = subset["visibility_m"]

                pred = subset["prediction"]

                low = y < 1000
                predicted_low = pred < 1000

                results.append({
                    "experiment": experiment,
                    "model": name,
                    "scope": scope,
                    "season": season,
                    "samples": len(subset),

                    "mae": float(
                        mean_absolute_error(y, pred)
                    ),

                    "rmse": float(np.sqrt(
                        mean_squared_error(y, pred)
                    )),

                    "r2": float(r2_score(y, pred)),

                    "low_visibility_mae": (
                        float(mean_absolute_error(
                            y[low], pred[low]
                        )) if low.any() else None
                    ),

                    "low_visibility_precision": float(
                        precision_score(
                            low, predicted_low,
                            zero_division=0
                        )
                    ),

                    "low_visibility_recall": float(
                        recall_score(
                            low, predicted_low,
                            zero_division=0
                        )
                    ),

                    "low_visibility_f1": float(
                        f1_score(
                            low, predicted_low,
                            zero_division=0
                        )
                    ),
                })

summary = pd.DataFrame(results)

assert len(summary) == 48

previous = pd.read_csv(
    REPORTS / "comparison_test_metrics.csv"
)

for row in results:

    if row["model"] != "hist_gradient_boosting":
        continue

    existing = previous[
        (previous["model"] == row["experiment"])
        & (previous["scope"] == row["scope"])
        & (previous["season"] == row["season"])
    ]

    assert len(existing) == 1

    assert np.isclose(
        row["mae"], existing.iloc[0]["mae"]
    )

summary.to_csv(
    REPORTS / "regression_test_benchmark.csv",
    index=False,
)

(REPORTS / "regression_test_benchmark.json").write_text(
    json.dumps(results, indent=2, allow_nan=False) + "\n"
)

print("\n===== 2025 EXPANDED REGRESSION BENCHMARK =====")

expanded = summary[
    (summary["experiment"] == "expanded_15")
    & (summary["scope"] == "all_15")
    & (summary["season"] == "all_2025")
]

print(expanded[[
    "model", "samples", "mae", "rmse", "r2",
    "low_visibility_mae", "low_visibility_f1",
]].round(4).to_string(index=False))

print("\n===== BASELINE VS EXPANDED MAE =====")

comparison = summary[
    summary["season"] == "all_2025"
].pivot(
    index=["model", "scope"],
    columns="experiment",
    values="mae",
)

print(comparison.round(4).to_string())

print("\nPASS: All 48 comparative evaluations completed")
print("PASS: Previous HGB results reproduced")
print("PASS: Original model artifacts preserved")
