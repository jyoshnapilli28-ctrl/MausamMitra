import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  compareScenarios,
  getHealth,
  getModelInfo,
  runSpatialAnalysis,
  searchLocations,
} from '@/api/endpoints';
import { ApiError, parseHttpError } from '@/api/errors';
import { validateAnalysisResponse, validateExposureSummary } from '@/api/validators';

function jsonResponse(body: unknown, status = 200, headers?: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('API error parsing', () => {
  it('parses HTTP 422 string detail', () => {
    const err = parseHttpError(422, { detail: 'Outside research station-coordinate envelope' });
    expect(err.kind).toBe('validation');
    expect(err.status).toBe(422);
    expect(err.message).toBe('Outside research station-coordinate envelope');
  });

  it('parses HTTP 422 Pydantic validation error array', () => {
    const err = parseHttpError(422, {
      detail: [
        {
          loc: ['body', 'dew_point_c'],
          msg: 'Value error, Dew point exceeds temperature',
          type: 'value_error',
        },
      ],
    });
    expect(err.kind).toBe('validation');
    expect(err.fieldErrors).toEqual(['dew_point_c: Value error, Dew point exceeds temperature']);
    expect(err.message).toContain('dew_point_c');
  });

  it('parses HTTP 429 busy response with request_id and process-local lock wording', () => {
    const res = jsonResponse(
      { detail: 'Analysis engine is busy. Please retry shortly.', request_id: 'req-429' },
      429,
      { 'Retry-After': '10' }
    );
    const err = parseHttpError(
      429,
      { detail: 'Analysis engine is busy. Please retry shortly.', request_id: 'req-429' },
      res
    );
    expect(err.kind).toBe('busy');
    expect(err.requestId).toBe('req-429');
    expect(err.retryAfterSeconds).toBe(10);
    expect(err.message).toContain('process-local');
    expect(err.message).toContain('10 seconds');
  });

  it('parses HTTP 502 upstream failure and HTTP 500 internal error with request_id', () => {
    const upstream = parseHttpError(502, { detail: 'Weather service unavailable' });
    expect(upstream.kind).toBe('upstream');
    expect(upstream.message).toBe('Weather service unavailable');

    const server = parseHttpError(500, { detail: 'Internal server error', request_id: 'req-500' });
    expect(server.kind).toBe('server');
    expect(server.requestId).toBe('req-500');
  });
});

describe('API client runtime behavior', () => {
  it('handles malformed JSON and empty 200 bodies', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(new Response('{bad json', { status: 200 }))
    );

    await expect(getHealth({ baseUrl: 'http://127.0.0.1:8000' })).rejects.toMatchObject({
      kind: 'invalid_response',
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('', { status: 200 })));

    await expect(getHealth({ baseUrl: 'http://127.0.0.1:8000' })).rejects.toMatchObject({
      kind: 'invalid_response',
    });
  });

  it('handles network/CORS errors distinctly', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')));
    await expect(getModelInfo({ baseUrl: 'http://127.0.0.1:8000' })).rejects.toMatchObject({
      kind: 'network',
    });
  });

  it('distinguishes timeout from caller cancellation and notes backend caveat', async () => {
    vi.useFakeTimers();

    vi.stubGlobal(
      'fetch',
      vi.fn((_url, init: RequestInit | undefined) => {
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        });
      })
    );

    const timeoutPromise = getHealth({
      baseUrl: 'http://127.0.0.1:8000',
      timeoutMs: 50,
    });
    const timeoutAssertion = expect(timeoutPromise).rejects.toMatchObject({
      kind: 'timeout',
      message: expect.stringContaining('does not guarantee backend processing has stopped'),
    });
    await vi.advanceTimersByTimeAsync(60);
    await timeoutAssertion;

    const controller = new AbortController();
    const cancelPromise = searchLocations('Delhi', {
      baseUrl: 'http://127.0.0.1:8000',
      signal: controller.signal,
      timeoutMs: 10_000,
    });
    controller.abort();
    await expect(cancelPromise).rejects.toMatchObject({
      kind: 'cancelled',
      message: expect.stringContaining('Backend processing may continue'),
    });
  });

  it('validates runtime response schemas and rejects missing required fields', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(
        jsonResponse({ status: 'healthy', service: 'FrostRoute API' /* missing timestamp */ })
      )
    );

    let caught: unknown;
    try {
      await getHealth({ baseUrl: 'http://127.0.0.1:8000' });
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(ApiError);
    expect((caught as ApiError).kind).toBe('invalid_response');
  });

  it('preserves optional summary omission and partial analysis failures without fake coords', async () => {
    const partialPayload = {
      application: 'FrostRoute',
      analysis_version: '1.0.0-experimental',
      status: 'partial',
      reference_time: '2026-12-19T07:00:00+00:00',
      generated_at: '2026-12-19T06:00:00+00:00',
      available_routes: 1,
      analyzed_routes: 1,
      total_samples: 2,
      successful_samples: 1,
      coverage_pct: 50,
      routes: [
        {
          route_id: 'route_1',
          distance_km: 120.5,
          duration_minutes: 100,
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.2090057, 28.6138954],
              [76.7797143, 30.7334421],
            ],
          },
          original_geometry_points: 2,
          sample_count: 2,
          sampling_interval_km: 30,
          analysis: {
            summary: {
              total_samples: 2,
              successful_samples: 1,
              failed_samples: 1,
              coverage_pct: 50,
              forecast_validated: false,
              road_level_validated: false,
              disclaimer: 'Experimental spatial weather analysis.',
              mean_provider_visibility_m: 4000,
              mean_ml_visibility_m: 1500,
              mean_disagreement_m: 2500,
              experimental_flag_count: 0,
            },
            samples: [
              {
                sample_id: 1,
                latitude: 28.6138954,
                longitude: 77.2090057,
                distance_from_origin_km: 0,
                geometry_fraction: 0,
                simulated_elapsed_minutes: 0,
                simulated_timestamp: '2026-12-19T07:00:00+00:00',
                forecast_timestamp: '2026-12-19T07:00:00+00:00',
                temperature_c: 12.5,
                relative_humidity_pct: 82.1,
                provider_visibility_m: 4000,
                ml_visibility_m: 1500,
                low_visibility_score: 0.08,
                experimental_flag: false,
                absolute_disagreement_m: 2500,
              },
            ],
            failures: [{ sample_id: 2, error: 'No forecast within 30 minutes' }],
          },
        },
      ],
      skipped_routes: [],
      forecast_validated: false,
      road_level_validated: false,
      traffic_validated: false,
      attribution: {
        maps: 'OpenStreetMap contributors',
        routing: 'OSRM',
        weather: 'Open-Meteo',
        historical_data: 'NOAA Global Hourly',
      },
      disclaimer: 'Experimental.',
    };

    const validated = validateAnalysisResponse(partialPayload);
    expect(validated.status).toBe('partial');
    expect(validated.routes[0]?.analysis.failures[0]).toEqual({
      sample_id: 2,
      error: 'No forecast within 30 minutes',
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(jsonResponse(partialPayload)));
    const result = await runSpatialAnalysis(
      {
        origin: { latitude: 28.6138954, longitude: 77.2090057 },
        destination: { latitude: 30.7334421, longitude: 76.7797143 },
        reference_time: '2026-12-19T12:30:00+05:30',
        interval_km: 30,
      },
      { baseUrl: 'http://127.0.0.1:8000' }
    );
    expect(result.status).toBe('partial');

    const emptySummary = validateExposureSummary({
      total_samples: 2,
      successful_samples: 0,
      failed_samples: 2,
      coverage_pct: 0,
      forecast_validated: false,
      road_level_validated: false,
      disclaimer: 'Experimental.',
    });
    expect(emptySummary.mean_provider_visibility_m).toBeUndefined();
    expect(emptySummary.experimental_flag_count).toBeUndefined();

    // Verify compareScenarios rejects invalid status values
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(jsonResponse({ status: 'unknown' })));
    await expect(
      compareScenarios(
        {
          origin: { latitude: 28.6, longitude: 77.2 },
          destination: { latitude: 30.7, longitude: 76.8 },
          reference_times: ['2026-12-19T13:00:00+05:30', '2026-12-19T15:00:00+05:30'],
        },
        { baseUrl: 'http://127.0.0.1:8000' }
      )
    ).rejects.toMatchObject({ kind: 'invalid_response' });
  });
});
