import pandas as pd

path = "data/raw/42181099999_2024.csv"

df = pd.read_csv(path, dtype=str)

print("DATASET OVERVIEW")
print("=" * 50)

print("Rows:", len(df))
print("Columns:", len(df.columns))

dates = pd.to_datetime(df["DATE"], errors="coerce")

print("First observation:", dates.min())
print("Last observation:", dates.max())
print("Unique timestamps:", dates.nunique())
print("Duplicate timestamps:", dates.duplicated().sum())

print("\nREPORT TYPES")
print(df["REPORT_TYPE"].value_counts())

required = [
    "TMP", "DEW", "WND", "SLP", "VIS",
    "LATITUDE", "LONGITUDE"
]

print("\nREQUIRED FEATURES")

for col in required:
    if col in df.columns:
        print(
            col,
            "| Present:",
            df[col].notna().sum(),
            "| Null:",
            df[col].isna().sum()
        )
    else:
        print(col, "| COLUMN MISSING")

visibility = pd.to_numeric(
    df["VIS"].str.split(",").str[0],
    errors="coerce"
)

# Preliminary missing-value screening
visibility = visibility[
    visibility.notna() & (visibility != 999999)
]

print("\nVISIBILITY STATISTICS (METRES)")
print(visibility.describe())

print("\nVISIBILITY DISTRIBUTION")
print("Below 200m:", (visibility < 200).sum())
print("Below 500m:", (visibility < 500).sum())
print("Below 1000m:", (visibility < 1000).sum())
print("Valid numeric values:", len(visibility))

print("\nINSPECTION COMPLETED")
