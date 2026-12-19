from pathlib import Path
import pandas as pd

RAW = Path("data/raw")
REPORT = Path("reports/metrics")
REPORT.mkdir(parents=True, exist_ok=True)

STATIONS = {
    "42181099999": "Delhi",
    "42071099999": "Amritsar",
    "42105099999": "Chandigarh",
    "42369099999": "Lucknow",
    "42479099999": "Varanasi"
}

FIELDS = [
    "STATION", "DATE", "REPORT_TYPE",
    "TMP", "DEW", "WND", "SLP", "VIS",
    "LATITUDE", "LONGITUDE"
]

# Field position, quality flag position, missing sentinel
SPECS = {
    "temperature": ("TMP", 0, 1, 9999),
    "dew_point": ("DEW", 0, 1, 9999),
    "wind_direction": ("WND", 0, 1, 999),
    "wind_speed": ("WND", 3, 4, 9999),
    "pressure": ("SLP", 0, 1, 99999),
    "visibility": ("VIS", 0, 1, 999999)
}

summaries = []
flag_records = []

for path in sorted(RAW.glob("*.csv")):

    station, year = path.stem.split("_")

    df = pd.read_csv(
        path,
        dtype=str,
        usecols=lambda c: c in FIELDS
    )

    dates = pd.to_datetime(
        df["DATE"], errors="coerce", utc=True
    )

    result = {
        "city": STATIONS.get(station, station),
        "station": station,
        "year": int(year),
        "rows": len(df),
        "first_date": dates.min(),
        "last_date": dates.max(),
        "invalid_dates": int(dates.isna().sum()),
        "unique_timestamps": dates.nunique(),
        "duplicate_timestamps": int(
            dates.duplicated().sum()
        ),
        "exact_duplicate_rows": int(
            df.duplicated().sum()
        )
    }

    decoded = {}

    for name, spec in SPECS.items():

        column, value_pos, flag_pos, sentinel = spec

        parts = df[column].str.split(",")

        values = pd.to_numeric(
            parts.str[value_pos],
            errors="coerce"
        )

        flags = parts.str[flag_pos]

        missing = values.isna() | values.eq(sentinel)

        decoded[name] = values.mask(missing)

        result[f"{name}_missing"] = int(
            missing.sum()
        )

        result[f"{name}_missing_pct"] = round(
            missing.mean() * 100, 2
        )

        for flag, count in flags.fillna(
            "MISSING"
        ).value_counts().items():

            flag_records.append({
                "city": STATIONS.get(station, station),
                "year": int(year),
                "feature": name,
                "quality_flag": flag,
                "count": int(count)
            })

    vis = decoded["visibility"]

    result["numeric_visibility"] = int(
        vis.notna().sum()
    )

    result["visibility_below_200m"] = int(
        (vis < 200).sum()
    )

    result["visibility_below_500m"] = int(
        (vis < 500).sum()
    )

    result["visibility_below_1000m"] = int(
        (vis < 1000).sum()
    )

    result["visibility_min"] = vis.min()
    result["visibility_max"] = vis.max()

    summaries.append(result)

    print(
        f"AUDITED: {result['city']} {year}"
        f" | Rows: {len(df)}"
        f" | Missing VIS: {result['visibility_missing']}"
        f" | Below 1km: {result['visibility_below_1000m']}"
    )

summary = pd.DataFrame(summaries)
flags = pd.DataFrame(flag_records)

summary.to_csv(
    REPORT / "data_quality_summary.csv",
    index=False
)

flags.to_csv(
    REPORT / "quality_flag_distribution.csv",
    index=False
)

print("\nOVERALL DATA QUALITY")
print("=" * 60)

print("Files audited:", len(summary))
print("Total rows:", summary["rows"].sum())
print("Duplicate timestamps:",
      summary["duplicate_timestamps"].sum())

for name in SPECS:
    count = summary[f"{name}_missing"].sum()
    percentage = count / summary["rows"].sum() * 100

    print(
        f"{name}: {count} missing "
        f"({percentage:.2f}%)"
    )

print("\nVISIBILITY DISTRIBUTION BY CITY")

print(
    summary.groupby("city")[
        [
            "rows",
            "numeric_visibility",
            "visibility_below_200m",
            "visibility_below_500m",
            "visibility_below_1000m"
        ]
    ].sum().to_string()
)

print("\nQUALITY FLAG DISTRIBUTION")

print(
    flags.groupby(
        ["feature", "quality_flag"]
    )["count"].sum().to_string()
)

print("\nAUDIT COMPLETED")
print("Reports saved in reports/metrics/")
