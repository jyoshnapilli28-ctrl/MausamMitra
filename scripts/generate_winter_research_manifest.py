from __future__ import annotations

import hashlib
import json
from pathlib import Path

import joblib
import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports" / "winter_expansion"
DATASET = ROOT / "data" / "winter_expansion" / "processed" / "weather_combined.csv"
OUTPUT = REPORTS / "research_manifest.json"

STATE_BY_CITY = {
    "Agra": "Uttar Pradesh",
    "Ambala": "Haryana",
    "Amritsar": "Punjab",
    "Chandigarh": "Chandigarh (UT)",
    "Delhi": "Delhi (NCT)",
    "Gaya": "Bihar",
    "Gorakhpur": "Uttar Pradesh",
    "Guwahati": "Assam",
    "Hisar": "Haryana",
    "Kanpur": "Uttar Pradesh",
    "Lucknow": "Uttar Pradesh",
    "Ludhiana": "Punjab",
    "Patiala": "Punjab",
    "Patna": "Bihar",
    "Varanasi": "Uttar Pradesh",
}

BASELINE_MANIFEST = ROOT / "reports" / "metrics" / "download_manifest.csv"
EXPANSION_MANIFEST = REPORTS / "download_manifest.csv"
ISD_HISTORY = ROOT / "data" / "metadata" / "isd-history.csv"
COMBINED_MANIFEST = REPORTS / "combined_dataset_manifest.json"
QUALITY_SPECS = {
    "temperature": ("TMP", 0, 1, 9999),
    "dew_point": ("DEW", 0, 1, 9999),
    "wind_speed": ("WND", 3, 4, 9999),
    "pressure": ("SLP", 0, 1, 99999),
    "visibility": ("VIS", 0, 1, 999999),
}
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
    "month_cos",
]


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def read_download_manifests() -> pd.DataFrame:
    manifests = [
        pd.read_csv(path, dtype={"station": str})
        for path in (BASELINE_MANIFEST, EXPANSION_MANIFEST)
    ]
    result = pd.concat(manifests, ignore_index=True)
    required = {"city", "station", "year", "status", "rows", "first_date", "last_date", "error"}
    if not required.issubset(result.columns):
        raise ValueError(f"Download manifest columns missing: {sorted(required - set(result.columns))}")
    if result.duplicated(["station", "year"]).any():
        raise ValueError("Duplicate station-year entries in download manifests")
    return result


def raw_quality_report(manifests: pd.DataFrame) -> tuple[list[dict], list[dict]]:
    flag_counts: dict[tuple[str, str], int] = {}
    station_years: list[dict] = []

    for row in manifests.itertuples(index=False):
        raw_root = ROOT / ("data/raw" if row.station in {
            "42071099999", "42105099999", "42181099999", "42369099999", "42479099999"
        } else "data/winter_expansion/raw")
        path = raw_root / f"{row.station}_{row.year}.csv"
        if not path.is_file():
            station_years.append({
                "city": row.city,
                "station": row.station,
                "year": int(row.year),
                "status": "missing_file",
                "raw_rows": 0,
                "cleaned_rows": 0,
                "first_observation": None,
                "last_observation": None,
                "missing_columns": ["file"],
                "error": "Raw file not found",
            })
            continue

        header = pd.read_csv(path, nrows=0).columns
        required_columns = {"STATION", "DATE", "TMP", "DEW", "WND", "SLP", "VIS"}
        missing_columns = sorted(required_columns - set(header))
        if missing_columns:
            raise ValueError(f"{path.relative_to(ROOT)} missing columns: {missing_columns}")

        raw = pd.read_csv(
            path,
            dtype=str,
            usecols=["DATE", "TMP", "DEW", "WND", "SLP", "VIS"],
        )
        dates = pd.to_datetime(raw["DATE"], errors="coerce", utc=True)
        station_years.append({
            "city": row.city,
            "station": row.station,
            "year": int(row.year),
            "status": row.status,
            "raw_rows": len(raw),
            "cleaned_rows": 0,
            "first_observation": dates.min().isoformat() if dates.notna().any() else None,
            "last_observation": dates.max().isoformat() if dates.notna().any() else None,
            "missing_columns": missing_columns,
            "invalid_timestamps": int(dates.isna().sum()),
            "duplicate_timestamps": int(dates.duplicated().sum()),
            "error": row.error if pd.notna(row.error) else None,
        })

        for field, (column, value_position, flag_position, sentinel) in QUALITY_SPECS.items():
            parts = raw[column].str.split(",")
            values = pd.to_numeric(parts.str[value_position], errors="coerce")
            flags = parts.str[flag_position].fillna("MISSING")
            sentinel_count = int(values.eq(sentinel).sum())
            valid_count = int((values.notna() & values.ne(sentinel) & flags.eq("1")).sum())

            for flag, count in flags.value_counts().items():
                key = (field, str(flag))
                flag_counts[key] = flag_counts.get(key, 0) + int(count)

            station_years[-1].setdefault("field_availability", {})[field] = {
                "valid_flag_1": valid_count,
                "missing_sentinel": sentinel_count,
                "quality_flags": {
                    str(flag): int(count) for flag, count in flags.value_counts().items()
                },
            }

    aggregated_flags = [
        {"field": field, "quality_flag": flag, "count": count}
        for (field, flag), count in sorted(flag_counts.items())
    ]
    return station_years, aggregated_flags


