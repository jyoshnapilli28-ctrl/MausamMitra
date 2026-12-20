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
  const datasetObj = obj.dataset === undefined ? undefined : asObject(obj.dataset, 'dataset');
  const coverageObj = obj.inference_coverage === undefined
    ? undefined
    : asObject(obj.inference_coverage, 'inference_coverage');
  const features = asArray(obj.features, 'features').map((f, i) => asString(f, `features[${i}]`));
  const trainingYears = asArray(obj.training_years, 'training_years').map((y, i) =>
    asFiniteNumber(y, `training_years[${i}]`)
  );

  return {
    model_version: asString(obj.model_version, 'model_version'),
    ...(obj.experiment_id === undefined
      ? {}
      : { experiment_id: asString(obj.experiment_id, 'experiment_id') }),
    regression_model: asString(obj.regression_model, 'regression_model'),
    classification_model: asString(obj.classification_model, 'classification_model'),
    ...(obj.selected_regressor === undefined
      ? {}
      : { selected_regressor: asString(obj.selected_regressor, 'selected_regressor') }),
    features,
    feature_count: asFiniteNumber(obj.feature_count, 'feature_count'),
    training_years: trainingYears,
    validation_year: asFiniteNumber(obj.validation_year, 'validation_year'),
    ...(obj.training_samples === undefined
      ? {}
      : { training_samples: asFiniteNumber(obj.training_samples, 'training_samples') }),
    test_period: {
      start: asString(testPeriodObj.start, 'test_period.start'),
      end: asString(testPeriodObj.end, 'test_period.end'),
    },
    ...(datasetObj === undefined
      ? {}
      : {
          dataset: {
            station_count: asFiniteNumber(datasetObj.station_count, 'dataset.station_count'),
            cleaned_observations: asFiniteNumber(
              datasetObj.cleaned_observations,
              'dataset.cleaned_observations'
            ),
            training_observations: asFiniteNumber(
              datasetObj.training_observations,
              'dataset.training_observations'
            ),
            validation_observations: asFiniteNumber(
              datasetObj.validation_observations,
              'dataset.validation_observations'
            ),
            independent_test_observations: asFiniteNumber(
              datasetObj.independent_test_observations,
              'dataset.independent_test_observations'
            ),
          },
        }),
    ...(coverageObj === undefined
      ? {}
      : {
          inference_coverage: {
            min_latitude: asFiniteNumber(
              coverageObj.min_latitude,
              'inference_coverage.min_latitude'
            ),
            max_latitude: asFiniteNumber(
              coverageObj.max_latitude,
              'inference_coverage.max_latitude'
            ),
            min_longitude: asFiniteNumber(
              coverageObj.min_longitude,
              'inference_coverage.min_longitude'
            ),
            max_longitude: asFiniteNumber(
              coverageObj.max_longitude,
              'inference_coverage.max_longitude'
            ),
            validated_for_forecasts: asBoolean(
              coverageObj.validated_for_forecasts,
              'inference_coverage.validated_for_forecasts'
            ),
            validated_for_road_conditions: asBoolean(
              coverageObj.validated_for_road_conditions,
              'inference_coverage.validated_for_road_conditions'
            ),
            description: asString(
              coverageObj.description,
              'inference_coverage.description'
            ),
          },
        }),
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
    ...(obj.model_experiment === undefined
      ? {}
      : { model_experiment: asString(obj.model_experiment, 'model_experiment') }),
    ...(obj.regression_model === undefined
      ? {}
      : { regression_model: asString(obj.regression_model, 'regression_model') }),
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
    ...(obj.model_experiment === undefined
      ? {}
      : { model_experiment: asString(obj.model_experiment, 'model_experiment') }),
    ...(obj.regression_model === undefined
      ? {}
      : { regression_model: asString(obj.regression_model, 'regression_model') }),
    ...(obj.classification_threshold === undefined
      ? {}
      : {
          classification_threshold: asFiniteNumber(
            obj.classification_threshold,
            'classification_threshold'
          ),
        }),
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
    ...(obj.model_experiment === undefined
      ? {}
      : { model_experiment: asString(obj.model_experiment, 'model_experiment') }),
    ...(obj.regression_model === undefined
      ? {}
      : { regression_model: asString(obj.regression_model, 'regression_model') }),
    ...(obj.classification_threshold === undefined
      ? {}
      : {
          classification_threshold: asFiniteNumber(
            obj.classification_threshold,
            'classification_threshold'
          ),
        }),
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


function journeyNumber(
  value: unknown,
  label: string,
  min: number,
  max = Infinity
): number {
  const number = asFiniteNumber(value, label);

  if (number < min || number > max) {
    throw createInvalidResponseError(
      `Invalid range for ${label}`
    );
  }

  return number;
}

function journeyInteger(
  value: unknown,
  label: string,
  min: number,
  max = Infinity
): number {
  const number = journeyNumber(value, label, min, max);

  if (!Number.isInteger(number)) {
    throw createInvalidResponseError(
      `Expected integer for ${label}`
    );
  }

  return number;
}

function journeyTimestamp(
  value: unknown,
  label: string
): string {
  const timestamp = asString(value, label);

  if (
    !/(Z|[+-]\d{2}:\d{2})$/.test(timestamp) ||
    !Number.isFinite(Date.parse(timestamp))
  ) {
    throw createInvalidResponseError(
      `Invalid timestamp for ${label}`
    );
  }

  return timestamp;
}

function journeyCoordinates(
  value: unknown,
  label: string
) {
  const obj = asObject(value, label);

  return {
    latitude: journeyNumber(
      obj.latitude, `${label}.latitude`, -90, 90
    ),
    longitude: journeyNumber(
      obj.longitude, `${label}.longitude`, -180, 180
    ),
  };
}

function journeyNotRequested(
  value: unknown,
  label: string
): 'not_requested' {
  if (value !== 'not_requested') {
    throw createInvalidResponseError(
      `Unexpected status for ${label}`
    );
  }

  return value;
}


function validateJourneyLocation(
  value: unknown
): import('./types').JourneyLocation | undefined {

  if (value === undefined) {
    return undefined;
  }

  const obj = asObject(value, 'journey location');

  const nullableString = (
    value: unknown,
    label: string
  ): string | null => {
    return value === null
      ? null
      : asString(value, label);
  };

  const status = obj.status;

  if (status !== 'available' &&
      status !== 'unavailable') {
    throw createInvalidResponseError(
      'Invalid locality status'
    );
  }

  const locality = nullableString(
    obj.locality, 'locality'
  );

  const distance = obj.distance_km === null
    ? null
    : journeyNumber(
        obj.distance_km,
        'locality distance',
        0,
        25
      );

  if (
    obj.approximate !== true ||
    (status === 'available' &&
      (!locality || distance === null)) ||
    (status === 'unavailable' &&
      (locality !== null || distance !== null))
  ) {
    throw createInvalidResponseError(
      'Inconsistent locality information'
    );
  }

  return {
    locality,
    district: nullableString(
      obj.district, 'district'
    ),
    state: nullableString(
      obj.state, 'state'
    ),
    geonameid: nullableString(
      obj.geonameid, 'geonameid'
    ),
    distance_km: distance,
    feature_code: nullableString(
      obj.feature_code, 'feature_code'
    ),
    display_name: asString(
      obj.display_name, 'display_name'
    ),
    status,
    approximate: true,
    source: asString(obj.source, 'locality source'),
  };
}


function validateJourneyGeographySummary(
  value: unknown,
  samples: import('./types').JourneySample[]
): import('./types').JourneyGeographySummary {

  const obj = asObject(value, 'geography summary');

  const total = journeyInteger(
    obj.total_samples, 'total_samples', 1, 36
  );

  const resolved = journeyInteger(
    obj.resolved_samples, 'resolved_samples', 0, total
  );

  const stateOnly = journeyInteger(
    obj.state_only_samples,
    'state_only_samples', 0, total
  );

  const unavailable = journeyInteger(
    obj.unavailable_samples,
    'unavailable_samples', 0, total
  );

  const coverage = journeyNumber(
    obj.coverage_pct, 'coverage_pct', 0, 100
  );

  if (
    total !== samples.length ||
    samples.some(s => !s.location) ||
    resolved + stateOnly + unavailable !== total ||
    resolved !== samples.filter(
      s => Boolean(s.location?.locality)
    ).length ||
    stateOnly !== samples.filter(
      s => !s.location?.locality &&
           Boolean(s.location?.state)
    ).length ||
    unavailable !== samples.filter(
      s => !s.location?.locality &&
           !s.location?.state
    ).length ||
    Math.abs(coverage - resolved / total * 100)
      > 0.011 ||
    obj.approximate !== true ||
    obj.external_lookup_requests !== 0
  ) {
    throw createInvalidResponseError(
      'Inconsistent geography coverage'
    );
  }

  return {
    provider: asString(obj.provider, 'provider'),
    method: asString(obj.method, 'method'),
    total_samples: total,
    resolved_samples: resolved,
    state_only_samples: stateOnly,
    unavailable_samples: unavailable,
    unique_coordinates: journeyInteger(
      obj.unique_coordinates,
      'unique_coordinates', 1, total
    ),
    coverage_pct: coverage,
    approximate: true,
    external_lookup_requests: 0,
    disclaimer: asString(
      obj.disclaimer, 'geography disclaimer'
    ),
  };
}

export function validateJourneyResponse(
  data: unknown
): import('./types').JourneyResponse {

  const obj = asObject(data, 'journey');

  const weatherStatus = journeyWeatherStatus(
    obj.weather_status
  );

  if (obj.status !== 'routes_ready') {
    throw createInvalidResponseError(
      'Unexpected journey status'
    );
  }

  const routes: import('./types').JourneyRoute[] =
    asArray(obj.routes, 'routes').map((item, index) => {

      const label = `routes[${index}]`;
      const route = asObject(item, label);

      const geometry = validateLineString(
        route.geometry,
        `${label}.geometry`
      );

      for (const [lon, lat] of geometry.coordinates) {
        journeyNumber(lon, 'geometry.longitude', -180, 180);
        journeyNumber(lat, 'geometry.latitude', -90, 90);
      }

      const distance = journeyNumber(
        route.distance_km, 'distance_km', 0.000001, 5000
      );

      const duration = journeyNumber(
        route.duration_minutes, 'duration_minutes', 0.000001
      );

      const departure = journeyTimestamp(
        route.estimated_departure, 'estimated_departure'
      );

      const arrival = journeyTimestamp(
        route.estimated_arrival, 'estimated_arrival'
      );

      const samples = asArray(
        route.samples, `${label}.samples`
      ).map((item, sampleIndex) => {

        const sample = asObject(item, 'sample');

        const sampleWeatherStatus = journeyWeatherStatus(
          sample.weather_status
        );

        const estimatedTimestamp = journeyTimestamp(
          sample.estimated_timestamp,
          `samples[${sampleIndex}].estimated_timestamp`
        );

        const forecast = validateJourneyForecast(
          sample.forecast,
          sampleWeatherStatus,
          estimatedTimestamp
        );

        return {
          ...journeyCoordinates(sample, 'sample'),

          sample_id: journeyInteger(
            sample.sample_id, 'sample_id', 1, 36
          ),

          distance_from_origin_km: journeyNumber(
            sample.distance_from_origin_km,
            'distance_from_origin_km',
            0
          ),

          geometry_fraction: journeyNumber(
            sample.geometry_fraction,
            'geometry_fraction',
            0,
            1
          ),

          estimated_elapsed_minutes: journeyNumber(
            sample.estimated_elapsed_minutes,
            'estimated_elapsed_minutes',
            0,
            duration + 0.01
          ),

          estimated_timestamp: journeyTimestamp(
            sample.estimated_timestamp,
            `samples[${sampleIndex}].estimated_timestamp`
          ),

          weather_status: sampleWeatherStatus,
          ...(forecast ? { forecast } : {}),
          ...(sample.location !== undefined
            ? {
                location: validateJourneyLocation(
                  sample.location
                )!
              }
            : {}),

        };
      });

      const sampleCount = journeyInteger(
        route.sample_count, 'sample_count', 2, 36
      );

      if (
        sampleCount !== samples.length ||
        samples[0]?.geometry_fraction !== 0 ||
        samples[samples.length - 1]?.geometry_fraction !== 1
      ) {
        throw createInvalidResponseError(
          'Invalid journey sample coverage'
        );
      }

      for (let i = 0; i < samples.length; i++) {
        const current = samples[i];
        const previous = samples[i - 1];

        if (!current || current.sample_id !== i + 1) {
          throw createInvalidResponseError(
            'Invalid sample sequence'
          );
        }

        if (
          previous &&
          (
            current.geometry_fraction <
              previous.geometry_fraction ||
            current.distance_from_origin_km <
              previous.distance_from_origin_km ||
            Date.parse(current.estimated_timestamp) <
              Date.parse(previous.estimated_timestamp)
          )
        ) {
          throw createInvalidResponseError(
            'Invalid sample ordering'
          );
        }
      }

      const geometryPoints = journeyInteger(
        route.geometry_points, 'geometry_points', 2
      );

      if (
        geometryPoints !== geometry.coordinates.length ||
        Date.parse(arrival) <= Date.parse(departure)
      ) {
        throw createInvalidResponseError(
          'Invalid route metadata'
        );
      }

      return {
        route_id: asString(route.route_id, 'route_id'),
        distance_km: distance,
        duration_minutes: duration,
        geometry,
        geometry_points: geometryPoints,
        provider: asString(route.provider, 'provider'),
        traffic_validated: asBoolean(
          route.traffic_validated, 'traffic_validated'
        ),
        disclaimer: asString(route.disclaimer, 'disclaimer'),
        estimated_departure: departure,
        estimated_arrival: arrival,
        sampling_interval_km: journeyNumber(
          route.sampling_interval_km,
          'sampling_interval_km',
          20
        ),
        sample_count: sampleCount,
        samples,
        ...(weatherStatus !== 'not_requested'
          ? {
              weather_summary: validateJourneyCoverage(
                route.weather_summary,
                samples
              ),
            }
          : {}),
      };
    });

  const plannedRoutes = journeyInteger(
    obj.planned_routes, 'planned_routes', 1, 3
  );

  const availableRoutes = journeyInteger(
    obj.available_routes, 'available_routes', plannedRoutes
  );

  const totalSamples = journeyInteger(
    obj.total_samples, 'total_samples', 2, 36
  );

  if (
    plannedRoutes !== routes.length ||
    totalSamples !== routes.reduce(
      (sum, route) => sum + route.sample_count, 0
    ) ||
    new Set(routes.map(route => route.route_id)).size
      !== routes.length
  ) {
    throw createInvalidResponseError(
      'Inconsistent journey response totals'
    );
  }

  const attribution = asObject(
    obj.attribution, 'attribution'
  );

  return {
    application: asString(obj.application, 'application'),
    planner_version: asString(
      obj.planner_version, 'planner_version'
    ),
    status: 'routes_ready',
    origin: journeyCoordinates(obj.origin, 'origin'),
    destination: journeyCoordinates(
      obj.destination, 'destination'
    ),
    departure_time: journeyTimestamp(
      obj.departure_time, 'departure_time'
    ),
    generated_at: journeyTimestamp(
      obj.generated_at, 'generated_at'
    ),
    available_routes: availableRoutes,
    planned_routes: plannedRoutes,
    total_samples: totalSamples,
    routes,

    skipped_routes: asArray(
      obj.skipped_routes, 'skipped_routes'
    ).map(item => {
      const skipped = asObject(item, 'skipped_route');

      return {
        route_id: asString(skipped.route_id, 'route_id'),
        reason: asString(skipped.reason, 'reason'),
      };
    }),

    weather_status: weatherStatus,
    ...(obj.geography_summary !== undefined
      ? {
          geography_summary:
            validateJourneyGeographySummary(
              obj.geography_summary,
              routes.flatMap(route => route.samples)
            ),
        }
      : {}),

    ...(weatherStatus !== 'not_requested'
      ? {
          weather_summary: validateJourneyWeatherSummary(
            obj.weather_summary,
            weatherStatus,
            routes.flatMap(route => route.samples)
          ),
        }
      : (() => {
          validateJourneyWeatherSummary(
            obj.weather_summary,
            weatherStatus,
            routes.flatMap(route => route.samples)
          );
          return {};
        })()),

    ml_status: journeyNotRequested(
      obj.ml_status, 'ml_status'
    ),

    traffic_validated: asBoolean(
      obj.traffic_validated, 'traffic_validated'
    ),

    road_level_validated: asBoolean(
      obj.road_level_validated, 'road_level_validated'
    ),

    attribution: {
      maps: asString(attribution.maps, 'attribution.maps'),
      ...(attribution.localities !== undefined
        ? {
            localities: asString(
              attribution.localities,
              'attribution.localities'
            ),
          }
        : {}),
      ...(attribution.boundaries !== undefined
        ? {
            boundaries: asString(
              attribution.boundaries,
              'attribution.boundaries'
            ),
          }
        : {}),

      routing: asString(
        attribution.routing, 'attribution.routing'
      ),
      ...(weatherStatus !== 'not_requested'
        ? {
            weather: asString(
              attribution.weather,
              'attribution.weather'
            ),
          }
        : {}),
    },

    disclaimer: asString(obj.disclaimer, 'disclaimer'),
  };
}

const JOURNEY_WEATHER_LIMITS = {
  temperature_c: [-100, 70],
  dew_point_c: [-100, 70],
  relative_humidity_pct: [0, 100],
  feels_like_c: [-150, 100],
  precipitation_probability_pct: [0, 100],
  precipitation_mm: [0, Infinity],
  rain_mm: [0, Infinity],
  snowfall_cm: [0, Infinity],
  weather_code: [0, 99],
  cloud_cover_pct: [0, 100],
  provider_visibility_m: [0, Infinity],
  wind_speed_ms: [0, Infinity],
  wind_gusts_ms: [0, Infinity],
  is_day: [0, 1],
} as const;

function journeyWeatherStatus(
  value: unknown
): import('./types').JourneyWeatherStatus {
  if (
    value === 'not_requested' ||
    value === 'available' ||
    value === 'partial' ||
    value === 'unavailable'
  ) {
    return value;
  }

  throw createInvalidResponseError(
    'Invalid journey weather status'
  );
}

function validateJourneyWeatherValues(
  value: unknown
): import('./types').JourneyWeatherValues {

  const obj = asObject(value, 'journey weather');
  const result: Record<string, number | null> = {};

  for (const [field, limits] of Object.entries(
    JOURNEY_WEATHER_LIMITS
  )) {

    if (obj[field] === null) {
      result[field] = null;
      continue;
    }

    result[field] = journeyNumber(
      obj[field],
      field,
      limits[0],
      limits[1]
    );
  }

  if (
    result.weather_code !== null &&
    optionalWeatherCode(result.weather_code) === null
  ) {
    throw createInvalidResponseError(
      'Invalid weather condition code'
    );
  }

  if (
    result.is_day !== null &&
    result.is_day !== 0 &&
    result.is_day !== 1
  ) {
    throw createInvalidResponseError(
      'Invalid daylight indicator'
    );
  }

  return result as unknown as
    import('./types').JourneyWeatherValues;
}

function validateJourneyForecast(
  value: unknown,
  expectedStatus: import('./types').JourneyWeatherStatus,
  estimatedTimestamp: string
): import('./types').JourneyForecast | undefined {

  if (expectedStatus === 'not_requested') {
    if (value !== undefined) {
      throw createInvalidResponseError(
        'Unexpected journey forecast'
      );
    }
    return undefined;
  }

  const obj = asObject(value, 'journey forecast');
  const status = journeyWeatherStatus(obj.status);

  if (status !== expectedStatus) {
    throw createInvalidResponseError(
      'Inconsistent forecast status'
    );
  }

  if (status === 'unavailable') {
    return {
      status,
      reason: asString(obj.reason, 'forecast reason'),
    };
  }

  const weather = validateJourneyWeatherValues(
    obj.weather
  );

  const forecastTimestamp = journeyTimestamp(
    obj.forecast_timestamp,
    'forecast_timestamp'
  );

  const difference = journeyNumber(
    obj.time_difference_minutes,
    'time_difference_minutes',
    0,
    30
  );

  const actualDifference = Math.abs(
    Date.parse(forecastTimestamp) -
    Date.parse(estimatedTimestamp)
  ) / 60000;

  if (
    actualDifference > 30.001 ||
    Math.abs(actualDifference - difference) > 0.02
  ) {
    throw createInvalidResponseError(
      'Inconsistent forecast timestamp'
    );
  }

  const missing = Object.entries(weather)
    .filter(([, value]) => value === null)
    .map(([field]) => field);

  const declaredMissing = asArray(
    obj.missing_fields,
    'missing_fields'
  ).map(value => asString(value, 'missing field'));

  if (
    declaredMissing.length !== missing.length ||
    new Set(declaredMissing).size !== missing.length ||
    missing.some(field => !declaredMissing.includes(field))
  ) {
    throw createInvalidResponseError(
      'Inconsistent missing weather fields'
    );
  }

  if (
    (status === 'available' && missing.length !== 0) ||
    (status === 'partial' &&
      (missing.length === 0 ||
       missing.length === Object.keys(weather).length))
  ) {
    throw createInvalidResponseError(
      'Inconsistent weather completeness'
    );
  }

  return {
    status,
    forecast_timestamp: forecastTimestamp,
    time_difference_minutes: difference,
    weather,
    missing_fields: missing,
    grid_latitude: journeyNumber(
      obj.grid_latitude, 'grid_latitude', -90, 90
    ),
    grid_longitude: journeyNumber(
      obj.grid_longitude, 'grid_longitude', -180, 180
    ),
    grid_distance_km: journeyNumber(
      obj.grid_distance_km, 'grid_distance_km', 0, 50
    ),
  };
}

function validateJourneyCoverage(
  value: unknown,
  samples: import('./types').JourneySample[]
): import('./types').JourneyWeatherCoverage {

  const obj = asObject(value, 'weather coverage');

  const total = journeyInteger(
    obj.total_samples, 'total_samples', 1, 36
  );

  const available = journeyInteger(
    obj.available_samples, 'available_samples', 0, total
  );

  const partial = journeyInteger(
    obj.partial_samples, 'partial_samples', 0, total
  );

  const unavailable = journeyInteger(
    obj.unavailable_samples, 'unavailable_samples', 0, total
  );

  const coverage = journeyNumber(
    obj.coverage_pct, 'coverage_pct', 0, 100
  );

  if (
    total !== samples.length ||
    available + partial + unavailable !== total ||
    available !== samples.filter(
      s => s.weather_status === 'available'
    ).length ||
    partial !== samples.filter(
      s => s.weather_status === 'partial'
    ).length ||
    unavailable !== samples.filter(
      s => s.weather_status === 'unavailable'
    ).length ||
    Math.abs(
      coverage - 100 * (available + partial) / total
    ) > 0.011
  ) {
    throw createInvalidResponseError(
      'Inconsistent weather coverage'
    );
  }

  return {
    total_samples: total,
    available_samples: available,
    partial_samples: partial,
    unavailable_samples: unavailable,
    coverage_pct: coverage,
  };
}

function validateJourneyWeatherSummary(
  value: unknown,
  status: import('./types').JourneyWeatherStatus,
  samples: import('./types').JourneySample[]
): import('./types').JourneyWeatherSummary | undefined {

  if (status === 'not_requested') {

    if (
      value !== undefined ||
      samples.some(
        s => s.weather_status !== 'not_requested'
      )
    ) {
      throw createInvalidResponseError(
        'Unexpected weather enrichment'
      );
    }

    return undefined;
  }

  const obj = asObject(value, 'weather summary');

  const coverage = validateJourneyCoverage(
    obj,
    samples
  );

  const expectedStatus =
    coverage.available_samples === coverage.total_samples
      ? 'available'
      : coverage.available_samples +
          coverage.partial_samples > 0
        ? 'partial'
        : 'unavailable';

  if (
    obj.status !== status ||
    status !== expectedStatus
  ) {
    throw createInvalidResponseError(
      'Inconsistent overall weather status'
    );
  }

  const uniqueLocations = journeyInteger(
    obj.unique_locations,
    'unique_locations',
    1,
    coverage.total_samples
  );

  const requestCount = journeyInteger(
    obj.request_count,
    'request_count',
    1,
    obj.provider === 'WeatherAPI.com' ? 39 : 3
  );

  return {
    ...coverage,
    status,
    provider: asString(obj.provider, 'weather provider'),
    retrieved_at: journeyTimestamp(
      obj.retrieved_at, 'retrieved_at'
    ),
    request_count: requestCount,
    unique_locations: uniqueLocations,
    road_level_validated: asBoolean(
      obj.road_level_validated,
      'road_level_validated'
    ),
    disclaimer: asString(
      obj.disclaimer, 'weather disclaimer'
    ),
  };
}
