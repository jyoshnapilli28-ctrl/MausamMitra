export interface ModelFeatureSpec {
  name: string;
  unit: string;
  source: 'Raw NOAA / Provider' | 'Derived' | 'Cyclical IST Encoding';
  description: string;
}

export const MODEL_FEATURES: ModelFeatureSpec[] = [
  {
    name: 'latitude',
    unit: '°N',
    source: 'Raw NOAA / Provider',
    description: 'Geographic latitude of the weather station or route sample point.',
  },
  {
    name: 'longitude',
    unit: '°E',
    source: 'Raw NOAA / Provider',
    description: 'Geographic longitude of the weather station or route sample point.',
  },
  {
    name: 'temperature_c',
    unit: '°C',
    source: 'Raw NOAA / Provider',
    description: 'Near-surface air temperature (validated within −50 to 60 °C).',
  },
  {
    name: 'dew_point_c',
    unit: '°C',
    source: 'Raw NOAA / Provider',
    description: 'Dew point temperature (validated within −80 to 50 °C, ≤ T + 0.5 °C).',
  },
  {
    name: 'wind_speed_ms',
    unit: 'm/s',
    source: 'Raw NOAA / Provider',
    description: 'Horizontal wind speed (validated within 0 to 100 m/s).',
  },
  {
    name: 'relative_humidity',
    unit: '%',
    source: 'Derived',
    description:
      'Magnus-Tetens approximation from temperature and dew point, clipped to 0–100%.',
  },
  {
    name: 'dew_point_depression',
    unit: '°C',
    source: 'Derived',
    description: 'Spread between air temperature and dew point (T − Td); small spread signals near-saturation.',
  },
  {
    name: 'hour_sin',
    unit: 'unitless',
    source: 'Cyclical IST Encoding',
    description: 'sin(2π · hour_IST / 24) capturing continuous diurnal cycle in Asia/Kolkata.',
  },
  {
    name: 'hour_cos',
    unit: 'unitless',
    source: 'Cyclical IST Encoding',
    description: 'cos(2π · hour_IST / 24) paired with hour_sin to avoid midnight discontinuity.',
  },
  {
    name: 'month_sin',
    unit: 'unitless',
    source: 'Cyclical IST Encoding',
    description: 'sin(2π · (month_IST − 1) / 12) capturing annual seasonality in Asia/Kolkata.',
  },
  {
    name: 'month_cos',
    unit: 'unitless',
    source: 'Cyclical IST Encoding',
    description: 'cos(2π · (month_IST − 1) / 12) paired with month_sin to avoid December–January jump.',
  },
];

export interface PreprocessingStep {
  step: number;
  title: string;
  detail: string;
}

export const PREPROCESSING_STEPS: PreprocessingStep[] = [
  {
    step: 1,
    title: 'NOAA historical data collection',
    detail:
      'Downloaded 25 yearly CSV files from NOAA Global Hourly across 5 Northern India stations (2021–2025), reading STATION, DATE, REPORT_TYPE, LATITUDE, LONGITUDE, TMP, DEW, WND, and VIS.',
  },
  {
    step: 2,
    title: 'Quality flag filtering',
    detail:
      'Decoded comma-delimited NOAA fields and retained only observations with quality flag "1" (passed NOAA quality checks).',
  },
  {
    step: 3,
    title: 'Missing sentinel removal',
    detail:
      'Converted NOAA missing sentinels (9999 for TMP/DEW/WND scaled by 10; 999999 for VIS) to missing values and dropped incomplete rows.',
  },
  {
    step: 4,
    title: 'Physical range validation',
    detail:
      'Enforced bounds: temperature −50..60 °C, dew point −80..50 °C, wind speed 0..100 m/s, visibility 0..160,000 m, valid lat/lon, and dew point ≤ temperature + 0.5 °C.',
  },
  {
    step: 5,
    title: 'Duplicate timestamp resolution',
    detail:
      'Sorted stably by timestamp and report priority, preferring METAR (FM-15) reports over synoptic (FM-12) reports when duplicate station-timestamp pairs existed.',
  },
  {
    step: 6,
    title: 'Feature engineering',
    detail:
      'Computed relative humidity via Magnus-Tetens formula (clipped 0–100%), dew-point depression (T − Td), and cyclical sine/cosine encodings of IST hour and month.',
  },
  {
    step: 7,
    title: 'Chronological dataset splitting',
    detail:
      'Partitioned strictly by calendar year to prevent temporal leakage: Training (2021–2023), Validation (2024), and Independent Test (Jan 1–Aug 24, 2025).',
  },
];

