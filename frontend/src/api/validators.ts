import { createInvalidResponseError } from './errors';
import type {
  AnalysisResponse,
  AnalyzedRoute,
  Attribution,
  ExposureResult,
  ExposureSample,
  ExposureSummary,
  ForecastRecord,
  GeoJsonLineString,
  HealthResponse,
  LocationResult,
  LocationSearchResponse,
  LonLatTuple,
  ModelInfoResponse,
  PredictionResponse,
  RootResponse,
  SampleFailure,
  ScenarioComparisonResponse,
  ScenarioEntry,
  ScenarioRouteSummary,
  SkippedRoute,
  WeatherForecastResponse,
} from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asObject(value: unknown, label: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw createInvalidResponseError(`Expected object for ${label}`);
  }
  return value;
}

function asString(value: unknown, label: string): string {
  if (typeof value !== 'string') {
    throw createInvalidResponseError(`Expected string for ${label}`);
  }
  return value;
}

function asNullableString(value: unknown, label: string): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') {
    throw createInvalidResponseError(`Expected string or null for ${label}`);
  }
  return value;
}

function asBoolean(value: unknown, label: string): boolean {
  if (typeof value !== 'boolean') {
    throw createInvalidResponseError(`Expected boolean for ${label}`);
  }
  return value;
}

function asFiniteNumber(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw createInvalidResponseError(`Expected finite number for ${label}`);
  }
  return value;
}

function asOptionalFiniteNumber(value: unknown, label: string): number | undefined {
  if (value === undefined || value === null) return undefined;
  return asFiniteNumber(value, label);
}

function asArray(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) {
    throw createInvalidResponseError(`Expected array for ${label}`);
  }
  return value;
}

function validateLineString(value: unknown, label: string): GeoJsonLineString {
  const obj = asObject(value, label);
  if (obj.type !== 'LineString') {
    throw createInvalidResponseError(`Expected GeoJSON LineString for ${label}.type`);
  }
  const coordsRaw = asArray(obj.coordinates, `${label}.coordinates`);
  if (coordsRaw.length < 2) {
    throw createInvalidResponseError(`Expected at least 2 coordinates for ${label}.coordinates`);
  }
  const coordinates: LonLatTuple[] = coordsRaw.map((item, index) => {
    const pair = asArray(item, `${label}.coordinates[${index}]`);
    if (pair.length < 2) {
      throw createInvalidResponseError(`Expected [lon, lat] tuple at ${label}.coordinates[${index}]`);
    }
    const lon = asFiniteNumber(pair[0], `${label}.coordinates[${index}][0]`);
    const lat = asFiniteNumber(pair[1], `${label}.coordinates[${index}][1]`);
    return [lon, lat];
  });
  return { type: 'LineString', coordinates };
}

function validateAttribution(value: unknown, label: string): Attribution {
  const obj = asObject(value, label);
  return {
    maps: asString(obj.maps, `${label}.maps`),
    routing: asString(obj.routing, `${label}.routing`),
    weather: asString(obj.weather, `${label}.weather`),
    historical_data: asString(obj.historical_data, `${label}.historical_data`),
  };
}

export function validateExposureSummary(
  value: unknown,
  label = 'summary'
): ExposureSummary {
  const obj = asObject(value, label);
  const summary: ExposureSummary = {
    total_samples: asFiniteNumber(obj.total_samples, `${label}.total_samples`),
    successful_samples: asFiniteNumber(obj.successful_samples, `${label}.successful_samples`),
    failed_samples: asFiniteNumber(obj.failed_samples, `${label}.failed_samples`),
    coverage_pct: asFiniteNumber(obj.coverage_pct, `${label}.coverage_pct`),
    forecast_validated: asBoolean(obj.forecast_validated, `${label}.forecast_validated`),
    road_level_validated: asBoolean(obj.road_level_validated, `${label}.road_level_validated`),
    disclaimer: asString(obj.disclaimer, `${label}.disclaimer`),
  };

  const meanProvider = asOptionalFiniteNumber(
    obj.mean_provider_visibility_m,
    `${label}.mean_provider_visibility_m`
  );
  const meanMl = asOptionalFiniteNumber(obj.mean_ml_visibility_m, `${label}.mean_ml_visibility_m`);
  const meanDisagreement = asOptionalFiniteNumber(
    obj.mean_disagreement_m,
    `${label}.mean_disagreement_m`
  );
  const flagCount = asOptionalFiniteNumber(
    obj.experimental_flag_count,
    `${label}.experimental_flag_count`
  );

  if (meanProvider !== undefined) summary.mean_provider_visibility_m = meanProvider;
  if (meanMl !== undefined) summary.mean_ml_visibility_m = meanMl;
  if (meanDisagreement !== undefined) summary.mean_disagreement_m = meanDisagreement;
  if (flagCount !== undefined) summary.experimental_flag_count = flagCount;

  return summary;
}

