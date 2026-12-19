from pathlib import Path
import time

import joblib
import pandas as pd
import numpy as np

from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    confusion_matrix,
    brier_score_loss
)

MODELS = Path("ml/models")
REPORTS = Path("reports/metrics")

df = pd.read_csv(
    "data/processed/weather_clean.csv"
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

train = df[df["year"].between(2021, 2023)]
val = df[df["year"] == 2024]

X_train = train[FEATURES]
X_val = val[FEATURES]

y_train = (
    train["visibility_m"] < 1000
).astype(int)

y_val = (
    val["visibility_m"] < 1000
).astype(int)

print("CLASSIFICATION CONFIGURATION")
print("=" * 50)

print("Training samples:", len(X_train))
print("Validation samples:", len(X_val))
print("Training positive cases:", y_train.sum())
print("Validation positive cases:", y_val.sum())

model = HistGradientBoostingClassifier(
    max_iter=250,
    learning_rate=0.06,
    max_leaf_nodes=31,
    early_stopping=False,
    random_state=42
)

start = time.perf_counter()

model.fit(X_train, y_train)

print(
    "\nTraining seconds:",
    round(time.perf_counter() - start, 4)
)

probabilities = model.predict_proba(X_val)[:, 1]

print(
    "ROC-AUC:",
    roc_auc_score(y_val, probabilities)
)

print(
    "PR-AUC (average precision):",
    average_precision_score(y_val, probabilities)
)

print(
    "Brier score:",
    brier_score_loss(y_val, probabilities)
)

results = []

for threshold in np.arange(0.10, 0.91, 0.05):

    predictions = (
        probabilities >= threshold
    ).astype(int)

    tn, fp, fn, tp = confusion_matrix(
        y_val,
        predictions,
        labels=[0, 1]
    ).ravel()

    results.append({
        "threshold": round(threshold, 2),

        "precision": precision_score(
            y_val, predictions,
            zero_division=0
        ),

        "recall": recall_score(
            y_val, predictions,
            zero_division=0
        ),

        "f1": f1_score(
            y_val, predictions,
            zero_division=0
        ),

        "false_negatives": int(fn),
        "false_positives": int(fp),
        "true_positives": int(tp),
        "true_negatives": int(tn)
    })

summary = pd.DataFrame(results)

summary.to_csv(
    REPORTS / "classifier_threshold_metrics.csv",
    index=False
)

print("\nTHRESHOLD COMPARISON")
print("=" * 60)

print(summary.round(4).to_string(index=False))

joblib.dump(
    {
        "model": model,
        "features": FEATURES,
        "target": "visibility_below_1000m",
        "training_years": [2021, 2022, 2023],
        "validation_year": 2024,
        "threshold": None
    },
    MODELS / "visibility_classifier.joblib",
    compress=3
)

print("\nClassifier saved.")
print("Threshold selection pending.")
print("2025 test data remains unused.")