export interface EdaFigureSpec {
  id: string;
  src: string;
  sourcePath: string;
  title: string;
  caption: string;
}

export const EDA_FIGURES: EdaFigureSpec[] = [
  {
    id: 'vis-dist',
    src: '/figures/01_visibility_distribution.png',
    sourcePath: 'reports/figures/01_visibility_distribution.png',
    title: 'Visibility Distribution',
    caption:
      'Empirical distribution of cleaned historical visibility measurements across the five pilot stations (2021–2025).',
  },
  {
    id: 'monthly-vis',
    src: '/figures/02_monthly_visibility.png',
    sourcePath: 'reports/figures/02_monthly_visibility.png',
    title: 'Monthly Visibility',
    caption:
      'Seasonal variation in historical airport-station visibility across calendar months, highlighting winter lows.',
  },
  {
    id: 'hourly-vis',
    src: '/figures/03_hourly_visibility.png',
    sourcePath: 'reports/figures/03_hourly_visibility.png',
    title: 'Hourly Visibility',
    caption:
      'Diurnal visibility profile across IST hours showing reduced visibility during late-night and early-morning periods.',
  },
  {
    id: 'corr-heatmap',
    src: '/figures/04_correlation_heatmap.png',
    sourcePath: 'reports/figures/04_correlation_heatmap.png',
    title: 'Correlation Heatmap',
    caption:
      'Pairwise Pearson correlations among temperature, dew point, wind speed, relative humidity, dew-point depression, and visibility.',
  },
  {
    id: 'humidity-vis',
    src: '/figures/05_humidity_visibility.png',
    sourcePath: 'reports/figures/05_humidity_visibility.png',
    title: 'Humidity vs Visibility',
    caption:
      'Joint relationship between derived relative humidity and recorded NOAA visibility measurements.',
  },
  {
    id: 'monthly-low-vis',
    src: '/figures/06_monthly_low_visibility.png',
    sourcePath: 'reports/figures/06_monthly_low_visibility.png',
    title: 'Monthly Low-Visibility Frequency',
    caption:
      'Proportion of historical observations below the 1,000 m low-visibility threshold by calendar month.',
  },
];