function validateExposureSample(value: unknown, label: string): ExposureSample {
  const obj = asObject(value, label);
  return {
    sample_id: asFiniteNumber(obj.sample_id, `${label}.sample_id`),
    latitude: asFiniteNumber(obj.latitude, `${label}.latitude`),
    longitude: asFiniteNumber(obj.longitude, `${label}.longitude`),
    distance_from_origin_km: asFiniteNumber(
      obj.distance_from_origin_km,
      `${label}.distance_from_origin_km`
    ),
    geometry_fraction: asFiniteNumber(obj.geometry_fraction, `${label}.geometry_fraction`),
    simulated_elapsed_minutes: asFiniteNumber(
      obj.simulated_elapsed_minutes,
      `${label}.simulated_elapsed_minutes`
    ),
    simulated_timestamp: asString(obj.simulated_timestamp, `${label}.simulated_timestamp`),
    forecast_timestamp: asString(obj.forecast_timestamp, `${label}.forecast_timestamp`),
    temperature_c: asFiniteNumber(obj.temperature_c, `${label}.temperature_c`),
    relative_humidity_pct: asFiniteNumber(
      obj.relative_humidity_pct,
      `${label}.relative_humidity_pct`
    ),
    provider_visibility_m: asFiniteNumber(
      obj.provider_visibility_m,
      `${label}.provider_visibility_m`
    ),
    ml_visibility_m: asFiniteNumber(obj.ml_visibility_m, `${label}.ml_visibility_m`),
    low_visibility_score: asFiniteNumber(obj.low_visibility_score, `${label}.low_visibility_score`),
    experimental_flag: asBoolean(obj.experimental_flag, `${label}.experimental_flag`),
    absolute_disagreement_m: asFiniteNumber(
      obj.absolute_disagreement_m,
      `${label}.absolute_disagreement_m`
    ),
  };
}

function validateSampleFailure(value: unknown, label: string): SampleFailure {
  const obj = asObject(value, label);
  return {
    sample_id: asFiniteNumber(obj.sample_id, `${label}.sample_id`),
    error: asString(obj.error, `${label}.error`),
  };
}

function validateExposureResult(value: unknown, label: string): ExposureResult {
  const obj = asObject(value, label);
  return {
    summary: validateExposureSummary(obj.summary, `${label}.summary`),
    samples: asArray(obj.samples, `${label}.samples`).map((item, idx) =>
      validateExposureSample(item, `${label}.samples[${idx}]`)
    ),
    failures: asArray(obj.failures, `${label}.failures`).map((item, idx) =>
      validateSampleFailure(item, `${label}.failures[${idx}]`)
    ),
  };
}

function validateStatus(value: unknown, label: string): 'completed' | 'partial' {
  if (value === 'completed' || value === 'partial') return value;
  throw createInvalidResponseError(`Expected "completed" or "partial" for ${label}`);
}

export function validateRootResponse(data: unknown): RootResponse {
  const obj = asObject(data, 'root');
  return {
    application: asString(obj.application, 'application'),
    version: asString(obj.version, 'version'),
    status: asString(obj.status, 'status'),
    documentation: asString(obj.documentation, 'documentation'),
    health: asString(obj.health, 'health'),
    experimental: asBoolean(obj.experimental, 'experimental'),
  };
}

