from __future__ import annotations

import json
import shutil
from pathlib import Path

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns


ROOT = Path(__file__).resolve().parents[1]
DATASET = ROOT / "data/winter_expansion/processed/weather_combined.csv"
MANIFEST_PATH = ROOT / "reports/winter_expansion/research_manifest.json"
REPORT_DIR = ROOT / "reports/winter_expansion"
FIGURE_DIR = REPORT_DIR / "figures"
PUBLIC_FIGURE_DIR = ROOT / "frontend/public/figures/winter-expansion"
SUMMARY_PATH = REPORT_DIR / "eda_summary.json"

FIGURES = [
    ("station_representation.png", "Station representation (raw and cleaned)"),
    ("observations_by_year.png", "Observations by year and chronological split"),
    ("visibility_distribution.png", "Combined visibility distribution"),
    ("low_visibility_by_city.png", "Low-visibility frequency by station"),
    ("monthly_visibility_heatmap.png", "Monthly visibility by station city"),
    ("hourly_visibility.png", "Hourly visibility profile (IST)"),
    ("temperature_dew_point.png", "Temperature and dew point relationship"),
    ("humidity_visibility.png", "Relative humidity and visibility"),
    ("wind_visibility.png", "Wind speed and visibility"),
    ("feature_correlations.png", "Feature correlations"),
    ("raw_cleaned_by_year.png", "Raw and cleaned observations by year"),
    ("split_by_station.png", "Train, validation, and test representation by station"),
    ("quality_availability.png", "Raw field availability and quality indicators"),
]


def save_figure(filename: str) -> None:
    plt.tight_layout()
    plt.savefig(FIGURE_DIR / filename, dpi=160, bbox_inches="tight")
    plt.close()
    shutil.copy2(FIGURE_DIR / filename, PUBLIC_FIGURE_DIR / filename)