def main() -> None:
    REPORTS.mkdir(parents=True, exist_ok=True)
    downloads = read_download_manifests()

    if len(downloads) != 75:
        raise ValueError(f"Expected 75 station-year records, found {len(downloads)}")
    if downloads["status"].eq("failed").any():
        failed = downloads.loc[downloads["status"].eq("failed"), ["city", "station", "year", "error"]]
        raise ValueError(f"Failed station-year downloads remain:\n{failed.to_string(index=False)}")

    isd = pd.read_csv(ISD_HISTORY, dtype=str)
    isd["station"] = isd["USAF"] + isd["WBAN"]
    isd = isd.drop_duplicates("station").set_index("station")

    dataset = pd.read_csv(DATASET, dtype={"station": str})
    dataset["timestamp"] = pd.to_datetime(dataset["timestamp"], utc=True, errors="raise")
    source_manifest = json.loads(COMBINED_MANIFEST.read_text(encoding="utf-8"))
    actual_sha = sha256(DATASET)
    if actual_sha != source_manifest["combined_sha256"]:
        raise ValueError("Combined dataset SHA-256 does not match its source manifest")
    if len(dataset) != source_manifest["combined_rows"]:
        raise ValueError("Combined dataset row count does not match its source manifest")
    if dataset["station"].nunique() != 15:
        raise ValueError("Combined dataset must contain all 15 research stations")
    if dataset.duplicated(["station", "timestamp"]).any():
        raise ValueError("Combined dataset contains duplicate station timestamps")
    if dataset.isna().any().any():
        raise ValueError("Combined dataset contains missing values")

    clean_by_station_year = (
        dataset.groupby(["station", "year"], sort=True)
        .agg(cleaned_rows=("station", "size"))
        .reset_index()
    )
    clean_by_station = (
        dataset.groupby("station", sort=True)
        .agg(
            cleaned_rows=("station", "size"),
            low_visibility_observations=("visibility_m", lambda values: int((values < 1000).sum())),
            first_observation=("timestamp", "min"),
            last_observation=("timestamp", "max"),
            median_observation_interval_minutes=(
                "timestamp",
                lambda values: float(values.sort_values().diff().dt.total_seconds().dropna().median() / 60),
            ),
        )
        .reset_index()
    )
    raw_quality, quality_flags = raw_quality_report(downloads)
    raw_by_station = downloads.groupby("station", sort=True)["rows"].sum().to_dict()
    clean_by_station = clean_by_station.set_index("station")
    clean_by_station_year = clean_by_station_year.set_index(["station", "year"])

    cities = []
    for station in sorted(dataset["station"].unique()):
        download_rows = downloads.loc[downloads["station"].eq(station)].sort_values("year")
        city = str(download_rows.iloc[0]["city"])
        if city not in STATE_BY_CITY:
            raise ValueError(f"Missing state mapping for {city}")
        if station not in isd.index:
            raise ValueError(f"Station not found in NOAA ISD history: {station}")
        metadata = isd.loc[station]
        station_clean = clean_by_station.loc[station]
        latitude = float(metadata["LAT"])
        longitude = float(metadata["LON"])
        years = []

        for download in download_rows.itertuples(index=False):
            cleaned_rows = int(clean_by_station_year.loc[(station, int(download.year)), "cleaned_rows"]) \
                if (station, int(download.year)) in clean_by_station_year.index else 0
            quality = next(
                record for record in raw_quality
                if record["station"] == station and record["year"] == int(download.year)
            )
            quality["cleaned_rows"] = cleaned_rows
            years.append(quality)

        cities.append({
            "city": city,
            "state_or_union_territory": STATE_BY_CITY[city],
            "station": station,
            "station_name": metadata["STATION NAME"],
            "latitude": latitude,
            "longitude": longitude,
            "elevation_m": float(metadata["ELEV(M)"]),
            "station_record_begin": metadata["BEGIN"],
            "station_record_end": metadata["END"],
            "cohort": "original_5" if station in {
                "42071099999", "42105099999", "42181099999", "42369099999", "42479099999"
            } else "additional_10",
            "raw_observations": int(raw_by_station[station]),
            "cleaned_observations": int(station_clean["cleaned_rows"]),
            "low_visibility_observations_below_1000m": int(
                station_clean["low_visibility_observations"]
            ),
            "first_observation": station_clean["first_observation"].isoformat(),
            "last_observation": station_clean["last_observation"].isoformat(),
            "median_observation_interval_minutes": station_clean[
                "median_observation_interval_minutes"
            ],
            "years": years,
        })

    station_latitudes = [city["latitude"] for city in cities]
    station_longitudes = [city["longitude"] for city in cities]
    by_year = (
        dataset.groupby("year", sort=True)
        .agg(
            cleaned_rows=("station", "size"),
            low_visibility_observations=("visibility_m", lambda values: int((values < 1000).sum())),
        )
        .reset_index()
    )
    raw_by_year = downloads.groupby("year", sort=True)["rows"].sum().to_dict()
    winter_2025_rows = int(
        (dataset["year"].eq(2025) & dataset["month"].isin([1, 2])).sum()
    )

    model_dir = ROOT / "data" / "winter_expansion" / "models"
    model_names = [
        "dummy",
        "linear_regression",
        "random_forest",
        "hist_gradient_boosting",
        "visibility_classifier",
    ]
    model_artifacts = {}
    for name in model_names:
        artifact_path = model_dir / f"{name}.joblib"
        if not artifact_path.is_file():
            raise FileNotFoundError(f"Required expanded model artifact missing: {artifact_path}")
        artifact = joblib.load(artifact_path)
        if artifact.get("experiment") != "winter_expansion_15_cities":
            raise ValueError(f"{name} artifact has the wrong experiment identity")
        if artifact.get("features") != FEATURES:
            raise ValueError(f"{name} artifact has unexpected feature names or order")
        model_artifacts[name] = {
            "path": str(artifact_path.relative_to(ROOT)),
            "experiment": artifact["experiment"],
            "target": artifact["target"],
            "features": artifact["features"],
            "training_years": artifact["training_years"],
            "validation_year": artifact["validation_year"],
            "training_samples": int(artifact["training_samples"]),
            "training_stations": artifact["training_stations"],
            "threshold": artifact.get("threshold"),
        }

    selection = json.loads((REPORTS / "regression_model_selection.json").read_text())
    validation_metrics = pd.read_csv(REPORTS / "regression_validation_benchmark.csv")
    test_metrics = json.loads((REPORTS / "regression_test_benchmark.json").read_text())
    validation_report = json.loads((REPORTS / "validation_metrics.json").read_text())
    classifier_test = json.loads((REPORTS / "comparison_test_metrics.json").read_text())
    model_names = set(validation_metrics["model"])
    if model_names != {"dummy", "linear_regression", "random_forest", "hist_gradient_boosting"}:
        raise ValueError("Validation report does not include all four regression models")
    winner = validation_metrics.sort_values("mae").iloc[0]
    if winner["model"] != selection["selected_model"]:
        raise ValueError("Selected model does not minimize 2024 validation MAE")
    if selection["selected_model"] != "hist_gradient_boosting":
        raise ValueError("Expanded experiment selection is not HistGradientBoosting")
    if source_manifest["visibility_below_1000m"] != int((dataset["visibility_m"] < 1000).sum()):
        raise ValueError("Low-visibility count does not match the combined dataset")

    manifest = {
        "schema_version": 1,
        "experiment_id": "winter_expansion_15_cities",
        "dataset": {
            "source": "NOAA Global Hourly",
            "raw_station_year_files": len(downloads),
            "raw_observations": int(downloads["rows"].sum()),
            "cleaned_observations": int(len(dataset)),
            "station_count": int(dataset["station"].nunique()),
            "feature_and_metadata_columns": len(dataset.columns),
            "first_observation": dataset["timestamp"].min().isoformat(),
            "last_observation": dataset["timestamp"].max().isoformat(),
            "sha256": actual_sha,
            "visibility_below_1000m": int((dataset["visibility_m"] < 1000).sum()),
            "missing_values_after_preprocessing": int(dataset.isna().sum().sum()),
            "duplicate_station_timestamps_after_preprocessing": int(
                dataset.duplicated(["station", "timestamp"]).sum()
            ),
            "by_year": [
                {
                    "year": int(row.year),
                    "raw_observations": int(raw_by_year.get(int(row.year), 0)),
                    "cleaned_observations": int(row.cleaned_rows),
                    "low_visibility_observations_below_1000m": int(
                        row.low_visibility_observations
                    ),
                    "split": (
                        "training" if row.year <= 2023
                        else "validation" if row.year == 2024
                        else "independent_test_partial_year"
                    ),
                }
                for row in by_year.itertuples(index=False)
            ],
            "training_observations": int(
                dataset["year"].between(2021, 2023).sum()
            ),
            "validation_observations": int(dataset["year"].eq(2024).sum()),
            "independent_test_observations": int(dataset["year"].eq(2025).sum()),
            "training_period": "2021–2023",
            "validation_period": "2024",
            "independent_test_period": "2025-01-01 through 2025-08-24 (partial year)",
            "winter_2025_test_observations": winter_2025_rows,
        },
        "inference_coverage": {
            "kind": "station_coordinate_bounding_box",
            "min_latitude": min(station_latitudes),
            "max_latitude": max(station_latitudes),
            "min_longitude": min(station_longitudes),
            "max_longitude": max(station_longitudes),
            "validated_for_forecasts": False,
            "validated_for_road_conditions": False,
            "description": (
                "Geographic envelope of the 15 historical research stations; "
                "not evidence of uniform or city-wide spatial validation."
            ),
        },
        "features": FEATURES,
        "cities": cities,
        "quality": {
            "station_years": raw_quality,
            "quality_flags": quality_flags,
        },
        "models": {
            "selected_regressor": selection["selected_model"],
            "selection_metric": selection["selection_metric"],
            "selection_validation_year": selection["validation_year"],
            "selection_validation_mae": float(selection["validation_mae"]),
            "artifacts": model_artifacts,
            "validation_metrics": validation_metrics.to_dict(orient="records"),
            "regression_test_metrics": test_metrics,
            "classifier_validation_metrics": validation_report["classification"],
            "classifier_test_metrics": [
                row for row in classifier_test
                if row["model"] == "expanded_15"
            ],
            "calibration_report": "reports/winter_expansion/expanded_test_calibration.csv",
            "city_test_report": "reports/winter_expansion/expanded_test_metrics_by_city.csv",
            "classification_threshold": float(
                model_artifacts["visibility_classifier"]["threshold"]
            ),
        },
        "source_reports": {
            "base_download_manifest": str(BASELINE_MANIFEST.relative_to(ROOT)),
            "expansion_download_manifest": str(EXPANSION_MANIFEST.relative_to(ROOT)),
            "combined_dataset_manifest": str(COMBINED_MANIFEST.relative_to(ROOT)),
        },
    }

    OUTPUT.write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False, allow_nan=False) + "\n",
        encoding="utf-8",
    )

    station_years = pd.DataFrame(raw_quality)
    station_years.to_csv(REPORTS / "station_year_quality.csv", index=False)
    pd.DataFrame(quality_flags).to_csv(REPORTS / "quality_flag_distribution.csv", index=False)
    print(f"Research stations: {len(cities)}")
    print(f"Raw observations: {manifest['dataset']['raw_observations']:,}")
    print(f"Cleaned observations: {len(dataset):,}")
    print(f"Unmatched QC flags and sentinel details: {len(quality_flags)} field/flag groups")
    print(f"Selected model: {selection['selected_model']}")
    print(f"Manifest: {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
