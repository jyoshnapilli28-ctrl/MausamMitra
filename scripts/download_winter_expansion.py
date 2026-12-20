import csv
import argparse
import time
from pathlib import Path

import requests
import pandas as pd

BASE_URL = (
    "https://www.ncei.noaa.gov/"
    "access/services/data/v1"
)

STATIONS = {
    "Ludhiana": "42099099999",
    "Patiala": "42101099999",
    "Ambala": "42103099999",
    "Hisar": "42131099999",
    "Agra": "42260099999",
    "Kanpur": "42367099999",
    "Gorakhpur": "42379099999",
    "Patna": "42492099999",
    "Gaya": "42591099999",
    "Guwahati": "42410099999",
}

parser = argparse.ArgumentParser()

parser.add_argument(
    "--years",
    nargs="+",
    type=int,
    choices=range(2021, 2026),
    default=[2024],
)

YEARS = sorted(set(parser.parse_args().years))

OUTPUT = Path("data/winter_expansion/raw")
OUTPUT.mkdir(parents=True, exist_ok=True)

REPORT = Path("reports/winter_expansion")
REPORT.mkdir(parents=True, exist_ok=True)

REQUIRED = {
    "STATION", "DATE", "TMP", "DEW",
    "WND", "SLP", "VIS",
    "LATITUDE", "LONGITUDE"
}

results = []


def validate_csv(path, station, year):
    df = pd.read_csv(
        path,
        dtype=str,
        usecols=lambda col: col in REQUIRED
    )

    if not REQUIRED.issubset(df.columns):
        raise ValueError("Required columns missing")

    if df.empty:
        raise ValueError("Empty dataset")

    if not df["STATION"].eq(station).all():
        raise ValueError("Station ID mismatch")

    dates = pd.to_datetime(
        df["DATE"], errors="coerce"
    )

    if dates.isna().any():
        raise ValueError("Invalid timestamps")

    if not dates.dt.year.eq(year).all():
        raise ValueError("Unexpected observation year")

    return len(df), dates.min(), dates.max()


with requests.Session() as session:

    for city, station in STATIONS.items():

        for year in YEARS:

            filename = OUTPUT / f"{station}_{year}.csv"
            temporary = filename.with_suffix(".part")

            result = {
                "city": city,
                "station": station,
                "year": year,
                "status": "failed",
                "rows": 0,
                "first_date": "",
                "last_date": "",
                "error": ""
            }

            print(f"\nProcessing {city} - {year}")

            if filename.exists():
                try:
                    rows, first, last = validate_csv(
                        filename, station, year
                    )

                    result.update(
                        status="existing",
                        rows=rows,
                        first_date=first,
                        last_date=last
                    )

                    print(f"Already downloaded: {rows} rows")
                    results.append(result)
                    continue

                except Exception as error:
                    print("Existing file invalid:", error)

            params = {
                "dataset": "global-hourly",
                "stations": station,
                "startDate": f"{year}-01-01",
                "endDate": ("2025-08-24" if year == 2025 else f"{year}-12-31"),
                "format": "csv"
            }

            for attempt in range(1, 4):

                try:
                    with session.get(
                        BASE_URL,
                        params=params,
                        timeout=(15, 180),
                        stream=True
                    ) as response:

                        response.raise_for_status()

                        with temporary.open("wb") as file:
                            for chunk in response.iter_content(
                                chunk_size=65536
                            ):
                                file.write(chunk)

                    rows, first, last = validate_csv(
                        temporary, station, year
                    )

                    temporary.replace(filename)

                    result.update(
                        status="downloaded",
                        rows=rows,
                        first_date=first,
                        last_date=last,
                        error=""
                    )

                    print(f"SUCCESS: {rows} observations")
                    break

                except Exception as error:

                    result["error"] = str(error)
                    print(f"Attempt {attempt} failed: {error}")

                    temporary.unlink(missing_ok=True)

                    if attempt < 3:
                        time.sleep(5 * attempt)

            results.append(result)

            pd.DataFrame(results).to_csv(
                REPORT / "download_manifest.csv",
                index=False
            )

            time.sleep(2)

manifest = pd.DataFrame(results)

manifest.to_csv(
    REPORT / "download_manifest.csv",
    index=False
)

print("\nDOWNLOAD SUMMARY")
print("=" * 60)
print(manifest.to_string(index=False))

print("\nTotal observations:", manifest["rows"].sum())
print("\nDownload status:")
print(manifest["status"].value_counts())

print("\nManifest saved successfully.")
