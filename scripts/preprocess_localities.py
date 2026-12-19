from pathlib import Path
from datetime import datetime, timezone
import hashlib
import json

import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "data/geospatial/localities/IN.txt"

OUTPUT = (
    ROOT / "data/geospatial/localities/india_localities.csv"
)

MANIFEST = (
    ROOT / "data/geospatial/metadata/localities_manifest.json"
)

COLUMNS = [
    "geonameid",
    "name",
    "asciiname",
    "alternatenames",
    "latitude",
    "longitude",
    "feature_class",
    "feature_code",
    "country_code",
    "cc2",
    "admin1_code",
    "admin2_code",
    "admin3_code",
    "admin4_code",
    "population",
    "elevation",
    "dem",
    "timezone",
    "modification_date",
]

ALLOWED_CODES = {
    "PPL",
    "PPLL",
    "PPLC",
    "PPLA",
    "PPLA2",
    "PPLA3",
    "PPLA4",
    "PPLA5",
}

KEEP_COLUMNS = [
    "geonameid",
    "name",
    "latitude",
    "longitude",
    "feature_code",
    "admin1_code",
    "admin2_code",
    "population",
    "modification_date",
]


def sha256_file(path):
    digest = hashlib.sha256()

    with path.open("rb") as file:
        for chunk in iter(
            lambda: file.read(1024 * 1024), b""
        ):
            digest.update(chunk)

    return digest.hexdigest()


def main():

    df = pd.read_csv(
        SOURCE,
        sep="\t",
        names=COLUMNS,
        dtype=str,
        keep_default_na=False,
        quoting=3,
    )

    original_count = len(df)

    places = df.loc[
        (df["feature_class"] == "P") &
        (df["country_code"] == "IN") &
        df["feature_code"].isin(ALLOWED_CODES),
        KEEP_COLUMNS,
    ].copy()

    candidate_count = len(places)

    for column in ("latitude", "longitude"):
        places[column] = pd.to_numeric(
            places[column],
            errors="coerce",
        )

    places["population"] = (
        pd.to_numeric(
            places["population"],
            errors="coerce",
        )
        .fillna(0)
        .clip(lower=0)
        .astype("int64")
    )

    places["name"] = places["name"].str.strip()

    valid = (
        np.isfinite(places["latitude"]) &
        np.isfinite(places["longitude"]) &
        places["latitude"].between(-90, 90) &
        places["longitude"].between(-180, 180) &
        places["name"].ne("") &
        places["geonameid"].str.fullmatch(r"\d+")
    )

    places = places.loc[valid].copy()

    valid_count = len(places)

    places = places.sort_values(
        ["population", "geonameid"],
        ascending=[False, True],
    )

    places = places.drop_duplicates(
        subset=["geonameid"]
    )

    places = places.reset_index(drop=True)

    assert not places.empty
    assert places["geonameid"].is_unique
    assert places["name"].ne("").all()
    assert places["latitude"].notna().all()
    assert places["longitude"].notna().all()

    OUTPUT.parent.mkdir(
        parents=True, exist_ok=True
    )

    MANIFEST.parent.mkdir(
        parents=True, exist_ok=True
    )

    places.to_csv(OUTPUT, index=False)

    manifest = {
        "dataset": "GeoNames India",
        "source_url": (
            "https://download.geonames.org/"
            "export/dump/IN.zip"
        ),
        "license": "CC BY 4.0",
        "processed_at": datetime.now(
            timezone.utc
        ).isoformat(),
        "source_sha256": sha256_file(SOURCE),
        "processed_sha256": sha256_file(OUTPUT),
        "original_records": original_count,
        "candidate_records": candidate_count,
        "invalid_records_removed": (
            candidate_count - valid_count
        ),
        "duplicate_ids_removed": (
            valid_count - len(places)
        ),
        "processed_records": len(places),
        "allowed_feature_codes": sorted(
            ALLOWED_CODES
        ),
        "identification_method": (
            "Approximate nearest populated place"
        ),
    }

    MANIFEST.write_text(
        json.dumps(manifest, indent=2),
        encoding="utf-8",
    )

    print("===== PREPROCESSING SUMMARY =====")

    print(json.dumps(manifest, indent=2))

    print("\nFeature distribution:")

    print(places["feature_code"].value_counts())

    print("\nOutput size:",
          round(OUTPUT.stat().st_size / 1024**2, 2),
          "MB")

    print("\nUnique locality names:",
          places["name"].nunique())

    print("Unique GeoNames IDs:",
          places["geonameid"].nunique())

    print("\nPASS: Locality preprocessing")


if __name__ == "__main__":
    main()
