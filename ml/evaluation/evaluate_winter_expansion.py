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
    confusion_matrix,
)

from sklearn.calibration import calibration_curve

REPORTS = Path("reports/winter_expansion")

THRESHOLD = 0.10

ORIGINAL = {
    "42181099999": "Delhi",
    "42071099999": "Amritsar",
    "42105099999": "Chandigarh",
    "42369099999": "Lucknow",
    "42479099999": "Varanasi",
}

manifest = pd.read_csv(
    REPORTS / "download_manifest.csv",
    dtype={"station": str},
)

ADDITIONAL = dict(
    zip(manifest["station"], manifest["city"])
)

assert len(ORIGINAL) == 5
assert len(ADDITIONAL) == 10

assert set(ORIGINAL).isdisjoint(ADDITIONAL)

STATIONS = {**ORIGINAL, **ADDITIONAL}

df = pd.read_csv(
    "data/winter_expansion/processed/weather_combined.csv",
    dtype={"station": str},
)

test = df[df["year"] == 2025].copy()

test["city"] = test["station"].map(STATIONS)

assert test["city"].notna().all()

assert len(test) == 78867

assert test["station"].isin(ORIGINAL).sum() == 42036

assert test["station"].isin(ADDITIONAL).sum() == 36831

MODELS = {
    "baseline_5": Path("ml/models"),
    "expanded_15": Path("data/winter_expansion/models"),
}


def evaluate(data):

    y = data["visibility_m"]
    pred = data["predicted_visibility_m"]

    actual = (y < 1000).astype(int)

    score = data["low_visibility_score"]

    predicted = (score >= THRESHOLD).astype(int)

    low = actual.eq(1)

    tn, fp, fn, tp = confusion_matrix(
        actual, predicted, labels=[0, 1]
    ).ravel()

    return {
        "samples": int(len(data)),
        "positive_cases": int(actual.sum()),
        "mae": float(mean_absolute_error(y, pred)),
        "rmse": float(np.sqrt(mean_squared_error(y, pred))),
        "r2": float(r2_score(y, pred)),
        "low_visibility_mae": (
            float(mean_absolute_error(y[low], pred[low]))
            if low.any() else None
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
            float(average_precision_score(actual, score))
            if actual.sum() > 0 else None
        ),
        "brier_score": float(brier_score_loss(actual, score)),
        "true_positives": int(tp),
        "true_negatives": int(tn),
        "false_positives": int(fp),
        "false_negatives": int(fn),
    }


results = []
city_results = []

for model_name, directory in MODELS.items():

    print(f"\n===== EVALUATING {model_name} =====")

    reg = joblib.load(
        directory / "hist_gradient_boosting.joblib"
    )

    clf = joblib.load(
        directory / "visibility_classifier.joblib"
    )

    assert reg["features"] == clf["features"]

    assert reg["training_years"] == [2021, 2022, 2023]
    assert clf["training_years"] == [2021, 2022, 2023]

    current = test.copy()

    X = current[reg["features"]]

    current["predicted_visibility_m"] = np.maximum(
        reg["model"].predict(X), 0
    )

    current["low_visibility_score"] = (
        clf["model"].predict_proba(X)[:, 1]
    )

    scopes = {
        "all_15": current,
        "original_5": current[
            current["station"].isin(ORIGINAL)
        ],
        "additional_10": current[
            current["station"].isin(ADDITIONAL)
        ],
    }

    for scope, group in scopes.items():

        subsets = {
            "all_2025": group,
            "jan_feb": group[group["month"].isin([1, 2])],
        }

        for season, subset in subsets.items():

            result = {
                "model": model_name,
                "scope": scope,
                "season": season,
                **evaluate(subset),
            }

            results.append(result)

            if (
                model_name == "baseline_5"
                and scope == "original_5"
                and season == "all_2025"
            ):

                original_report = json.loads(
                    Path(
                        "reports/metrics/final_test_metrics.json"
                    ).read_text()
                )

                previous = original_report["overall"]

                for key in ["mae", "rmse", "f1", "recall"]:
                    assert np.isclose(
                        result[key], previous[key]
                    ), f"Baseline mismatch: {key}"

                print("PASS: Original benchmark reproduced")

    for city, group in current.groupby("city"):

        city_results.append({
            "model": model_name,
            "city": city,
            "cohort": (
                "original"
                if group["station"].iloc[0] in ORIGINAL
                else "additional"
            ),
            **evaluate(group),
        })

    if model_name == "expanded_15":

        observed, predicted = calibration_curve(
            (current["visibility_m"] < 1000).astype(int),
            current["low_visibility_score"],
            n_bins=10,
            strategy="quantile",
        )

        pd.DataFrame({
            "mean_predicted_score": predicted,
            "observed_positive_fraction": observed,
        }).to_csv(
            REPORTS / "expanded_test_calibration.csv",
            index=False,
        )

comparison = pd.DataFrame(results)

cities = pd.DataFrame(city_results)

comparison.to_csv(
    REPORTS / "comparison_test_metrics.csv",
    index=False,
)

cities.to_csv(
    REPORTS / "comparison_city_metrics.csv",
    index=False,
)

expanded_cities = cities[
    cities["model"] == "expanded_15"
].copy()

expanded_cities.drop(
    columns=["model", "cohort"]
).to_csv(
    REPORTS / "expanded_test_metrics_by_city.csv",
    index=False,
)

(REPORTS / "comparison_test_metrics.json").write_text(
    json.dumps(results, indent=2, allow_nan=False) + "\n"
)

print("\n===== COMPARATIVE 2025 RESULTS =====")

print(comparison[[
    "model", "scope", "season", "samples",
    "mae", "precision", "recall", "f1", "roc_auc"
]].round(4).to_string(index=False))

print("\n===== EXPANDED MODEL CITY PERFORMANCE =====")

print(expanded_cities[[
    "city", "samples", "positive_cases",
    "mae", "precision", "recall", "f1"
]].round(4).to_string(index=False))

print("\nPASS: Comparative evaluation completed")
print("PASS: Original benchmark verified")
print("PASS: Separate research reports generated")
