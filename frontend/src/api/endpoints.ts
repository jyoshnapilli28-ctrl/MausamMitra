import { API_CONFIG } from '@/config/env';
import { apiRequest } from './client';
import type {
  JourneyRequest,
  JourneyResponse,
  AnalysisRequest,
  AnalysisResponse,
  HealthResponse,
  LocationSearchResponse,
  ModelInfoResponse,
  PredictionRequest,
  PredictionResponse,
  RootResponse,
  ScenarioComparisonRequest,
  ScenarioComparisonResponse,
  WeatherForecastResponse,
  WeatherRequest,
} from './types';
import {
  validateJourneyResponse,
  validateAnalysisResponse,
  validateHealthResponse,
  validateLocationSearchResponse,
  validateModelInfoResponse,
  validatePredictionResponse,
  validateRootResponse,
  validateScenarioComparisonResponse,
  validateWeatherForecastResponse,
} from './validators';

export interface EndpointOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  baseUrl?: string;
}

/** GET / */
export function getRoot(options?: EndpointOptions): Promise<RootResponse> {
  return apiRequest({
    method: 'GET',
    path: '/',
    signal: options?.signal,
    timeoutMs: options?.timeoutMs ?? API_CONFIG.timeoutMs,
    baseUrl: options?.baseUrl,
    validate: validateRootResponse,
  });
}

/** GET /health */
export function getHealth(options?: EndpointOptions): Promise<HealthResponse> {
  return apiRequest({
    method: 'GET',
    path: '/health',
    signal: options?.signal,
    timeoutMs: options?.timeoutMs ?? API_CONFIG.timeoutMs,
    baseUrl: options?.baseUrl,
    validate: validateHealthResponse,
  });
}

/** GET /api/v1/model/info */
export function getModelInfo(options?: EndpointOptions): Promise<ModelInfoResponse> {
  return apiRequest({
    method: 'GET',
    path: '/api/v1/model/info',
    signal: options?.signal,
    timeoutMs: options?.timeoutMs ?? API_CONFIG.timeoutMs,
    baseUrl: options?.baseUrl,
    validate: validateModelInfoResponse,
  });
}

/** GET /api/v1/locations/search?q=... */
export function searchLocations(
  query: string,
  options?: EndpointOptions
): Promise<LocationSearchResponse> {
  return apiRequest({
    method: 'GET',
    path: '/api/v1/locations/search',
    query: { q: query.trim() },
    signal: options?.signal,
    timeoutMs: options?.timeoutMs ?? API_CONFIG.timeoutMs,
    baseUrl: options?.baseUrl,
    validate: validateLocationSearchResponse,
  });
}

/** POST /api/v1/weather/forecast */
export function fetchWeatherForecast(
  payload: WeatherRequest,
  options?: EndpointOptions
): Promise<WeatherForecastResponse> {
  return apiRequest({
    method: 'POST',
    path: '/api/v1/weather/forecast',
    body: payload,
    signal: options?.signal,
    timeoutMs: options?.timeoutMs ?? (
      payload.include_daily
        ? Math.max(API_CONFIG.timeoutMs, 75000)
        : API_CONFIG.timeoutMs
    ),
    baseUrl: options?.baseUrl,
    validate: validateWeatherForecastResponse,
  });
}

/** POST /api/v1/ml/predict */
export function predictVisibility(
  payload: PredictionRequest,
  options?: EndpointOptions
): Promise<PredictionResponse> {
  return apiRequest({
    method: 'POST',
    path: '/api/v1/ml/predict',
    body: payload,
    signal: options?.signal,
    timeoutMs: options?.timeoutMs ?? API_CONFIG.timeoutMs,
    baseUrl: options?.baseUrl,
    validate: validatePredictionResponse,
  });
}

/** POST /api/v1/analysis (expensive, process-local lock concurrency = 1) */
export function runSpatialAnalysis(
  payload: AnalysisRequest,
  options?: EndpointOptions
): Promise<AnalysisResponse> {
  return apiRequest({
    method: 'POST',
    path: '/api/v1/analysis',
    body: payload,
    signal: options?.signal,
    timeoutMs: options?.timeoutMs ?? API_CONFIG.analysisTimeoutMs,
    baseUrl: options?.baseUrl,
    validate: validateAnalysisResponse,
  });
}

/** POST /api/v1/scenarios/compare (expensive, shares process-local lock concurrency = 1) */
export function compareScenarios(
  payload: ScenarioComparisonRequest,
  options?: EndpointOptions
): Promise<ScenarioComparisonResponse> {
  return apiRequest({
    method: 'POST',
    path: '/api/v1/scenarios/compare',
    body: payload,
    signal: options?.signal,
    timeoutMs: options?.timeoutMs ?? API_CONFIG.analysisTimeoutMs,
    baseUrl: options?.baseUrl,
    validate: validateScenarioComparisonResponse,
  });
}


/** POST /api/v1/journey/plan */
export function planJourney(
  payload: JourneyRequest,
  options?: EndpointOptions
): Promise<JourneyResponse> {
  return apiRequest({
    method: 'POST',
    path: '/api/v1/journey/plan',
    body: payload,
    signal: options?.signal,
    timeoutMs: options?.timeoutMs ??
      Math.max(
        API_CONFIG.timeoutMs,
        payload.include_weather ? 180000 : 60000
      ),
    baseUrl: options?.baseUrl,
    validate: validateJourneyResponse,
  });
}