def main() -> None:
    if not DATASET.is_file():
        raise FileNotFoundError(f"Combined dataset is missing: {DATASET}")
    if not MANIFEST_PATH.is_file():
        raise FileNotFoundError(f"Research manifest is missing: {MANIFEST_PATH}")

    FIGURE_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_FIGURE_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    frame = pd.read_csv(
        DATASET,
        dtype={"station": str},
        parse_dates=["timestamp"],
    )
    if len(frame) != manifest["dataset"]["cleaned_observations"]:
        raise ValueError("EDA input row count does not match research manifest")
    if frame["station"].nunique() != manifest["dataset"]["station_count"]:
        raise ValueError("EDA input station count does not match research manifest")

    city_names = {item["station"]: item["city"] for item in manifest["cities"]}
    frame["city"] = frame["station"].map(city_names)
    if frame["city"].isna().any():
        raise ValueError("EDA input contains an unmapped research station")
    frame["month_name"] = pd.Categorical(
        frame["month"].map(
            {month: pd.Timestamp(2000, month, 1).strftime("%b") for month in range(1, 13)}
        ),
        categories=[pd.Timestamp(2000, month, 1).strftime("%b") for month in range(1, 13)],
        ordered=True,
    )
    frame["local_hour"] = frame["hour"].astype(int)
    frame["split"] = frame["year"].map(
        lambda year: "Training" if year <= 2023
        else "Validation" if year == 2024
        else "Independent test (partial)"
    )
    sns.set_theme(style="whitegrid", palette="deep")

    city_counts = pd.DataFrame([
        {
            "city": item["city"],
            "station": item["station"],
            "raw_observations": item["raw_observations"],
            "cleaned_observations": item["cleaned_observations"],
            "visibility_below_1000m": item["low_visibility_observations_below_1000m"],
            "low_visibility_pct": (
                100 * item["low_visibility_observations_below_1000m"]
                / item["cleaned_observations"]
            ),
        }
        for item in manifest["cities"]
    ]).sort_values("cleaned_observations", ascending=False)
    city_counts.to_csv(REPORT_DIR / "station_observation_summary.csv", index=False)

    # Counts are shown alongside station-normalized frequency to avoid treating
    # reporting volume as a measure of local visibility severity.
    plt.figure(figsize=(12, 7))
    plot_data = city_counts.melt(
        id_vars="city",
        value_vars=["raw_observations", "cleaned_observations"],
        var_name="dataset",
        value_name="observations",
    )
    sns.barplot(data=plot_data, y="city", x="observations", hue="dataset")
    plt.xlabel("Observations")
    plt.ylabel("Research station city")
    plt.title("Reporting volume differs substantially among stations")
    save_figure(FIGURES[0][0])

    year_summary = pd.DataFrame(manifest["dataset"]["by_year"])
    year_summary.to_csv(REPORT_DIR / "year_observation_summary.csv", index=False)
    plt.figure(figsize=(10, 5))
    year_plot = year_summary.melt(
        id_vars=["year", "split"],
        value_vars=["raw_observations", "cleaned_observations"],
        var_name="dataset",
        value_name="observations",
    )
    sns.barplot(data=year_plot, x="year", y="observations", hue="dataset")
    plt.xlabel("Calendar year")
    plt.ylabel("Observations")
    plt.title("Calendar-year observation counts (2025 is incomplete)")
    save_figure(FIGURES[1][0])

    plt.figure(figsize=(10, 5))
    sns.histplot(data=frame, x="visibility_m", bins=60, color="#3b82f6")
    plt.xlabel("Recorded visibility (m)")
    plt.ylabel("Observations")
    plt.title("Visibility distribution across all 15 stations")
    save_figure(FIGURES[2][0])

    plt.figure(figsize=(11, 6))
    sns.barplot(data=city_counts.sort_values("low_visibility_pct"), y="city", x="low_visibility_pct")
    plt.xlabel("Observations below 1,000 m (%)")
    plt.ylabel("Research station city")
    plt.title("Station-level low-visibility frequency (not city-wide severity)")
    save_figure(FIGURES[3][0])

    monthly_city = frame.pivot_table(
        index="city",
        columns="month_name",
        values="visibility_m",
        aggfunc="median",
        observed=False,
    ).reindex(city_counts["city"])
    monthly_city.to_csv(REPORT_DIR / "monthly_visibility_by_city.csv")
    plt.figure(figsize=(14, 7))
    sns.heatmap(monthly_city, cmap="mako_r", annot=False, cbar_kws={"label": "Median visibility (m)"})
    plt.xlabel("Month")
    plt.ylabel("Station city")
    plt.title("Monthly median station visibility by city")
    save_figure(FIGURES[4][0])

    hourly_summary = frame.groupby("local_hour", observed=True)["visibility_m"].median()
    hourly_summary.rename("median_visibility_m").to_csv(REPORT_DIR / "hourly_visibility_summary.csv")
    plt.figure(figsize=(10, 5))
    sns.lineplot(x=hourly_summary.index, y=hourly_summary.values, marker="o")
    plt.xticks(range(0, 24, 2))
    plt.xlabel("Local hour (IST)")
    plt.ylabel("Median visibility (m)")
    plt.title("Pooled hourly median visibility")
    save_figure(FIGURES[5][0])

    scatter = frame.sample(n=min(25000, len(frame)), random_state=42)
    plt.figure(figsize=(9, 6))
    sns.scatterplot(
        data=scatter,
        x="temperature_c",
        y="dew_point_c",
        hue="visibility_m",
        palette="viridis",
        s=12,
        alpha=0.55,
        linewidth=0,
        legend=False,
    )
    plt.xlabel("Air temperature (°C)")
    plt.ylabel("Dew point (°C)")
    plt.title("Temperature and dew point observations")
    save_figure(FIGURES[6][0])

    plt.figure(figsize=(9, 6))
    sns.scatterplot(
        data=scatter,
        x="relative_humidity",
        y="visibility_m",
        hue="city",
        s=12,
        alpha=0.35,
        linewidth=0,
        legend=False,
    )
    plt.xlabel("Derived relative humidity (%)")
    plt.ylabel("Visibility (m)")
    plt.title("Relative humidity and visibility observations")
    save_figure(FIGURES[7][0])

    wind_edges = pd.cut(frame["wind_speed_ms"], bins=[-0.01, 1, 2, 4, 6, 10, 20, 100])
    wind_summary = (
        frame.assign(wind_speed_bin=wind_edges)
        .groupby("wind_speed_bin", observed=False)["visibility_m"]
        .agg(["count", "median"])
    )
    wind_summary.to_csv(REPORT_DIR / "wind_visibility_summary.csv")
    plt.figure(figsize=(10, 5))
    sns.barplot(x=wind_summary.index.astype(str), y=wind_summary["median"], color="#60a5fa")
    plt.xticks(rotation=25, ha="right")
    plt.xlabel("Wind speed bin (m/s)")
    plt.ylabel("Median visibility (m)")
    plt.title("Median visibility by observed wind-speed bin")
    save_figure(FIGURES[8][0])

    feature_columns = [
        "temperature_c",
        "dew_point_c",
        "wind_speed_ms",
        "relative_humidity",
        "dew_point_depression",
        "visibility_m",
    ]
    correlation = frame[feature_columns].corr()
    correlation.to_csv(REPORT_DIR / "combined_feature_correlations.csv")
    plt.figure(figsize=(9, 7))
    sns.heatmap(correlation, annot=True, fmt=".2f", cmap="coolwarm", center=0, vmin=-1, vmax=1)
    plt.title("Pearson correlation across combined cleaned observations")
    save_figure(FIGURES[9][0])

    plt.figure(figsize=(10, 5))
    sns.barplot(data=year_plot, x="year", y="observations", hue="dataset")
    plt.xlabel("Calendar year")
    plt.ylabel("Observations")
    plt.title("Raw-to-cleaned retention across years")
    save_figure(FIGURES[10][0])

    station_split = (
        frame.groupby(["city", "split"], observed=True)
        .size()
        .rename("observations")
        .reset_index()
    )
    station_split.to_csv(REPORT_DIR / "station_split_summary.csv", index=False)
    plt.figure(figsize=(12, 7))
    sns.barplot(data=station_split, y="city", x="observations", hue="split")
    plt.xlabel("Cleaned observations")
    plt.ylabel("Research station city")
    plt.title("Chronological split representation varies by station")
    save_figure(FIGURES[11][0])

    availability_rows = []
    for station_year in manifest["quality"]["station_years"]:
        for field, counts in station_year.get("field_availability", {}).items():
            total = sum(counts["quality_flags"].values())
            valid = counts["valid_flag_1"]
            availability_rows.append({
                "field": field,
                "raw_measurements": total,
                "accepted_quality_flag_1": valid,
                "missing_sentinel": counts["missing_sentinel"],
                "accepted_pct": 100 * valid / total if total else 0,
            })
    availability = pd.DataFrame(availability_rows)
    availability_summary = (
        availability.groupby("field", as_index=False)
        .agg(
            raw_measurements=("raw_measurements", "sum"),
            accepted_quality_flag_1=("accepted_quality_flag_1", "sum"),
            missing_sentinel=("missing_sentinel", "sum"),
        )
    )
    availability_summary["accepted_pct"] = (
        100 * availability_summary["accepted_quality_flag_1"]
        / availability_summary["raw_measurements"]
    )
    availability_summary.to_csv(REPORT_DIR / "field_availability_summary.csv", index=False)
    plt.figure(figsize=(9, 5))
    sns.barplot(data=availability_summary, x="field", y="accepted_pct")
    plt.ylim(0, 100)
    plt.xlabel("NOAA field")
    plt.ylabel("Raw records accepted with quality flag 1 (%)")
    plt.title("Field availability after NOAA quality-code filtering")
    save_figure(FIGURES[12][0])

    missing_columns = int(sum(
        len(item.get("missing_columns", []))
        for item in manifest["quality"]["station_years"]
    ))
    summary = {
        "dataset_sha256": manifest["dataset"]["sha256"],
        "raw_observations": manifest["dataset"]["raw_observations"],
        "cleaned_observations": manifest["dataset"]["cleaned_observations"],
        "stations": manifest["dataset"]["station_count"],
        "missing_values_after_preprocessing": manifest["dataset"][
            "missing_values_after_preprocessing"
        ],
        "duplicate_station_timestamps_after_preprocessing": manifest["dataset"][
            "duplicate_station_timestamps_after_preprocessing"
        ],
        "raw_missing_columns_across_station_year_files": missing_columns,
        "visibility_below_1000m": manifest["dataset"]["visibility_below_1000m"],
        "figures": [
            {
                "filename": filename,
                "title": title,
                "source": f"frontend/public/figures/winter-expansion/{filename}",
            }
            for filename, title in FIGURES
        ],
        "interpretation_note": (
            "Exploratory summaries use all cleaned years. 2025 is partial. "
            "Station observations are not city-wide samples, and reporting volume "
            "must not be interpreted as visibility severity."
        ),
    }
    SUMMARY_PATH.write_text(
        json.dumps(summary, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"EDA rows: {len(frame):,}; stations: {frame['station'].nunique()}")
    print(f"Figures generated: {len(FIGURES)}")
    print(f"Summary: {SUMMARY_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
