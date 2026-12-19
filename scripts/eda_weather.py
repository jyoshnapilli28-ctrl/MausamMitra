from pathlib import Path

import pandas as pd
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import seaborn as sns

OUTPUT = Path("reports/figures")
OUTPUT.mkdir(parents=True, exist_ok=True)

METRICS = Path("reports/metrics")
METRICS.mkdir(parents=True, exist_ok=True)

all_data = pd.read_csv(
    "data/processed/weather_clean.csv",
    dtype={"station": str},
    parse_dates=["timestamp"]
)

# Explore training data only.
# Keep validation and test data independent.
df = all_data[
    all_data["year"].between(2021, 2023)
].copy()

sns.set_theme(style="whitegrid")

df["low_visibility"] = (
    df["visibility_m"] < 1000
).astype(int)


def save(name):
    plt.tight_layout()
    plt.savefig(
        OUTPUT / name,
        dpi=180,
        bbox_inches="tight"
    )
    plt.close()
    print("Generated:", name)


# 1. Visibility distribution
plt.figure(figsize=(10, 6))

sns.histplot(
    data=df,
    x="visibility_m",
    bins=50,
    color="#2563eb"
)

plt.xlabel("Visibility (metres)")
plt.ylabel("Observations")
plt.title("Historical Visibility Distribution")

save("01_visibility_distribution.png")


# 2. Monthly visibility
plt.figure(figsize=(10, 6))

monthly = df.groupby("month")[
    "visibility_m"
].median()

plt.plot(
    monthly.index,
    monthly.values,
    marker="o"
)

plt.xticks(range(1, 13))
plt.xlabel("Month")
plt.ylabel("Median visibility (m)")
plt.title("Monthly Visibility Patterns")

save("02_monthly_visibility.png")


# 3. Hourly visibility
plt.figure(figsize=(10, 6))

hourly = df.groupby(
    df["hour"].astype(int)
)["visibility_m"].median()

plt.plot(
    hourly.index,
    hourly.values,
    marker="o"
)

plt.xticks(range(0, 24, 2))
plt.xlabel("Local hour (IST)")
plt.ylabel("Median visibility (m)")
plt.title("Hourly Visibility Patterns")

save("03_hourly_visibility.png")


# 4. Correlation heatmap
features = [
    "temperature_c",
    "dew_point_c",
    "wind_speed_ms",
    "relative_humidity",
    "dew_point_depression",
    "visibility_m"
]

correlation = df[features].corr()

plt.figure(figsize=(10, 8))

sns.heatmap(
    correlation,
    annot=True,
    fmt=".2f",
    cmap="coolwarm",
    center=0,
    vmin=-1,
    vmax=1
)

plt.title("Weather Feature Correlations")

save("04_correlation_heatmap.png")

correlation.to_csv(
    METRICS / "feature_correlations.csv"
)


# 5. Humidity vs visibility
sample = df.sample(
    n=min(15000, len(df)),
    random_state=42
)

plt.figure(figsize=(10, 6))

plt.scatter(
    sample["relative_humidity"],
    sample["visibility_m"],
    alpha=0.12,
    s=8
)

plt.xlabel("Relative humidity (%)")
plt.ylabel("Visibility (m)")
plt.title("Humidity vs Visibility")

save("05_humidity_visibility.png")


# 6. Low visibility frequency by month
monthly_low = (
    df.groupby("month")["low_visibility"]
    .mean() * 100
)

plt.figure(figsize=(10, 6))

plt.bar(
    monthly_low.index,
    monthly_low.values
)

plt.xticks(range(1, 13))
plt.xlabel("Month")
plt.ylabel("Observations below 1 km (%)")
plt.title("Monthly Low-Visibility Frequency")

save("06_monthly_low_visibility.png")


print("\nEDA SUMMARY")
print("=" * 60)

print("Training observations:", len(df))

print("\nCORRELATION WITH VISIBILITY")
print(
    correlation["visibility_m"]
    .sort_values(ascending=False)
    .to_string()
)

print("\nMONTHLY LOW-VISIBILITY FREQUENCY (%)")
print(monthly_low.round(2).to_string())

print("\nHOURLY MEDIAN VISIBILITY")
print(hourly.round(2).to_string())

print("\nEDA COMPLETED")
print("Figures saved in reports/figures/")
