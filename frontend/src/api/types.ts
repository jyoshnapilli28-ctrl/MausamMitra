/**
 * Exact TypeScript contracts derived from FrostRoute Python backend source code,
 * docs/openapi.json request schemas, and verified local response samples.
 *
 * OpenAPI leaves 200 response schemas empty ({}); runtime checks in
 * ./validators.ts guard critical response fields before returning data to UI.
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface WeatherRequest extends Coordinates {
  include_daily?: boolean;
  forecast_days?: number;
}

export interface PredictionRequest extends Coordinates {
  temperature_c: number;
  dew_point_c: number;
  wind_speed_ms: number;
  /** Timezone-aware ISO-8601 datetime string (e.g. UTC 'Z' or '+05:30'). */
  timestamp: string;
}

export interface AnalysisRequest {
  origin: Coordinates;
  destination: Coordinates;
  /** Timezone-aware ISO-8601 datetime string within [now - 5m, now + 24h]. */
  reference_time: string;
  interval_km?: number;
}

export interface ScenarioComparisonRequest {
  origin: Coordinates;
  destination: Coordinates;
  /** 2 to 3 distinct timezone-aware ISO-8601 strings within [now, now + 24h]. */
  reference_times: string[];
  interval_km?: number;
}

export interface FastApiValidationErrorItem {
  loc: Array<string | number>;
  msg: string;
  type: string;
  input?: unknown;
  ctx?: Record<string, unknown>;
}

/** GET / */
export interface RootResponse {
  application: string;
  version: string;
  status: string;
  documentation: string;
  health: string;
  experimental: boolean;
}

/** GET /health */
export interface HealthResponse {
  status: string;
  service: string;
  timestamp: string;
}

/** GET /api/v1/model/info */
export interface ModelInfoResponse {
  model_version: string;
  experiment_id?: string;
  regression_model: string;
  classification_model: string;
  selected_regressor?: string;
  features: string[];
  feature_count: number;
  training_years: number[];
  validation_year: number;
  training_samples?: number;
  test_period: {
    start: string;
    end: string;
  };
  dataset?: {
    station_count: number;
    cleaned_observations: number;
    training_observations: number;
    validation_observations: number;
    independent_test_observations: number;
  };
  inference_coverage?: {
    min_latitude: number;
    max_latitude: number;
    min_longitude: number;
    max_longitude: number;
    validated_for_forecasts: boolean;
    validated_for_road_conditions: boolean;
    description: string;
  };
  classification_threshold: number;
  forecast_validated: boolean;
  road_level_validated: boolean;
  disclaimer: string;
}

/** GET /api/v1/locations/search?q=... */
export interface LocationResult {
  name: string;
  display_name: string;
  latitude: number;
  longitude: number;
  type: string | null;
  provider: string;
}

export interface LocationSearchResponse {
  query: string;
  count: number;
  results: LocationResult[];
  attribution: string;
}

/** POST /api/v1/weather/forecast */
export interface ForecastRecord {
  feels_like_c?: number | null;
  precipitation_probability_pct?: number | null;
  precipitation_mm?: number | null;
  rain_mm?: number | null;
  snowfall_cm?: number | null;
  weather_code?: number | null;
  wind_gusts_ms?: number | null;
  cloud_cover_pct?: number | null;
  is_day?: number | null;
  timestamp: string;
  temperature_c: number;
  dew_point_c: number;
  relative_humidity_pct: number;
  wind_speed_ms: number;
  provider_visibility_m: number;
}

export interface DailyForecastRecord {
  date: string;
  weather_code: number | null;
  temperature_max_c: number | null;
  temperature_min_c: number | null;
  feels_like_max_c: number | null;
  feels_like_min_c: number | null;
  daylight_duration_seconds: number | null;
  precipitation_mm: number | null;
  precipitation_probability_max_pct: number | null;
  rain_mm: number | null;
  snowfall_cm: number | null;
  wind_speed_max_ms: number | null;
  wind_gusts_max_ms: number | null;
  uv_index_max: number | null;
  sunrise: string | null;
  sunset: string | null;
}

export interface DailyForecastResponse {
  provider: string;
  timezone: string;
  records_count: number;
  records: DailyForecastRecord[];
}

