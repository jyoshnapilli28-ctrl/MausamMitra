from pathlib import Path
import numpy as np
import pandas as pd

RAW = Path("data/winter_expansion/raw")
OUTPUT = Path("data/winter_expansion/processed")
OUTPUT.mkdir(parents=True, exist_ok=True)

FIELDS = [
    "STATION", "DATE", "REPORT_TYPE",
    "LATITUDE", "LONGITUDE",
    "TMP", "DEW", "WND", "VIS"
]

frames = []
quality_report = []

REPORT = Path("reports/winter_expansion")

REPORT.mkdir(parents=True, exist_ok=True)

manifest = pd.read_csv(
    REPORT / "download_manifest.csv",
    dtype={"station": str},
)

station_names = dict(
    zip(manifest["station"], manifest["city"])
)

def decode(series, position, quality_position,
           sentinel, scale=1):

    parts = series.str.split(",")

    values = pd.to_numeric(
        parts.str[position], errors="coerce"
    )

    quality = parts.str[quality_position]

    valid = (
        values.notna()
        & values.ne(sentinel)
        & quality.eq("1")
    )

    return values.where(valid) / scale


for path in sorted(RAW.glob("*.csv")):

    raw = pd.read_csv(
        path,
        dtype=str,
        usecols=lambda c: c in FIELDS
    )

    df = pd.DataFrame()

    df["station"] = raw["STATION"]

    df["timestamp"] = pd.to_datetime(
        raw["DATE"], errors="coerce", utc=True
    )

    df["latitude"] = pd.to_numeric(
        raw["LATITUDE"], errors="coerce"
    )

    df["longitude"] = pd.to_numeric(
        raw["LONGITUDE"], errors="coerce"
    )

    df["temperature_c"] = decode(
        raw["TMP"], 0, 1, 9999, 10
    )

    df["dew_point_c"] = decode(
        raw["DEW"], 0, 1, 9999, 10
    )

    df["wind_speed_ms"] = decode(
        raw["WND"], 3, 4, 9999, 10
    )

    df["visibility_m"] = decode(
        raw["VIS"], 0, 1, 999999
    )

    df["report_type"] = raw["REPORT_TYPE"]

    temperature_valid = df["temperature_c"].notna().sum()
    dew_point_valid = df["dew_point_c"].notna().sum()
    wind_valid = df["wind_speed_ms"].notna().sum()
    visibility_valid = df["visibility_m"].notna().sum()

    df = df.dropna()

    complete_rows = len(df)

    df = df[
        df["temperature_c"].between(-50, 60)
        & df["dew_point_c"].between(-80, 50)
        & df["wind_speed_ms"].between(0, 100)
        & df["visibility_m"].between(0, 160000)
        & df["latitude"].between(-90, 90)
        & df["longitude"].between(-180, 180)
        & (
            df["dew_point_c"]
            <= df["temperature_c"] + 0.5
        )
    ].copy()

    # Prefer METAR when multiple valid reports
    # exist at the same station and timestamp.
    physically_valid_rows = len(df)

    df["priority"] = np.where(
        df["report_type"].eq("FM-15"), 0, 1
    )

    df = df.sort_values(
        ["timestamp", "priority"],
        kind="stable"
    )

    df = df.drop_duplicates(
        subset=["station", "timestamp"],
        keep="first"
    )

    df = df.drop(columns=["priority"])

    # Derive relative humidity.
    t = df["temperature_c"]
    td = df["dew_point_c"]

    df["relative_humidity"] = (
        100 * np.exp(
            (17.625 * td) / (243.04 + td)
            - (17.625 * t) / (243.04 + t)
        )
    ).clip(0, 100)

    df["dew_point_depression"] = t - td

    local = df["timestamp"].dt.tz_convert(
        "Asia/Kolkata"
    )

    df["hour"] = (
        local.dt.hour + local.dt.minute / 60
    )

    df["month"] = local.dt.month
    df["year"] = df["timestamp"].dt.year

    df["hour_sin"] = np.sin(
        2 * np.pi * df["hour"] / 24
    )

    df["hour_cos"] = np.cos(
        2 * np.pi * df["hour"] / 24
    )

    df["month_sin"] = np.sin(
        2 * np.pi * (df["month"] - 1) / 12
    )

    df["month_cos"] = np.cos(
        2 * np.pi * (df["month"] - 1) / 12
    )

    station, year = path.stem.rsplit("_", 1)

    quality_report.append({
        "city": station_names.get(station, station),
        "station": station,
        "year": int(year),
        "raw_rows": len(raw),
        "temperature_valid": temperature_valid,
        "dew_point_valid": dew_point_valid,
        "wind_valid": wind_valid,
        "visibility_valid": visibility_valid,
        "complete_rows": complete_rows,
        "physically_valid_rows": physically_valid_rows,
        "duplicates_removed": physically_valid_rows - len(df),
        "cleaned_rows": len(df),
        "retention_pct": round(
            len(df) / len(raw) * 100, 2
        ),
        "visibility_below_200m":
            int((df["visibility_m"] < 200).sum()),
        "visibility_below_500m":
            int((df["visibility_m"] < 500).sum()),
        "visibility_below_1000m":
            int((df["visibility_m"] < 1000).sum()),
        "nov_feb_rows":
            int(df["month"].isin([11, 12, 1, 2]).sum()),
        "nov_feb_below_1000m":
            int((
                df["month"].isin([11, 12, 1, 2])
                & (df["visibility_m"] < 1000)
            ).sum()),
    })

    frames.append(df)

    print(
        f"{path.name}: "
        f"{len(raw):,} -> {len(df):,} rows"
    )

clean = pd.concat(frames, ignore_index=True)

clean = clean.sort_values(
    ["timestamp", "station"]
).reset_index(drop=True)

assert not clean.isna().any().any()

assert not clean.duplicated(
    ["station", "timestamp"]
).any()

clean.to_csv(
    OUTPUT / "weather_clean.csv",
    index=False
)

print("\nPREPROCESSING SUMMARY")
print("=" * 50)

print("Final rows:", len(clean))
print("Final columns:", len(clean.columns))
print("Missing values:", clean.isna().sum().sum())

print("\nROWS PER YEAR")
print(clean["year"].value_counts().sort_index())

print("\nROWS PER STATION")
print(clean["station"].value_counts())

print("\nVISIBILITY STATISTICS")
print(clean["visibility_m"].describe())

print("\nBelow 200m:",
      (clean["visibility_m"] < 200).sum())

print("Below 500m:",
      (clean["visibility_m"] < 500).sum())

print("Below 1000m:",
      (clean["visibility_m"] < 1000).sum())

quality = pd.DataFrame(quality_report)

quality.to_csv(
    REPORT / "preprocessing_quality.csv",
    index=False,
)

print("\\nSaved:", OUTPUT / "weather_clean.csv")
print("Quality report:", REPORT / "preprocessing_quality.csv")
