# Historical Weather Dataset Report

## Scope and source

This report describes the 15-station NOAA Global Hourly research dataset used by
FrostRoute's expanded winter-visibility experiment. The study locations are
Amritsar, Ludhiana, Patiala, Ambala, Chandigarh, Hisar, Delhi, Agra, Kanpur,
Lucknow, Gorakhpur, Guwahati, Varanasi, Patna, and Gaya. The original five
stations are retained as a cohort; ten additional stations form the expansion
cohort.

The source is [NOAA NCEI Global Hourly](https://www.ncei.noaa.gov/data/global-hourly/access/).
NOAA station identifiers and coordinates are based on
[ISD History](../data/metadata/isd-history.csv). Station state/UT labels in the
research manifest are an explicit project mapping; NOAA's Indian station
metadata does not supply these state labels.

## Dataset summary

| Measure | Value |
|---|---:|
| Station-year source files audited | 75 |
| Raw observations | 663,550 |
| Cleaned observations | 575,653 |
| Stations | 15 |
| Cleaned observations with visibility below 1,000 m | 30,074 |
| Missing values after preprocessing | 0 |
| Duplicate station-timestamp pairs after preprocessing | 0 |
| Combined CSV SHA-256 | `b0bf34fb2e1c1e8056b287543f40bdabadb233e063d8a514b574a24f5984402b` |

The cleaned observations span 2021-01-01 through 2025-08-24. The 2025 calendar
year is incomplete and is explicitly treated as a partial independent test,
not as full-year coverage. The complete combined-dataset manifest is
[`reports/winter_expansion/research_manifest.json`](../reports/winter_expansion/research_manifest.json);
per-file acquisition status is in
[`reports/winter_expansion/download_manifest.csv`](../reports/winter_expansion/download_manifest.csv).

## Chronological coverage

| Year | Raw observations | Cleaned observations | Below 1,000 m | Use |
|---:|---:|---:|---:|---|
| 2021 | 140,794 | 123,041 | 5,524 | Training |
| 2022 | 145,350 | 125,391 | 5,799 | Training |
| 2023 | 146,153 | 126,367 | 7,002 | Training |
| 2024 | 140,546 | 121,987 | 8,571 | Validation |
| 2025* | 90,707 | 78,867 | 3,178 | Independent test, partial year |

The chronological split contains 374,799 training observations (2021-2023),
121,987 validation observations (2024), and 78,867 independent-test
observations (2025 through August 24). The January-February 2025 subset contains
19,103 observations. Year assignment uses the UTC observation timestamp; local
time features use Asia/Kolkata.

## Station coverage and representation

| City | NOAA station ID | State / UT | Raw | Cleaned | Cleaned below 1,000 m |
|---|---:|---|---:|---:|---:|
| Amritsar | 42071099999 | Punjab | 87,725 | 75,139 | 7,020 |
| Ludhiana | 42099099999 | Punjab | 6,504 | 6,450 | 539 |
| Patiala | 42101099999 | Punjab | 13,148 | 13,071 | 856 |
| Ambala | 42103099999 | Haryana | 13,162 | 13,119 | 817 |
| Chandigarh | 42105099999 | Chandigarh (UT) | 13,085 | 12,945 | 559 |
| Hisar | 42131099999 | Haryana | 12,984 | 12,697 | 552 |
| Delhi | 42181099999 | Delhi (NCT) | 92,207 | 78,865 | 5,080 |
| Agra | 42260099999 | Uttar Pradesh | 3,649 | 3,216 | 178 |
| Kanpur | 42367099999 | Uttar Pradesh | 2,800 | 2,790 | 122 |
| Lucknow | 42369099999 | Uttar Pradesh | 86,424 | 74,142 | 4,529 |
| Gorakhpur | 42379099999 | Uttar Pradesh | 16,384 | 15,450 | 749 |
| Guwahati | 42410099999 | Assam | 86,660 | 74,572 | 516 |
| Varanasi | 42479099999 | Uttar Pradesh | 78,564 | 66,222 | 4,261 |
| Patna | 42492099999 | Bihar | 92,270 | 78,918 | 2,787 |
| Gaya | 42591099999 | Bihar | 57,984 | 48,057 | 1,509 |

Station reporting is highly uneven: raw station totals range from 2,800 to
92,270. Pooled model fitting and aggregate metrics therefore weight locations
unequally. Observation volume is not a measure of local visibility severity,
geographic coverage, or population exposure. These are station observations,
not city-wide or road-level samples.

## Acquisition and data quality

All 75 requested station-year entries are represented in the acquisition
manifest: 64 were downloaded during the expansion work and 11 valid existing
2024 files were reused. The audit recorded no failed entries, required-column
omissions, or acquisition errors. The last available 2025 observations are
dated August 24; this is incomplete calendar-year coverage, not a failed
download.

Raw source rows can contain multiple valid reports for one station and
timestamp, non-1 measurement quality flags, missing-value sentinels, or values
outside the preprocessing bounds. Preprocessing decodes the documented NOAA
fields, retains measurements with quality flag `1`, applies the recorded
physical bounds, and prefers `FM-15` when multiple valid reports compete for a
station timestamp. The resulting processed file has no missing values and no
duplicate station-timestamp pairs. Raw files are preserved; preprocessing
creates a derivative and does not rewrite NOAA source files.

The raw quality audit covers temperature, dew point, wind speed, visibility,
and sea-level pressure. Across 663,550 raw rows, quality-flag-1 availability
was 99.50% for temperature, 99.38% for dew point, 99.91% for wind speed,
99.93% for visibility, and 24.73% for pressure. Pressure is included in the
quality audit but is not a feature in the cleaned modeling dataset. Detailed
field/sentinel counts and quality-flag distributions are in
[`field_availability_summary.csv`](../reports/winter_expansion/field_availability_summary.csv)
and
[`quality_flag_distribution.csv`](../reports/winter_expansion/quality_flag_distribution.csv).

## Experimental results and interpretation

The selected regressor is HistGradientBoosting, selected by minimum 2024
validation MAE (643.74 m). Its partial-2025 all-station test MAE is 616.67 m;
the test was not used for model selection. A separate low-visibility
classifier uses a recorded 0.10 threshold. Its partial-2025 precision is
0.524, recall is 0.898, F1 is 0.662, ROC-AUC is 0.987, and Brier score is
0.017. Regression-derived threshold metrics and dedicated-classifier metrics
are separate results.

These are retrospective metrics on historical station observations. The
experiment has not been validated on future forecast inputs, roadside
measurements, or observed route conditions. Classifier scores are not
calibrated event, accident, or travel-risk probabilities. Descriptive
correlations do not establish causal weather mechanisms or support safety
recommendations.

## Reproduction

Run commands from the repository root with the existing Python 3.12 virtual
environment. The tested script runner is `python -m runpy`:

```bash
.venv/bin/python -m runpy scripts.download_winter_expansion --years 2021 2022 2023 2024 2025
.venv/bin/python -m runpy scripts.preprocess_winter_expansion
.venv/bin/python -m runpy scripts.prepare_winter_expansion
.venv/bin/python -m runpy scripts.generate_winter_research_manifest
.venv/bin/python -m runpy scripts.eda_winter_expansion
.venv/bin/python -m runpy scripts.generate_winter_expansion_snapshot
.venv/bin/python -m runpy scripts.generate_winter_regression_snapshot
```

The downloader targets the ten expansion stations; the five original stations
are supplied by the existing `data/raw/` dataset. These commands do not train
models. The reports and figures are derived from locally available source
files and generated model-evaluation reports.
