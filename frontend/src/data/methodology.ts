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
