from pathlib import Path
import hashlib
import json
import pandas as pd

BASELINE = Path("data/processed/weather_clean.csv")

CANDIDATES = Path(
    "data/winter_expansion/processed/weather_clean.csv"
)

OUTPUT = Path(
    "data/winter_expansion/processed/weather_combined.csv"
)

REPORT = Path("reports/winter_expansion")

original = pd.read_csv(
    BASELINE,
    dtype={"station": str},
)

expansion = pd.read_csv(
    CANDIDATES,
    dtype={"station": str},
)

assert list(original.columns) == list(expansion.columns)

assert original["station"].nunique() == 5
assert expansion["station"].nunique() == 10

assert set(original["station"]).isdisjoint(
    set(expansion["station"])
)

combined = pd.concat(
    [original, expansion],
    ignore_index=True,
)

combined["timestamp"] = pd.to_datetime(
    combined["timestamp"],
    utc=True,
    errors="raise",
)

assert not combined.isna().any().any()

assert not combined.duplicated(
    ["station", "timestamp"]
).any()

assert combined["station"].nunique() == 15

assert combined["timestamp"].ge(
    pd.Timestamp("2021-01-01", tz="UTC")
).all()

assert combined["timestamp"].lt(
    pd.Timestamp("2025-08-25", tz="UTC")
).all()

combined = combined.sort_values(
    ["timestamp", "station"]
).reset_index(drop=True)

combined.to_csv(OUTPUT, index=False)

def checksum(path):
    with path.open("rb") as handle:
        return hashlib.file_digest(
            handle, "sha256"
        ).hexdigest()

manifest = {
    "baseline_rows": len(original),
    "candidate_rows": len(expansion),
    "combined_rows": len(combined),
    "stations": combined["station"].nunique(),
    "features_and_metadata_columns": len(combined.columns),
    "visibility_below_1000m": int(
        (combined["visibility_m"] < 1000).sum()
    ),
    "first_observation": combined["timestamp"].min().isoformat(),
    "last_observation": combined["timestamp"].max().isoformat(),
    "baseline_sha256": checksum(BASELINE),
    "candidate_sha256": checksum(CANDIDATES),
    "combined_sha256": checksum(OUTPUT),
}

(REPORT / "combined_dataset_manifest.json").write_text(
    json.dumps(manifest, indent=2) + "\n"
)

print(json.dumps(manifest, indent=2))

print("\nPASS: Combined experimental dataset prepared")
print("PASS: Original dataset preserved")