export function validateHealthResponse(data: unknown): HealthResponse {
  const obj = asObject(data, 'health');
  return {
    status: asString(obj.status, 'status'),
    service: asString(obj.service, 'service'),
    timestamp: asString(obj.timestamp, 'timestamp'),
  };
}

export function validateModelInfoResponse(data: unknown): ModelInfoResponse {
  const obj = asObject(data, 'modelInfo');
  const testPeriodObj = asObject(obj.test_period, 'test_period');
  const features = asArray(obj.features, 'features').map((f, i) => asString(f, `features[${i}]`));
  const trainingYears = asArray(obj.training_years, 'training_years').map((y, i) =>
    asFiniteNumber(y, `training_years[${i}]`)
  );

  return {
    model_version: asString(obj.model_version, 'model_version'),
    regression_model: asString(obj.regression_model, 'regression_model'),
    classification_model: asString(obj.classification_model, 'classification_model'),
    features,
    feature_count: asFiniteNumber(obj.feature_count, 'feature_count'),
    training_years: trainingYears,
    validation_year: asFiniteNumber(obj.validation_year, 'validation_year'),
    test_period: {
      start: asString(testPeriodObj.start, 'test_period.start'),
      end: asString(testPeriodObj.end, 'test_period.end'),
    },
    classification_threshold: asFiniteNumber(
      obj.classification_threshold,
      'classification_threshold'
    ),
    forecast_validated: asBoolean(obj.forecast_validated, 'forecast_validated'),
    road_level_validated: asBoolean(obj.road_level_validated, 'road_level_validated'),
    disclaimer: asString(obj.disclaimer, 'disclaimer'),
  };
}

export function validateLocationSearchResponse(data: unknown): LocationSearchResponse {
  const obj = asObject(data, 'locationSearch');
  const results: LocationResult[] = asArray(obj.results, 'results').map((item, idx) => {
    const entry = asObject(item, `results[${idx}]`);
    return {
      name: asString(entry.name, `results[${idx}].name`),
      display_name: asString(entry.display_name, `results[${idx}].display_name`),
      latitude: asFiniteNumber(entry.latitude, `results[${idx}].latitude`),
      longitude: asFiniteNumber(entry.longitude, `results[${idx}].longitude`),
      type: asNullableString(entry.type, `results[${idx}].type`),
      provider: asString(entry.provider, `results[${idx}].provider`),
    };
  });

  return {
    query: asString(obj.query, 'query'),
    count: asFiniteNumber(obj.count, 'count'),
    results,
    attribution: asString(obj.attribution, 'attribution'),
  };
}


/**
 * Optional provider fields must not invalidate
 * otherwise usable core weather records.
 */
function optionalWeatherNumber(
  value: unknown,
  min = -Infinity,
  max = Infinity
): number | null {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  ) {
    return null;
  }

  return value;
}

function optionalWeatherCode(value: unknown): number | null {
  const code = optionalWeatherNumber(value);

  const validCodes = [
    0, 1, 2, 3, 45, 48, 51, 53, 55,
    56, 57, 61, 63, 65, 66, 67, 71,
    73, 75, 77, 80, 81, 82, 85, 86,
    95, 96, 99
  ];

  return code !== null && validCodes.includes(code)
    ? code
    : null;
}


function optionalSolarTime(
  value: unknown,
  date: string
): string | null {
  if (
    typeof value !== 'string' ||
    !value.startsWith(date + 'T') ||
    !value.endsWith('+05:30') ||
    !Number.isFinite(Date.parse(value))
  ) {
    return null;
  }

  return value;
}

