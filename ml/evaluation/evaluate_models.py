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
    roc_auc_score,
    average_precision_score,
    brier_score_loss,
    confusion_matrix
)

from sklearn.calibration import calibration_curve

MODELS = Path("ml/models")
REPORTS = Path("reports/metrics")

REPORTS.mkdir(parents=True, exist_ok=True)

THRESHOLD = 0.10

STATIONS = {
    "42181099999": "Delhi",
    "42071099999": "Amritsar",
    "42105099999": "Chandigarh",
    "42369099999": "Lucknow",
    "42479099999": "Varanasi"
}

reg = joblib.load(
    MODELS / "hist_gradient_boosting.joblib"
)

clf = joblib.load(
    MODELS / "visibility_classifier.joblib"
)

df = pd.read_csv(
    "data/processed/weather_clean.csv",
    dtype={"station": str}
)

test = df[df["year"] == 2025].copy()

assert reg["features"] == clf["features"]
assert len(test) == 42036

FEATURES = reg["features"]

X = test[FEATURES]

test["predicted_visibility_m"] = np.maximum(
    reg["model"].predict(X), 0
)

test["low_visibility_score"] = (
    clf["model"].predict_proba(X)[:, 1]
)

test["actual_low"] = (
    test["visibility_m"] < 1000
).astype(int)

test["predicted_low"] = (
    test["low_visibility_score"] >= THRESHOLD
).astype(int)

test["city"] = test["station"].map(STATIONS)


def evaluate(data):

    y = data["visibility_m"]
    pred = data["predicted_visibility_m"]

    actual = data["actual_low"]
    predicted = data["predicted_low"]
    score = data["low_visibility_score"]

    low = actual == 1

    tn, fp, fn, tp = confusion_matrix(
        actual, predicted, labels=[0, 1]
    ).ravel()

    result = {
        "samples": int(len(data)),
        "positive_cases": int(actual.sum()),

        "mae": float(
            mean_absolute_error(y, pred)
        ),

        "rmse": float(
            np.sqrt(mean_squared_error(y, pred))
        ),

        "r2": float(r2_score(y, pred)),

        "low_visibility_mae": (
            float(mean_absolute_error(
                y[low], pred[low]
            )) if low.any() else None
        ),

        "precision": float(precision_score(
            actual, predicted, zero_division=0
        )),

        "recall": float(recall_score(
            actual, predicted, zero_division=0
        )),

        "f1": float(f1_score(
            actual, predicted, zero_division=0
        )),

        "roc_auc": (
            float(roc_auc_score(actual, score))
            if actual.nunique() == 2 else None
        ),

        "average_precision": (
            float(average_precision_score(
                actual, score
            )) if actual.sum() > 0 else None
        ),

        "brier_score": float(
            brier_score_loss(actual, score)
        ),

        "true_positives": int(tp),
        "true_negatives": int(tn),
        "false_positives": int(fp),
        "false_negatives": int(fn)
    }

    return result


overall = evaluate(test)

print("INDEPENDENT TEST RESULTS — 2025")
print("=" * 60)

print("Threshold:", THRESHOLD)
print("First observation:", test["timestamp"].min())
print("Last observation:", test["timestamp"].max())

for key, value in overall.items():

    if isinstance(value, float):
        print(f"{key}: {value:.4f}")
    else:
        print(f"{key}: {value}")


# Station-level evaluation
city_results = []

for city, group in test.groupby("city"):

    city_results.append({
        "city": city,
        **evaluate(group)
    })

city_summary = pd.DataFrame(city_results)

city_summary.to_csv(
    REPORTS / "test_metrics_by_city.csv",
    index=False
)

print("\nPER-CITY PERFORMANCE")

print(
    city_summary[
        [
            "city",
            "samples",
            "positive_cases",
            "mae",
            "r2",
            "precision",
            "recall",
            "f1"
        ]
    ].round(4).to_string(index=False)
)


# Winter subset: January and February 2025
winter = test[test["month"].isin([1, 2])]

winter_metrics = evaluate(winter)

print("\nJANUARY–FEBRUARY PERFORMANCE")

for key, value in winter_metrics.items():

    if isinstance(value, float):
        print(f"{key}: {value:.4f}")
    else:
        print(f"{key}: {value}")


# Calibration assessment
observed, predicted = calibration_curve(
    test["actual_low"],
    test["low_visibility_score"],
    n_bins=10,
    strategy="quantile"
)

calibration = pd.DataFrame({
    "mean_predicted_score": predicted,
    "observed_positive_fraction": observed
})

calibration.to_csv(
    REPORTS / "test_calibration.csv",
    index=False
)

print("\nCALIBRATION ASSESSMENT")
print(calibration.round(4).to_string(index=False))


# Save evaluation report
report = {
    "test_year": 2025,
    "threshold": THRESHOLD,
    "overall": overall,
    "winter_subset": winter_metrics
}

with open(
    REPORTS / "final_test_metrics.json", "w"
) as file:
    json.dump(report, file, indent=4)


# Save independent predictions
test[
    [
        "station",
        "city",
        "timestamp",
        "visibility_m",
        "predicted_visibility_m",
        "low_visibility_score",
        "actual_low",
        "predicted_low"
    ]
].to_csv(
    REPORTS / "test_predictions.csv",
    index=False
)

print("\nINDEPENDENT EVALUATION COMPLETED")
print("Reports saved in reports/metrics/")
