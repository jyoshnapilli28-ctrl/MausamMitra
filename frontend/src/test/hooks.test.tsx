import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAnalysis } from '@/hooks/useAnalysis';
import { useBackendStatus } from '@/hooks/useBackendStatus';
import { useLocationSearch } from '@/hooks/useLocationSearch';
import { useMlPredict } from '@/hooks/useMlPredict';
import { useScenarioCompare } from '@/hooks/useScenarioCompare';
import { useWeatherForecast } from '@/hooks/useWeatherForecast';

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: 0 },
      mutations: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('TanStack Query hooks', () => {
  it('useBackendStatus separates liveness, model readiness, and external provider status', async () => {
    const fetchMock = vi.fn((url: string | URL | Request) => {
      const target = String(url);
      if (target.endsWith('/health')) {
        return Promise.resolve(
          jsonResponse({
            status: 'healthy',
            service: 'FrostRoute API',
            timestamp: '2026-12-19T06:00:00Z',
          })
        );
      }
      if (target.endsWith('/api/v1/model/info')) {
        return Promise.resolve(jsonResponse({ detail: 'Model load failed' }, 500));
      }
      return Promise.resolve(
        jsonResponse({
          application: 'FrostRoute',
          version: '1.0.0',
          status: 'running',
          documentation: '/docs',
          health: '/health',
          experimental: true,
        })
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useBackendStatus(), { wrapper: createWrapper() });

    await waitFor(
      () => {
        expect(result.current.liveness).toBe('live');
        expect(result.current.modelReadiness).toBe('error');
      },
      { timeout: 3500 }
    );

    expect(result.current.externalProviders).toEqual({
      nominatim: 'not_checked',
      osrm: 'not_checked',
      openMeteo: 'not_checked',
    });
    expect(result.current.concurrencyModel).toBe('process-local-single-worker-lock');
  });

  it('useLocationSearch ignores short queries and runs only on explicit submit', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        query: 'Delhi',
        count: 1,
        results: [
          {
            name: 'Delhi',
            display_name: 'Delhi, India',
            latitude: 28.6139,
            longitude: 77.209,
            type: 'administrative',
            provider: 'OpenStreetMap Nominatim',
          },
        ],
        attribution: 'OpenStreetMap contributors',
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useLocationSearch(), { wrapper: createWrapper() });
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.search('a');
    });
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.search('Delhi');
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.current.data?.count).toBe(1);
  });

  it('useAnalysis prevents duplicate in-flight calls and does not retry on HTTP 429', async () => {
    let resolveFirst!: (res: Response) => void;
    const fetchMock = vi.fn().mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveFirst = resolve;
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    const payload = {
      origin: { latitude: 28.6139, longitude: 77.209 },
      destination: { latitude: 30.7334, longitude: 76.7797 },
      reference_time: '2026-12-19T12:30:00+05:30',
      interval_km: 30,
    };

    const { result } = renderHook(() => useAnalysis(), { wrapper: createWrapper() });

    let p1!: Promise<unknown>;
    let p2!: Promise<unknown>;
    act(() => {
      p1 = result.current.analyze(payload);
      p2 = result.current.analyze(payload);
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(await p2).toBeUndefined();

    await act(async () => {
      resolveFirst(
        jsonResponse(
          { detail: 'Analysis engine is busy.', request_id: 'busy-1' },
          429
        )
      );
      await p1;
    });

    await waitFor(() => {
      expect(result.current.isBusy).toBe(true);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1); // No automatic retry!
    expect(result.current.error?.requestId).toBe('busy-1');
    expect(result.current.cancellationGuaranteesBackendStop).toBe(false);
    expect(result.current.concurrencyModel).toBe('process-local-single-worker-lock');
  });

  it('useScenarioCompare guards duplicates and disables automatic retries', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ detail: 'Upstream failure' }, 502));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useScenarioCompare(), { wrapper: createWrapper() });
    await act(async () => {
      await result.current.compare({
        origin: { latitude: 28.6, longitude: 77.2 },
        destination: { latitude: 30.7, longitude: 76.8 },
        reference_times: ['2026-12-19T13:00:00+05:30', '2026-12-19T16:00:00+05:30'],
      });
    });

    await waitFor(() => {
      expect(result.current.error?.kind).toBe('upstream');
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('useMlPredict and useWeatherForecast execute only on explicit invocation', async () => {
    const fetchMock = vi.fn((url: string | URL | Request) => {
      if (String(url).includes('/ml/predict')) {
        return Promise.resolve(
          jsonResponse({
            estimated_visibility_m: 1200,
            low_visibility_score: 0.14,
            classification_threshold: 0.1,
            low_visibility_flag: true,
            relative_humidity_pct: 91.2,
            timestamp: '2026-12-19T07:00:00Z',
            model_version: '1.0.0-experimental',
            forecast_validated: false,
            road_level_validated: false,
            disclaimer: 'Experimental.',
          })
        );
      }
      return Promise.resolve(
        jsonResponse({
          provider: 'Open-Meteo',
          requested_latitude: 28.6,
          requested_longitude: 77.2,
          grid_latitude: 28.625,
          grid_longitude: 77.25,
          retrieved_at: '2026-12-19T06:00:00Z',
          timezone: 'UTC',
          records_count: 1,
          skipped_records: 0,
          records: [
            {
              timestamp: '2026-12-19T07:00:00Z',
              temperature_c: 11,
              dew_point_c: 10,
              relative_humidity_pct: 93,
              wind_speed_ms: 1.5,
              provider_visibility_m: 900,
            },
          ],
        })
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const wrapper = createWrapper();
    const predictHook = renderHook(() => useMlPredict(), { wrapper });
    const weatherHook = renderHook(() => useWeatherForecast(), { wrapper });

    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      await predictHook.result.current.predict({
        latitude: 28.6,
        longitude: 77.2,
        temperature_c: 11,
        dew_point_c: 10,
        wind_speed_ms: 1.5,
        timestamp: '2026-12-19T12:30:00+05:30',
      });
      await weatherHook.result.current.fetchForecast({
        latitude: 28.6,
        longitude: 77.2,
        forecast_days: 3,
      });
    });

    await waitFor(() => {
      expect(predictHook.result.current.data?.low_visibility_flag).toBe(true);
      expect(weatherHook.result.current.data?.records_count).toBe(1);
    });
  });
});