export interface WeatherForecastResponse {
  daily?: DailyForecastResponse | null;
  daily_status?: 'available' | 'unavailable';

  provider: string;
  requested_latitude: number;
  requested_longitude: number;
  grid_latitude: number;
  grid_longitude: number;
  retrieved_at: string;
  timezone: string;
  records_count: number;
  skipped_records: number;
  records: ForecastRecord[];
}

/** POST /api/v1/ml/predict */
export interface PredictionResponse {
  estimated_visibility_m: number;
  /** Experimental classifier score (NOT a calibrated probability). */
  low_visibility_score: number;
  classification_threshold: number;
  low_visibility_flag: boolean;
  relative_humidity_pct: number;
  timestamp: string;
  model_version: string;
  model_experiment?: string;
  regression_model?: string;
  forecast_validated: boolean;
  road_level_validated: boolean;
  disclaimer: string;
}

/** Shared GeoJSON & spatial exposure types */
export type LonLatTuple = [number, number];

export interface GeoJsonLineString {
  type: 'LineString';
  coordinates: LonLatTuple[];
}

export interface Attribution {
  maps: string;
  routing: string;
  weather: string;
  historical_data: string;
}

export interface ExposureSummary {
  total_samples: number;
  successful_samples: number;
  failed_samples: number;
  coverage_pct: number;
  forecast_validated: boolean;
  road_level_validated: boolean;
  disclaimer: string;
  /** Present only when successful_samples > 0. Never default missing values to 0. */
  mean_provider_visibility_m?: number;
  mean_ml_visibility_m?: number;
  mean_disagreement_m?: number;
  experimental_flag_count?: number;
}

export interface ExposureSample {
  sample_id: number;
  latitude: number;
  longitude: number;
  distance_from_origin_km: number;
  geometry_fraction: number;
  simulated_elapsed_minutes: number;
  simulated_timestamp: string;
  forecast_timestamp: string;
  temperature_c: number;
  relative_humidity_pct: number;
  provider_visibility_m: number;
  ml_visibility_m: number;
  /** Experimental classifier score (NOT a calibrated probability). */
  low_visibility_score: number;
  experimental_flag: boolean;
  absolute_disagreement_m: number;
}

/** Failed samples intentionally contain no coordinates in backend responses. */
export interface SampleFailure {
  sample_id: number;
  error: string;
}

export interface ExposureResult {
  summary: ExposureSummary;
  samples: ExposureSample[];
  failures: SampleFailure[];
}

export interface SkippedRoute {
  route_id: string;
  reason: string;
}

export interface AnalyzedRoute {
  route_id: string;
  distance_km: number;
  duration_minutes: number;
  geometry: GeoJsonLineString;
  original_geometry_points: number;
  sample_count: number;
  sampling_interval_km: number;
  analysis: ExposureResult;
}

export type AnalysisStatus = 'completed' | 'partial';

/** POST /api/v1/analysis */
export interface AnalysisResponse {
  application: string;
  analysis_version: string;
  model_experiment?: string;
  regression_model?: string;
  classification_threshold?: number;
  status: AnalysisStatus;
  reference_time: string;
  generated_at: string;
  available_routes: number;
  analyzed_routes: number;
  total_samples: number;
  successful_samples: number;
  coverage_pct: number;
  routes: AnalyzedRoute[];
  skipped_routes: SkippedRoute[];
  forecast_validated: boolean;
  road_level_validated: boolean;
  traffic_validated: boolean;
  attribution: Attribution;
  disclaimer: string;
}

export interface ScenarioRouteSummary {
  route_id: string;
  distance_km: number;
  duration_minutes: number;
  geometry: GeoJsonLineString;
  sample_count: number;
}

export interface ScenarioEntry {
  scenario_id: string;
  reference_time: string;
  summary: ExposureSummary;
  samples: ExposureSample[];
  failures: SampleFailure[];
}