export const WINTER_EDA_FIGURES: EdaFigureSpec[] = [
  {
    id: 'expanded-station-representation',
    src: '/figures/winter-expansion/station_representation.png',
    sourcePath: 'reports/winter_expansion/figures/station_representation.png',
    title: 'Station Representation',
    caption:
      'Raw and cleaned observation counts for all 15 NOAA stations. Reporting volume is unequal and must not be interpreted as visibility severity.',
  },
  {
    id: 'expanded-observations-by-year',
    src: '/figures/winter-expansion/observations_by_year.png',
    sourcePath: 'reports/winter_expansion/figures/observations_by_year.png',
    title: 'Observations by Year',
    caption:
      'Raw and cleaned counts by chronological split. The 2025 independent test data ends August 24 and is not a complete calendar year.',
  },
  {
    id: 'expanded-visibility-distribution',
    src: '/figures/winter-expansion/visibility_distribution.png',
    sourcePath: 'reports/winter_expansion/figures/visibility_distribution.png',
    title: 'Visibility Distribution',
    caption:
      'Cleaned station visibility measurements across the full combined dataset; observations do not constitute a city-wide sample.',
  },
  {
    id: 'expanded-low-visibility-frequency',
    src: '/figures/winter-expansion/low_visibility_by_city.png',
    sourcePath: 'reports/winter_expansion/figures/low_visibility_by_city.png',
    title: 'Station-Level Low-Visibility Frequency',
    caption:
      'Within-station proportion of cleaned reports below 1,000 m, shown with the station city labels. This is not a city-wide fog severity estimate.',
  },
  {
    id: 'expanded-monthly-visibility',
    src: '/figures/winter-expansion/monthly_visibility_heatmap.png',
    sourcePath: 'reports/winter_expansion/figures/monthly_visibility_heatmap.png',
    title: 'Monthly Visibility by Station City',
    caption:
      'Median visibility for each station city and calendar month using all available cleaned years.',
  },
  {
    id: 'expanded-hourly-visibility',
    src: '/figures/winter-expansion/hourly_visibility.png',
    sourcePath: 'reports/winter_expansion/figures/hourly_visibility.png',
    title: 'Hourly Visibility',
    caption:
      'Pooled median visibility by local hour (IST); unequal reporting volume means this is an observation-weighted profile.',
  },
  {
    id: 'expanded-temperature-dew-point',
    src: '/figures/winter-expansion/temperature_dew_point.png',
    sourcePath: 'reports/winter_expansion/figures/temperature_dew_point.png',
    title: 'Temperature and Dew Point',
    caption:
      'Sampled cleaned measurements coloured by observed visibility. Associations are descriptive and do not establish causal mechanisms.',
  },
  {
    id: 'expanded-humidity-visibility',
    src: '/figures/winter-expansion/humidity_visibility.png',
    sourcePath: 'reports/winter_expansion/figures/humidity_visibility.png',
    title: 'Relative Humidity and Visibility',
    caption:
      'Derived relative humidity compared with reported visibility. Station reporting frequencies differ, and the pattern is not causal evidence.',
  },
  {
    id: 'expanded-wind-visibility',
    src: '/figures/winter-expansion/wind_visibility.png',
    sourcePath: 'reports/winter_expansion/figures/wind_visibility.png',
    title: 'Wind Speed and Visibility',
    caption:
      'Median visibility across observed wind-speed bins. Counts and underlying station mix are provided in the reproducible report.',
  },
  {
    id: 'expanded-feature-correlations',
    src: '/figures/winter-expansion/feature_correlations.png',
    sourcePath: 'reports/winter_expansion/figures/feature_correlations.png',
    title: 'Feature Correlations',
    caption:
      'Pairwise Pearson correlations for the combined cleaned observations. Correlation is descriptive and does not establish causality.',
  },
  {
    id: 'expanded-raw-cleaned-retention',
    src: '/figures/winter-expansion/raw_cleaned_by_year.png',
    sourcePath: 'reports/winter_expansion/figures/raw_cleaned_by_year.png',
    title: 'Raw and Cleaned Counts by Year',
    caption:
      'Raw inputs compared with retained cleaned observations for each year.',
  },
  {
    id: 'expanded-station-split',
    src: '/figures/winter-expansion/split_by_station.png',
    sourcePath: 'reports/winter_expansion/figures/split_by_station.png',
    title: 'Train, Validation, and Test by Station',
    caption:
      'Per-station sample counts across the chronological training, validation, and partial-2025 test partitions.',
  },
  {
    id: 'expanded-quality-availability',
    src: '/figures/winter-expansion/quality_availability.png',
    sourcePath: 'reports/winter_expansion/figures/quality_availability.png',
    title: 'Measurement Availability after NOAA QC',
    caption:
      'Percentage of raw field reports retained with quality flag 1. Encoded missing sentinels and other quality flags are reported separately.',
  },
];