function validateDailyForecast(
  value: unknown
): WeatherForecastResponse['daily'] {
  if (value == null) return null;

  try {
    const daily = asObject(value, 'daily');

    if (
      daily.timezone !== 'Asia/Kolkata' ||
      typeof daily.provider !== 'string' ||
      !Array.isArray(daily.records) ||
      daily.records.length < 1 ||
      daily.records.length > 7 ||
      daily.records_count !== daily.records.length
    ) {
      return null;
    }

    const records = daily.records.map((item, index) => {
      const entry = asObject(item, `daily.records[${index}]`);

      const date = asString(entry.date, 'daily.date');

      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date
      ) {
        throw new Error('Invalid daily forecast date');
      }

      let min = optionalWeatherNumber(entry.temperature_min_c);
      let max = optionalWeatherNumber(entry.temperature_max_c);

      if (min !== null && max !== null && min > max) {
        min = null;
        max = null;
      }

      return {
        date,
        weather_code: optionalWeatherCode(entry.weather_code),
        temperature_min_c: min,
        temperature_max_c: max,
        feels_like_max_c: optionalWeatherNumber(entry.feels_like_max_c),
        feels_like_min_c: optionalWeatherNumber(entry.feels_like_min_c),
        daylight_duration_seconds: optionalWeatherNumber(
          entry.daylight_duration_seconds, 0, 86400
        ),
        precipitation_mm: optionalWeatherNumber(
          entry.precipitation_mm, 0
        ),
        precipitation_probability_max_pct: optionalWeatherNumber(
          entry.precipitation_probability_max_pct, 0, 100
        ),
        rain_mm: optionalWeatherNumber(entry.rain_mm, 0),
        snowfall_cm: optionalWeatherNumber(entry.snowfall_cm, 0),
        wind_speed_max_ms: optionalWeatherNumber(
          entry.wind_speed_max_ms, 0
        ),
        wind_gusts_max_ms: optionalWeatherNumber(
          entry.wind_gusts_max_ms, 0
        ),
        uv_index_max: optionalWeatherNumber(entry.uv_index_max, 0),
        sunrise: optionalSolarTime(entry.sunrise, date),
        sunset: optionalSolarTime(entry.sunset, date),
      };
    });

    for (let i = 1; i < records.length; i++) {
      const current = records[i];
      const previous = records[i - 1];

      if (!current || !previous) {
        return null;
      }

      if (
        Date.parse(current.date) -
        Date.parse(previous.date) !== 86400000
      ) {
        return null;
      }
    }

    return {
      provider: daily.provider,
      timezone: 'Asia/Kolkata',
      records_count: records.length,
      records,
    };

  } catch {
    return null;
  }
}

export function validateWeatherForecastResponse(data: unknown): WeatherForecastResponse {
  const obj = asObject(data, 'weatherForecast');
  const records: ForecastRecord[] = asArray(obj.records, 'records').map((item, idx) => {
    const entry = asObject(item, `records[${idx}]`);
    return {
      feels_like_c: optionalWeatherNumber(entry.feels_like_c),
      precipitation_probability_pct: optionalWeatherNumber(
        entry.precipitation_probability_pct, 0, 100
      ),
      precipitation_mm: optionalWeatherNumber(entry.precipitation_mm, 0),
      rain_mm: optionalWeatherNumber(entry.rain_mm, 0),
      snowfall_cm: optionalWeatherNumber(entry.snowfall_cm, 0),
      weather_code: optionalWeatherCode(entry.weather_code),
      wind_gusts_ms: optionalWeatherNumber(entry.wind_gusts_ms, 0),
      cloud_cover_pct: optionalWeatherNumber(entry.cloud_cover_pct, 0, 100),
      is_day: entry.is_day === 0 || entry.is_day === 1
        ? entry.is_day
        : null,
      timestamp: asString(entry.timestamp, `records[${idx}].timestamp`),
      temperature_c: asFiniteNumber(entry.temperature_c, `records[${idx}].temperature_c`),
      dew_point_c: asFiniteNumber(entry.dew_point_c, `records[${idx}].dew_point_c`),
      relative_humidity_pct: asFiniteNumber(
        entry.relative_humidity_pct,
        `records[${idx}].relative_humidity_pct`
      ),
      wind_speed_ms: asFiniteNumber(entry.wind_speed_ms, `records[${idx}].wind_speed_ms`),
      provider_visibility_m: asFiniteNumber(
        entry.provider_visibility_m,
        `records[${idx}].provider_visibility_m`
      ),
    };
  });

  const daily = validateDailyForecast(obj.daily);

  const dailyRequested =
    'daily' in obj || 'daily_status' in obj;

  return {
    ...(dailyRequested
      ? {
          daily: obj.daily_status === 'unavailable'
            ? null
            : daily,
          daily_status:
            daily && obj.daily_status !== 'unavailable'
              ? 'available' as const
              : 'unavailable' as const,
        }
      : {}),
    provider: asString(obj.provider, 'provider'),
    requested_latitude: asFiniteNumber(obj.requested_latitude, 'requested_latitude'),
    requested_longitude: asFiniteNumber(obj.requested_longitude, 'requested_longitude'),
    grid_latitude: asFiniteNumber(obj.grid_latitude, 'grid_latitude'),
    grid_longitude: asFiniteNumber(obj.grid_longitude, 'grid_longitude'),
    retrieved_at: asString(obj.retrieved_at, 'retrieved_at'),
    timezone: asString(obj.timezone, 'timezone'),
    records_count: asFiniteNumber(obj.records_count, 'records_count'),
    skipped_records: asFiniteNumber(obj.skipped_records, 'skipped_records'),
    records,
  };
}

