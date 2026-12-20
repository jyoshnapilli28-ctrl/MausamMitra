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
    roc_auc_score,
    average_precision_score,
    brier_score_loss,
)

BASELINE_MODELS = Path("ml/models")

OUTPUT = Path("data/winter_expansion/models")

REPORTS = Path("reports/winter_expansion")

DATASET = Path(
    "data/winter_expansion/processed/weather_combined.csv"
)

OUTPUT.mkdir(parents=True, exist_ok=True)

REPORTS.mkdir(parents=True, exist_ok=True)

THRESHOLD = 0.10

baseline_reg = joblib.load(
    BASELINE_MODELS / "hist_gradient_boosting.joblib"
)

baseline_clf = joblib.load(
    BASELINE_MODELS / "visibility_classifier.joblib"
)

FEATURES = baseline_reg["features"]

assert FEATURES == baseline_clf["features"]
assert len(FEATURES) == 11

# Clone model configurations without fitted parameters.
reg = clone(baseline_reg["model"])
clf = clone(baseline_clf["model"])

df = pd.read_csv(
    DATASET,
    dtype={"station": str},
)

assert df["station"].nunique() == 15

train = df[df["year"].between(2021, 2023)].copy()

val = df[df["year"] == 2024].copy()

assert not train.empty
assert not val.empty

assert train["station"].nunique() == 15
assert val["station"].nunique() == 15

X_train = train[FEATURES]
X_val = val[FEATURES]

y_train = train["visibility_m"]
y_val = val["visibility_m"]

y_train_low = (y_train < 1000).astype(int)
y_val_low = (y_val < 1000).astype(int)

assert y_train_low.nunique() == 2
assert y_val_low.nunique() == 2

print("===== EXPANDED RESEARCH CONFIGURATION =====")
print("Training rows:", len(train))
print("Validation rows:", len(val))
print("Training stations:", train["station"].nunique())
print("Training positive cases:", int(y_train_low.sum()))
print("Validation positive cases:", int(y_val_low.sum()))
print("Features:", len(FEATURES))
print("2025 data excluded from model fitting")

print("\n===== TRAINING REGRESSION MODEL =====")

start = time.perf_counter()

reg.fit(X_train, y_train)

reg_seconds = time.perf_counter() - start

print("Regression training seconds:", round(reg_seconds, 2))

predictions = np.maximum(reg.predict(X_val), 0)

reg_metrics = {
    "mae": float(mean_absolute_error(y_val, predictions)),
    "rmse": float(np.sqrt(
        mean_squared_error(y_val, predictions)
    )),
    "r2": float(r2_score(y_val, predictions)),
    "training_seconds": round(reg_seconds, 2),
}

print(json.dumps(reg_metrics, indent=2))

print("\n===== TRAINING CLASSIFICATION MODEL =====")

start = time.perf_counter()

clf.fit(X_train, y_train_low)

clf_seconds = time.perf_counter() - start

scores = clf.predict_proba(X_val)[:, 1]

predicted_low = (scores >= THRESHOLD).astype(int)

clf_metrics = {
    "threshold": THRESHOLD,
    "precision": float(precision_score(
        y_val_low, predicted_low, zero_division=0
    )),
    "recall": float(recall_score(
        y_val_low, predicted_low, zero_division=0
    )),
    "f1": float(f1_score(
        y_val_low, predicted_low, zero_division=0
    )),
    "roc_auc": float(roc_auc_score(
        y_val_low, scores
    )),
    "average_precision": float(average_precision_score(
        y_val_low, scores
    )),
    "brier_score": float(brier_score_loss(
        y_val_low, scores
    )),
    "training_seconds": round(clf_seconds, 2),
}

print(json.dumps(clf_metrics, indent=2))

common = {
    "features": FEATURES,
    "training_years": [2021, 2022, 2023],
    "validation_year": 2024,
    "training_stations": sorted(train["station"].unique()),
    "training_samples": len(train),
    "experiment": "winter_expansion_15_cities",
}

joblib.dump(
    {
        **common,
        "model": reg,
        "target": "visibility_m",
    },
    OUTPUT / "hist_gradient_boosting.joblib",
    compress=3,
)

joblib.dump(
    {
        **common,
        "model": clf,
        "target": "visibility_below_1000m",
        "threshold": THRESHOLD,
    },
    OUTPUT / "visibility_classifier.joblib",
    compress=3,
)

report = {
    "training_samples": len(train),
    "validation_samples": len(val),
    "training_stations": train["station"].nunique(),
    "validation_year": 2024,
    "regression": reg_metrics,
    "classification": clf_metrics,
}

(REPORTS / "validation_metrics.json").write_text(
    json.dumps(report, indent=2) + "\n"
)

print("\nPASS: Both expanded models trained")
print("PASS: Original model artifacts unchanged")
print("PASS: 2025 test metrics not evaluated")
print("Models saved:", OUTPUT)
