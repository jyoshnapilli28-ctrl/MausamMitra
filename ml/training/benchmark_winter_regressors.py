from pathlib import Path
import json
import time

import joblib
import numpy as np
import pandas as pd

from sklearn.base import clone

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score,
    precision_score,
    recall_score,
    f1_score,
)

BASELINE = Path("ml/models")

MODELS = Path("data/winter_expansion/models")

REPORTS = Path("reports/winter_expansion")

NAMES = [
    "dummy",
    "linear_regression",
    "random_forest",
    "hist_gradient_boosting",
]

df = pd.read_csv(
    "data/winter_expansion/processed/weather_combined.csv",
    dtype={"station": str},
)

train = df[df["year"].between(2021, 2023)]

val = df[df["year"] == 2024]

assert len(train) == 374799
assert len(val) == 121987
assert train["station"].nunique() == 15

y_train = train["visibility_m"]
y_val = val["visibility_m"]

results = []

previous = json.loads(
    (REPORTS / "validation_metrics.json").read_text()
)

for name in NAMES:

    print(f"\n===== BENCHMARK: {name} =====")

    original = joblib.load(
        BASELINE / f"{name}.joblib"
    )

    features = original["features"]

    assert len(features) == 11

    X_train = train[features]
    X_val = val[features]

    if name == "hist_gradient_boosting":

        artifact = joblib.load(
            MODELS / f"{name}.joblib"
        )

        assert artifact["features"] == features
        assert artifact["training_samples"] == len(train)

        model = artifact["model"]

        duration = previous["regression"]["training_seconds"]

        print("Reusing trained expanded model")

    else:

        model = clone(original["model"])

        start = time.perf_counter()

        model.fit(X_train, y_train)

        duration = time.perf_counter() - start

        joblib.dump(
            {
                "model": model,
                "features": features,
                "target": "visibility_m",
                "training_years": [2021, 2022, 2023],
                "validation_year": 2024,
                "training_stations": sorted(
                    train["station"].unique()
                ),
                "training_samples": len(train),
                "experiment": "winter_expansion_15_cities",
            },
            MODELS / f"{name}.joblib",
            compress=3,
        )

        print("Model trained and saved")

    predictions = np.maximum(
        model.predict(X_val), 0
    )

    actual_low = y_val < 1000

    predicted_low = predictions < 1000

    result = {
        "model": name,

        "validation_samples": len(val),

        "mae": float(
            mean_absolute_error(y_val, predictions)
        ),

        "rmse": float(np.sqrt(
            mean_squared_error(y_val, predictions)
        )),

        "r2": float(
            r2_score(y_val, predictions)
        ),

        "low_visibility_mae": float(
            mean_absolute_error(
                y_val[actual_low],
                predictions[actual_low],
            )
        ),

        "low_visibility_precision": float(
            precision_score(
                actual_low,
                predicted_low,
                zero_division=0,
            )
        ),

        "low_visibility_recall": float(
            recall_score(
                actual_low,
                predicted_low,
                zero_division=0,
            )
        ),

        "low_visibility_f1": float(
            f1_score(
                actual_low,
                predicted_low,
                zero_division=0,
            )
        ),

        "training_seconds": round(duration, 2),
    }

    results.append(result)

    pd.DataFrame(results).to_csv(
        REPORTS / "regression_validation_benchmark.csv",
        index=False,
    )

    print(json.dumps(result, indent=2))

summary = pd.DataFrame(results).sort_values("mae")

print("\n===== REGRESSION MODEL COMPARISON =====")

print(summary.round(4).to_string(index=False))

selection = {
    "selection_metric": "validation_mae",
    "validation_year": 2024,
    "selected_model": summary.iloc[0]["model"],
    "validation_mae": float(summary.iloc[0]["mae"]),
}

(REPORTS / "regression_model_selection.json").write_text(
    json.dumps(selection, indent=2) + "\n"
)

print("\nSelected regression model:", selection["selected_model"])

print("PASS: All four regression models benchmarked")
print("PASS: Original models preserved")