export function validatePredictionResponse(data: unknown): PredictionResponse {
  const obj = asObject(data, 'prediction');
  return {
    estimated_visibility_m: asFiniteNumber(obj.estimated_visibility_m, 'estimated_visibility_m'),
    low_visibility_score: asFiniteNumber(obj.low_visibility_score, 'low_visibility_score'),
    classification_threshold: asFiniteNumber(
      obj.classification_threshold,
      'classification_threshold'
    ),
    low_visibility_flag: asBoolean(obj.low_visibility_flag, 'low_visibility_flag'),
    relative_humidity_pct: asFiniteNumber(obj.relative_humidity_pct, 'relative_humidity_pct'),
    timestamp: asString(obj.timestamp, 'timestamp'),
    model_version: asString(obj.model_version, 'model_version'),
    forecast_validated: asBoolean(obj.forecast_validated, 'forecast_validated'),
    road_level_validated: asBoolean(obj.road_level_validated, 'road_level_validated'),
    disclaimer: asString(obj.disclaimer, 'disclaimer'),
  };
}

export function validateAnalysisResponse(data: unknown): AnalysisResponse {
  const obj = asObject(data, 'analysis');
  const routes: AnalyzedRoute[] = asArray(obj.routes, 'routes').map((item, idx) => {
    const entry = asObject(item, `routes[${idx}]`);
    return {
      route_id: asString(entry.route_id, `routes[${idx}].route_id`),
      distance_km: asFiniteNumber(entry.distance_km, `routes[${idx}].distance_km`),
      duration_minutes: asFiniteNumber(entry.duration_minutes, `routes[${idx}].duration_minutes`),
      geometry: validateLineString(entry.geometry, `routes[${idx}].geometry`),
      original_geometry_points: asFiniteNumber(
        entry.original_geometry_points,
        `routes[${idx}].original_geometry_points`
      ),
      sample_count: asFiniteNumber(entry.sample_count, `routes[${idx}].sample_count`),
      sampling_interval_km: asFiniteNumber(
        entry.sampling_interval_km,
        `routes[${idx}].sampling_interval_km`
      ),
      analysis: validateExposureResult(entry.analysis, `routes[${idx}].analysis`),
    };
  });

  const skippedRoutes: SkippedRoute[] = asArray(obj.skipped_routes, 'skipped_routes').map(
    (item, idx) => {
      const entry = asObject(item, `skipped_routes[${idx}]`);
      return {
        route_id: asString(entry.route_id, `skipped_routes[${idx}].route_id`),
        reason: asString(entry.reason, `skipped_routes[${idx}].reason`),
      };
    }
  );

  return {
    application: asString(obj.application, 'application'),
    analysis_version: asString(obj.analysis_version, 'analysis_version'),
    status: validateStatus(obj.status, 'status'),
    reference_time: asString(obj.reference_time, 'reference_time'),
    generated_at: asString(obj.generated_at, 'generated_at'),
    available_routes: asFiniteNumber(obj.available_routes, 'available_routes'),
    analyzed_routes: asFiniteNumber(obj.analyzed_routes, 'analyzed_routes'),
    total_samples: asFiniteNumber(obj.total_samples, 'total_samples'),
    successful_samples: asFiniteNumber(obj.successful_samples, 'successful_samples'),
    coverage_pct: asFiniteNumber(obj.coverage_pct, 'coverage_pct'),
    routes,
    skipped_routes: skippedRoutes,
    forecast_validated: asBoolean(obj.forecast_validated, 'forecast_validated'),
    road_level_validated: asBoolean(obj.road_level_validated, 'road_level_validated'),
    traffic_validated: asBoolean(obj.traffic_validated, 'traffic_validated'),
    attribution: validateAttribution(obj.attribution, 'attribution'),
    disclaimer: asString(obj.disclaimer, 'disclaimer'),
  };
}

