
import pandas as pd

df = pd.read_csv(
    "data/metadata/isd-history.csv",
    dtype=str
)

print("Total weather stations:", len(df))

india = df[df["CTRY"] == "IN"].copy()

print("Total Indian weather stations:", len(india))

cities = [
    "DELHI",
    "LUCKNOW",
    "AMRITSAR",
    "CHANDIGARH",
    "VARANASI",
    "BANARAS",
    "BABATPUR",
    "PALAM"
]

pattern = "|".join(cities)

stations = india[
    india["STATION NAME"].str.contains(
        pattern,
        case=False,
        na=False
    )
].copy()

stations["STATION_ID"] = (
    stations["USAF"] + stations["WBAN"]
)

columns = [
    "STATION_ID",
    "STATION NAME",
    "ICAO",
    "LAT",
    "LON",
    "BEGIN",
    "END"
]

print("\nCandidate weather stations:\n")
print(stations[columns].to_string(index=False))