/** POST /api/v1/scenarios/compare */
export interface ScenarioComparisonResponse {
  application: string;
  model_experiment?: string;
  regression_model?: string;
  classification_threshold?: number;
  status: AnalysisStatus;
  generated_at: string;
  route: ScenarioRouteSummary;
  available_routes: number;
  total_evaluations: number;
  successful_evaluations: number;
  coverage_pct: number;
  scenario_count: number;
  unique_cached_locations: number;
  scenarios: ScenarioEntry[];
  forecast_validated: boolean;
  road_level_validated: boolean;
  traffic_validated: boolean;
  attribution: Attribution;
  disclaimer: string;
}


/** POST /api/v1/journey/plan */

export interface JourneyRequest {
  origin: Coordinates;
  destination: Coordinates;
  departure_time: string;
  include_weather?: boolean;
}


export interface JourneyLocation {
  locality: string | null;
  district: string | null;
  state: string | null;
  geonameid: string | null;
  distance_km: number | null;
  feature_code: string | null;
  display_name: string;
  status: 'available' | 'unavailable';
  approximate: boolean;
  source: string;
}

export interface JourneyGeographySummary {
  provider: string;
  method: string;
  total_samples: number;
  resolved_samples: number;
  state_only_samples: number;
  unavailable_samples: number;
  unique_coordinates: number;
  coverage_pct: number;
  approximate: boolean;
  external_lookup_requests: number;
  disclaimer: string;
}

export interface JourneySample extends Coordinates {
  location?: JourneyLocation;
  sample_id: number;
  distance_from_origin_km: number;
  geometry_fraction: number;
  estimated_elapsed_minutes: number;
  estimated_timestamp: string;
  weather_status: JourneyWeatherStatus;
  forecast?: JourneyForecast;
}

export interface JourneyRoute {
  route_id: string;
  distance_km: number;
  duration_minutes: number;
  geometry: GeoJsonLineString;
  geometry_points: number;
  provider: string;
  traffic_validated: boolean;
  disclaimer: string;
  estimated_departure: string;
  estimated_arrival: string;
  sampling_interval_km: number;
  sample_count: number;
  samples: JourneySample[];
  weather_summary?: JourneyWeatherCoverage;
}

export interface JourneyResponse {
  geography_summary?: JourneyGeographySummary;
  application: string;
  planner_version: string;
  status: 'routes_ready';
  origin: Coordinates;
  destination: Coordinates;
  departure_time: string;
  generated_at: string;
  available_routes: number;
  planned_routes: number;
  total_samples: number;
  routes: JourneyRoute[];
  skipped_routes: SkippedRoute[];
  weather_status: JourneyWeatherStatus;
  weather_summary?: JourneyWeatherSummary;
  ml_status: 'not_requested';
  traffic_validated: boolean;
  road_level_validated: boolean;
  attribution: {
    maps: string;
    routing: string;
    weather?: string;
    localities?: string;
    boundaries?: string;
  };
  disclaimer: string;
}


export type JourneyWeatherStatus =
  | 'not_requested'
  | 'available'
  | 'partial'
  | 'unavailable';

export interface JourneyWeatherValues {
  temperature_c: number | null;
  dew_point_c: number | null;
  relative_humidity_pct: number | null;
  feels_like_c: number | null;
  precipitation_probability_pct: number | null;
  precipitation_mm: number | null;
  rain_mm: number | null;
  snowfall_cm: number | null;
  weather_code: number | null;
  cloud_cover_pct: number | null;
  provider_visibility_m: number | null;
  wind_speed_ms: number | null;
  wind_gusts_ms: number | null;
  is_day: number | null;
}

export interface JourneyForecast {
  status: Exclude<JourneyWeatherStatus, 'not_requested'>;
  forecast_timestamp?: string;
  time_difference_minutes?: number;
  weather?: JourneyWeatherValues;
  missing_fields?: string[];
  reason?: string;
  grid_latitude?: number;
  grid_longitude?: number;
  grid_distance_km?: number;
}

export interface JourneyWeatherCoverage {
  total_samples: number;
  available_samples: number;
  partial_samples: number;
  unavailable_samples: number;
  coverage_pct: number;
}

export interface JourneyWeatherSummary
  extends JourneyWeatherCoverage {
  status: Exclude<JourneyWeatherStatus, 'not_requested'>;
  provider: string;
  retrieved_at: string;
  request_count: number;
  unique_locations: number;
  road_level_validated: boolean;
  disclaimer: string;
}
