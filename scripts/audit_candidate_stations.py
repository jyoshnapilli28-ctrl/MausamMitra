import pandas as pd

CATALOGUE = "data/metadata/isd-history.csv"

START = pd.Timestamp("2021-01-01")
END = pd.Timestamp("2025-08-24")

CANDIDATES = {
    "Ludhiana": r"LUDHIANA|SAHNEWAL",
    "Patiala": r"PATIALA",
    "Ambala": r"AMBALA|UMBALA",
    "Hisar": r"HISAR|HISSAR",
    "Agra": r"AGRA|KHERIA",
    "Kanpur": r"KANPUR|CAWNPORE|CHAKERI",
    "Gorakhpur": r"GORAKHPUR",
    "Patna": r"\bPATNA\b",
    "Gaya": r"GAYA",
    "Guwahati": r"GUWAHATI|GAUHATI|BORJHAR",
}

df = pd.read_csv(
    CATALOGUE,
    dtype=str,
    keep_default_na=False,
)

india = df[df["CTRY"].str.strip() == "IN"].copy()

india["STATION_ID"] = india["USAF"] + india["WBAN"]

india["BEGIN_DATE"] = pd.to_datetime(
    india["BEGIN"],
    format="%Y%m%d",
    errors="coerce",
)

india["END_DATE"] = pd.to_datetime(
    india["END"],
    format="%Y%m%d",
    errors="coerce",
)

india["PERIOD_OVERLAP"] = (
    (india["BEGIN_DATE"] <= END)
    & (india["END_DATE"] >= START)
)

india["FULL_PERIOD"] = (
    (india["BEGIN_DATE"] <= START)
    & (india["END_DATE"] >= END)
)

print("Indian stations in catalogue:", len(india))

matched_cities = 0

for city, pattern in CANDIDATES.items():

    matches = india[
        india["STATION NAME"].str.contains(
            pattern,
            case=False,
            regex=True,
            na=False,
        )
    ].copy()

    print(f"\n===== {city.upper()} =====")

    if matches.empty:
        print("No name match; further discovery required")
        continue

    matches = matches.sort_values(
        ["FULL_PERIOD", "END_DATE"],
        ascending=False,
    )

    print(matches[[
        "STATION_ID",
        "STATION NAME",
        "ICAO",
        "LAT",
        "LON",
        "BEGIN",
        "END",
        "FULL_PERIOD",
    ]].to_string(index=False))

    matched_cities += int(matches["PERIOD_OVERLAP"].any())

print("\n===== AUDIT SUMMARY =====")
print("Candidate cities:", len(CANDIDATES))
print("Cities with overlapping catalogue records:", matched_cities)
print("Historical datasets downloaded: 0")
print("New models trained: 0")