export function validateScenarioComparisonResponse(data: unknown): ScenarioComparisonResponse {
  const obj = asObject(data, 'scenarioComparison');
  const routeObj = asObject(obj.route, 'route');
  const route: ScenarioRouteSummary = {
    route_id: asString(routeObj.route_id, 'route.route_id'),
    distance_km: asFiniteNumber(routeObj.distance_km, 'route.distance_km'),
    duration_minutes: asFiniteNumber(routeObj.duration_minutes, 'route.duration_minutes'),
    geometry: validateLineString(routeObj.geometry, 'route.geometry'),
    sample_count: asFiniteNumber(routeObj.sample_count, 'route.sample_count'),
  };

  const scenarios: ScenarioEntry[] = asArray(obj.scenarios, 'scenarios').map((item, idx) => {
    const entry = asObject(item, `scenarios[${idx}]`);
    return {
      scenario_id: asString(entry.scenario_id, `scenarios[${idx}].scenario_id`),
      reference_time: asString(entry.reference_time, `scenarios[${idx}].reference_time`),
      summary: validateExposureSummary(entry.summary, `scenarios[${idx}].summary`),
      samples: asArray(entry.samples, `scenarios[${idx}].samples`).map((sample, sIdx) =>
        validateExposureSample(sample, `scenarios[${idx}].samples[${sIdx}]`)
      ),
      failures: asArray(entry.failures, `scenarios[${idx}].failures`).map((failure, fIdx) =>
        validateSampleFailure(failure, `scenarios[${idx}].failures[${fIdx}]`)
      ),
    };
  });

  return {
    application: asString(obj.application, 'application'),
    status: validateStatus(obj.status, 'status'),
    generated_at: asString(obj.generated_at, 'generated_at'),
    route,
    available_routes: asFiniteNumber(obj.available_routes, 'available_routes'),
    total_evaluations: asFiniteNumber(obj.total_evaluations, 'total_evaluations'),
    successful_evaluations: asFiniteNumber(obj.successful_evaluations, 'successful_evaluations'),
    coverage_pct: asFiniteNumber(obj.coverage_pct, 'coverage_pct'),
    scenario_count: asFiniteNumber(obj.scenario_count, 'scenario_count'),
    unique_cached_locations: asFiniteNumber(
      obj.unique_cached_locations,
      'unique_cached_locations'
    ),
    scenarios,
    forecast_validated: asBoolean(obj.forecast_validated, 'forecast_validated'),
    road_level_validated: asBoolean(obj.road_level_validated, 'road_level_validated'),
    traffic_validated: asBoolean(obj.traffic_validated, 'traffic_validated'),
    attribution: validateAttribution(obj.attribution, 'attribution'),
    disclaimer: asString(obj.disclaimer, 'disclaimer'),
  };
}
