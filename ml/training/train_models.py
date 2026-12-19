from pathlib import Path
import time

import joblib
import numpy as np
import pandas as pd

from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import (
    RandomForestRegressor,
    HistGradientBoostingRegressor
)
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score,
    precision_score,
    recall_score,
    f1_score
)

MODELS = Path("ml/models")
REPORTS = Path("reports/metrics")

MODELS.mkdir(parents=True, exist_ok=True)
REPORTS.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(
    "data/processed/weather_clean.csv",
    dtype={"station": str}
)

FEATURES = [
    "latitude",
    "longitude",
    "temperature_c",
    "dew_point_c",
    "wind_speed_ms",
    "relative_humidity",
    "dew_point_depression",
    "hour_sin",
    "hour_cos",
    "month_sin",
    "month_cos"
]

TARGET = "visibility_m"

train = df[df["year"].between(2021, 2023)]
validation = df[df["year"] == 2024]

X_train = train[FEATURES]
y_train = train[TARGET]

X_val = validation[FEATURES]
y_val = validation[TARGET]

print("TRAINING CONFIGURATION")
print("=" * 60)
print("Training samples:", len(X_train))
print("Validation samples:", len(X_val))
print("Features:", len(FEATURES))
print("Target:", TARGET)

models = {
    "dummy": DummyRegressor(
        strategy="median"
    ),

    "linear_regression": LinearRegression(),

    "random_forest": RandomForestRegressor(
        n_estimators=80,
        max_depth=16,
        min_samples_leaf=10,
        n_jobs=2,
        random_state=42
    ),

    "hist_gradient_boosting":
        HistGradientBoostingRegressor(
            max_iter=200,
            learning_rate=0.08,
            max_leaf_nodes=31,
            early_stopping=False,
            random_state=42
        )
}

results = []

for name, model in models.items():

    print(f"\nTRAINING: {name}")
    print("-" * 50)

    start = time.perf_counter()

    model.fit(X_train, y_train)

    duration = time.perf_counter() - start

    predictions = np.maximum(
        model.predict(X_val), 0
    )

    low_mask = y_val < 1000

    actual_low = y_val < 1000
    predicted_low = predictions < 1000

    result = {
        "model": name,

        "mae": mean_absolute_error(
            y_val, predictions
        ),

        "rmse": np.sqrt(
            mean_squared_error(
                y_val, predictions
            )
        ),

        "r2": r2_score(
            y_val, predictions
        ),

        "low_visibility_mae":
            mean_absolute_error(
                y_val[low_mask],
                predictions[low_mask]
            ),

        "low_visibility_precision":
            precision_score(
                actual_low,
                predicted_low,
                zero_division=0
            ),

        "low_visibility_recall":
            recall_score(
                actual_low,
                predicted_low,
                zero_division=0
            ),

        "low_visibility_f1":
            f1_score(
                actual_low,
                predicted_low,
                zero_division=0
            ),

        "training_seconds": duration
    }

    results.append(result)

    joblib.dump(
        {
            "model": model,
            "features": FEATURES,
            "target": TARGET,
            "training_years": [2021, 2022, 2023],
            "validation_year": 2024
        },
        MODELS / f"{name}.joblib",
        compress=3
    )

    pd.DataFrame(results).to_csv(
        REPORTS / "validation_metrics.csv",
        index=False
    )

    for key, value in result.items():
        if key != "model":
            print(f"{key}: {value:.4f}")

    print(f"Saved: {name}.joblib")

summary = pd.DataFrame(results)

print("\nMODEL COMPARISON")
print("=" * 60)

print(
    summary.sort_values("mae")
    .round(4)
    .to_string(index=False)
)

print("\nAll candidate models trained.")
print("2025 test data not used.")
print("Final model selection is pending.")
