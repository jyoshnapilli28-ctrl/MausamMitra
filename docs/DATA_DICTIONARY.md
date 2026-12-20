# Historical Weather Data Dictionary

## Sources and file scope

Raw observations come from [NOAA NCEI Global Hourly](https://www.ncei.noaa.gov/data/global-hourly/access/).
Interpret encoded values and quality flags using NOAA's
[Integrated Surface Data format documentation](https://www.ncei.noaa.gov/pub/data/noaa/isd-format-document.pdf).
The expanded cleaned file is
`data/winter_expansion/processed/weather_combined.csv`; its 18 columns are
listed below. The raw source files and download manifest are retained
separately. Preprocessing does not overwrite raw observations.

## Combined dataset columns

| Column | Type / units | Meaning and processing |
|---|---|---|
| `station` | String | NOAA ISD station identifier. Treat as a string to preserve identifier formatting. |
| `timestamp` | ISO-8601 UTC | Observation date/time parsed from NOAA `DATE`; year partitioning uses this UTC timestamp. |
| `latitude` | Decimal degrees north | Station latitude from the source record. |
| `longitude` | Decimal degrees east | Station longitude from the source record. |
| `temperature_c` | Degrees Celsius | NOAA `TMP` measurement decoded from its documented value/quality encoding and tenths scale; missing sentinel and non-1 quality flags are excluded. |
| `dew_point_c` | Degrees Celsius | NOAA `DEW` measurement decoded from its documented value/quality encoding and tenths scale; missing sentinel and non-1 quality flags are excluded. |
| `wind_speed_ms` | Metres per second | NOAA `WND` speed component decoded from its documented value/quality encoding and tenths scale; missing sentinel and non-1 quality flags are excluded. |
| `visibility_m` | Metres | NOAA `VIS` measurement in metres; missing sentinel and non-1 quality flags are excluded. The low-visibility target is `visibility_m < 1000`. |
| `report_type` | String | NOAA `REPORT_TYPE` retained from the source. When multiple valid reports share a station timestamp, preprocessing prefers `FM-15`. |
| `relative_humidity` | Percent, 0-100 | Derived from temperature and dew point using the Magnus-form saturation-vapour-pressure relation, then clipped to [0, 100]. |
| `dew_point_depression` | Degrees Celsius | Derived as `temperature_c - dew_point_c`. |
| `hour` | Fractional local hour | Hour and minute converted to Asia/Kolkata; range is 0 to less than 24. |
| `month` | Integer, 1-12 | Calendar month in Asia/Kolkata local time. |
| `year` | Integer | Calendar year from the UTC `timestamp`; used for chronological train/validation/test assignment. |
| `hour_sin` | Unitless | `sin(2 * pi * hour / 24)`, representing time of day cyclically. |
| `hour_cos` | Unitless | `cos(2 * pi * hour / 24)`, representing time of day cyclically. |
| `month_sin` | Unitless | `sin(2 * pi * (month - 1) / 12)`, representing month cyclically. |
| `month_cos` | Unitless | `cos(2 * pi * (month - 1) / 12)`, representing month cyclically. |

### Model feature subset

The 11 features supplied to the selected regression model and dedicated
classifier are:

`latitude`, `longitude`, `temperature_c`, `dew_point_c`, `wind_speed_ms`,
`relative_humidity`, `dew_point_depression`, `hour_sin`, `hour_cos`,
`month_sin`, and `month_cos`.

The `station`, `timestamp`, `report_type`, `hour`, `month`, and `year` columns
are retained as identifiers, time/audit values, or derived metadata; they are
not additional model inputs. Sea-level pressure is audited in the raw quality
reports but is not present in the combined modeling file or the 11-feature
model input list.

## Raw NOAA encoding and quality handling

NOAA ISD measurements use documented field-specific encodings, quality
indicators, and missing-value sentinels. Values must be decoded according to
the official ISD format documentation; do not treat encoded strings as plain
measurements. The preprocessing pipeline uses quality flag `1` for the
selected meteorological readings and removes the documented sentinels before
scaling measurements or deriving features. The raw quality audit also reports
other observed quality flags instead of treating them as valid model inputs.

The availability report covers `TMP` (temperature), `DEW` (dew point), `WND`
(wind), `VIS` (visibility), and `SLP` (sea-level pressure). It records
quality-flag counts and sentinel counts per field and station-year. Pressure
availability is materially lower than the other measurements and pressure is
not included in the cleaned model dataset. For actual per-flag counts, use
[`quality_flag_distribution.csv`](../reports/winter_expansion/quality_flag_distribution.csv),
[`field_availability_summary.csv`](../reports/winter_expansion/field_availability_summary.csv),
and [`station_year_quality.csv`](../reports/winter_expansion/station_year_quality.csv).

## Related manifest fields

The download manifest columns are `city`, `station`, `year`, `status`, `rows`,
`first_date`, `last_date`, and `error`. Status distinguishes downloaded files
from validated existing files and failures. The research manifest adds station
coordinates, raw and cleaned observation counts, station-year quality
summaries, data partitions, and experiment metadata. It records the 2025
coverage as partial through 2025-08-24; consumers must not interpret the
independent test as a complete 2025 calendar year.
