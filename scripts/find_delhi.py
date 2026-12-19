
import pandas as pd

df = pd.read_csv(
    "data/metadata/isd-history.csv",
    dtype=str
)

df["LAT"] = pd.to_numeric(df["LAT"], errors="coerce")
df["LON"] = pd.to_numeric(df["LON"], errors="coerce")

# Search around Delhi using geographical coordinates
delhi = df[
    (df["LAT"].between(28.3, 28.9)) &
    (df["LON"].between(76.8, 77.5))
].copy()

delhi["STATION_ID"] = delhi["USAF"] + delhi["WBAN"]

columns = [
    "STATION_ID",
    "STATION NAME",
    "CTRY",
    "ICAO",
    "LAT",
    "LON",
    "BEGIN",
    "END"
]

print("Stations around Delhi:", len(delhi))
print(delhi[columns].to_string(index=False))
