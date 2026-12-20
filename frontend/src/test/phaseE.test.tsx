import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetExpensiveSlotForTests } from '@/hooks/analysisCoordinator';
import { useAnalysis } from '@/hooks/useAnalysis';
import { useScenarioCompare } from '@/hooks/useScenarioCompare';
import { toIstDateTimeLocalInput } from '@/lib/time';

function selectResearchStation(prefix: string, city: string) {
  const search = screen.getByLabelText(new RegExp(`Choose ${prefix} NOAA research station`, 'i'));
  fireEvent.change(search, { target: { value: city } });
  fireEvent.click(screen.getByRole('button', { name: `${city} NOAA station` }));
}

vi.mock('@/components/map/RouteMap', () => ({
  RouteMap: ({
    routes,
    samples,
    onSelectSample,
  }: {
    routes: Array<{ routeId: string }>;
    samples: Array<{ sample_id: number }>;
    onSelectSample: (id: number) => void;
  }) => (
    <div data-testid="mock-route-map">
      <span>Routes: {routes.map((r) => r.routeId).join(', ')}</span>
      <span>Samples: {samples.map((s) => s.sample_id).join(', ')}</span>
      {samples[0] ? (
        <button type="button" onClick={() => onSelectSample(samples[0]!.sample_id)}>
          Map select #{samples[0]!.sample_id}
        </button>
      ) : null}
    </div>
  ),
}));

import { LocationSelector } from '@/components/spatial/LocationSelector';
import { ReferenceTimeInput } from '@/components/spatial/ReferenceTimeInput';
import { ScenarioComparisonPage } from '@/pages/ScenarioComparisonPage';
import { SpatialWorkspacePage } from '@/pages/SpatialWorkspacePage';

function renderWithProviders(ui: ReactNode, route = '/workspace') {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: 0 },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  resetExpensiveSlotForTests();
});

describe('LocationSelector', () => {
  it('searches the compact station list and offers compatible nearby stations', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <LocationSelector
        idPrefix="test-station-origin"
        title="Origin"
        value={{
          label: 'Amritsar',
          coordinates: { latitude: 31.63398, longitude: 74.87226 },
          source: 'preset',
        }}
        onChange={onChange}
        compatibleWith={{
          label: 'Amritsar',
          coordinates: { latitude: 31.63398, longitude: 74.87226 },
          source: 'preset',
        }}
      />
    );

    expect(screen.getByLabelText(/Choose Origin NOAA research station/)).toBeInTheDocument();
    expect(screen.getByText(/Nearby stations from Amritsar within 600 km straight-line/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Choose Origin NOAA research station/), {
      target: { value: 'Chandigarh' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Chandigarh NOAA station' }));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        label: expect.stringContaining('Chandigarh'),
        source: 'preset',
      })
    );
    expect(screen.queryByRole('button', { name: /^Delhi.*NOAA station$/ })).not.toBeInTheDocument();
  });

  it('submits geocoding only on explicit submit and allows candidate selection', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse({
        query: 'New Delhi',
        count: 1,
        results: [
          {
            name: 'New Delhi',
            display_name: 'New Delhi, Delhi, India',
            latitude: 28.6138954,
            longitude: 77.2090057,
            type: 'administrative',
            provider: 'OpenStreetMap Nominatim',
          },
        ],
        attribution: 'OpenStreetMap contributors',
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const onChange = vi.fn();
    renderWithProviders(
      <LocationSelector
        idPrefix="test-loc"
        title="Origin"
        value={null}
        onChange={onChange}
      />
    );

    const input = screen.getByLabelText('Origin');
    fireEvent.change(input, { target: { value: 'New Delhi' } });
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Search/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(screen.getByText('New Delhi, Delhi, India')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('New Delhi, Delhi, India'));
    expect(onChange).toHaveBeenCalledWith({
      label: 'New Delhi, Delhi, India',
      coordinates: { latitude: 28.6138954, longitude: 77.2090057 },
      source: 'search',
    });
  });
});

describe('ReferenceTimeInput', () => {
  it('keeps IST input visible and collapses technical timestamp conversions', () => {
    renderWithProviders(
      <ReferenceTimeInput
        id="reference-time-test"
        label="Reference Date & Time"
        value="2026-12-19T12:30"
        onChange={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Reference Date & Time/)).toBeVisible();
    const details = screen.getByText('Technical timestamp details').closest('details');
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByText(/Aware ISO:/)).not.toBeVisible();
    fireEvent.click(screen.getByText('Technical timestamp details'));
    expect(screen.getByText(/Aware ISO:/)).toBeVisible();
  });
});

describe('SpatialWorkspacePage', () => {
  it('rejects identical origin and destination without calling backend', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(<SpatialWorkspacePage />, '/workspace');

    selectResearchStation('Origin', 'Delhi');
    selectResearchStation('Destination', 'Delhi');
    fireEvent.click(screen.getByRole('button', { name: /Run Spatial Analysis/i }));

    expect(screen.getByText(/Origin and destination coordinates must differ/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects station pairs beyond the straight-line limit before calling the backend', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    renderWithProviders(<SpatialWorkspacePage />, '/workspace');

    selectResearchStation('Origin', 'Amritsar');
    selectResearchStation('Destination', 'Varanasi');
    fireEvent.click(screen.getByRole('button', { name: /Run Spatial Analysis/i }));

    expect(screen.getByText(/Straight-line distance is .* above the 600 km pre-check limit/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('renders partial spatial response, switches routes, handles failed sample without coords, and syncs sample details', async () => {
    const partialResponse = {
      application: 'FrostRoute',
      analysis_version: '1.0.0-experimental',
      status: 'partial',
      reference_time: '2026-12-19T08:00:00+00:00',
      generated_at: '2026-12-19T07:00:00+00:00',
      available_routes: 2,
      analyzed_routes: 2,
      total_samples: 4,
      successful_samples: 3,
      coverage_pct: 75,
      routes: [
        {
          route_id: 'route_1',
          distance_km: 268.42,
          duration_minutes: 201.62,
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.2090057, 28.6138954],
              [76.7797143, 30.7334421],
            ],
          },
          original_geometry_points: 2,
          sample_count: 2,
          sampling_interval_km: 100,
          analysis: {
            summary: {
              total_samples: 2,
              successful_samples: 1,
              failed_samples: 1,
              coverage_pct: 50,
              forecast_validated: false,
              road_level_validated: false,
              disclaimer: 'Experimental.',
              mean_provider_visibility_m: 7200,
              mean_ml_visibility_m: 1500,
              mean_disagreement_m: 5700,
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
                simulated_timestamp: '2026-12-19T08:00:00+00:00',
                forecast_timestamp: '2026-12-19T08:00:00+00:00',
                temperature_c: 14.2,
                relative_humidity_pct: 72.1,
                provider_visibility_m: 7200,
                ml_visibility_m: 1500,
                low_visibility_score: 0.04,
                experimental_flag: false,
                absolute_disagreement_m: 5700,
              },
            ],
            failures: [{ sample_id: 2, error: 'No forecast within 30 minutes' }],
          },
        },
        {
          route_id: 'route_2',
          distance_km: 280.1,
          duration_minutes: 215,
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.2090057, 28.6138954],
              [76.9, 29.8],
              [76.7797143, 30.7334421],
            ],
          },
          original_geometry_points: 3,
          sample_count: 2,
          sampling_interval_km: 100,
          analysis: {
            summary: {
              total_samples: 2,
              successful_samples: 2,
              failed_samples: 0,
              coverage_pct: 100,
              forecast_validated: false,
              road_level_validated: false,
              disclaimer: 'Experimental.',
              mean_provider_visibility_m: 6000,
              mean_ml_visibility_m: 1800,
              mean_disagreement_m: 4200,
              experimental_flag_count: 1,
            },
            samples: [
              {
                sample_id: 1,
                latitude: 28.6138954,
                longitude: 77.2090057,
                distance_from_origin_km: 0,
                geometry_fraction: 0,
                simulated_elapsed_minutes: 0,
                simulated_timestamp: '2026-12-19T08:00:00+00:00',
                forecast_timestamp: '2026-12-19T08:00:00+00:00',
                temperature_c: 13.0,
                relative_humidity_pct: 80.5,
                provider_visibility_m: 6000,
                ml_visibility_m: 1800,
                low_visibility_score: 0.12,
                experimental_flag: true,
                absolute_disagreement_m: 4200,
              },
            ],
            failures: [],
          },
        },
      ],
      skipped_routes: [{ route_id: 'route_3', reason: 'Sampling budget exceeded' }],
      forecast_validated: false,
      road_level_validated: false,
      traffic_validated: false,
      attribution: {
        maps: 'OpenStreetMap contributors',
        routing: 'OSRM',
        weather: 'Open-Meteo',
        historical_data: 'NOAA Global Hourly',
      },
      disclaimer: 'Experimental spatial weather analysis.',
    };

    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(jsonResponse(partialResponse)));

    renderWithProviders(<SpatialWorkspacePage />, '/workspace');

    selectResearchStation('Origin', 'Delhi');
    selectResearchStation('Destination', 'Chandigarh');
    fireEvent.click(screen.getByRole('button', { name: /Run Spatial Analysis/i }));

    await waitFor(() => {
      expect(screen.getByText(/Partial sample coverage: 1 of 2 samples returned/i)).toBeInTheDocument();
      expect(screen.getByText(/No forecast within 30 minutes/i)).toBeInTheDocument();
      expect(screen.getByText(/Sampling budget exceeded/i)).toBeInTheDocument();
      expect(screen.getByText(/Sample #1 Details/i)).toBeInTheDocument();
    });

    // Switch route candidate
    fireEvent.click(screen.getByRole('button', { name: /route_2/i }));
    expect(screen.getByText(/Route Geometry & Sample Map \(route_2\)/i)).toBeInTheDocument();
  });
});

describe('ScenarioComparisonPage', () => {
  it('rejects duplicate reference times and supports adding a 3rd scenario', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(<ScenarioComparisonPage />, '/scenarios');

    selectResearchStation('Origin', 'Delhi');
    selectResearchStation('Destination', 'Chandigarh');

    const sameIst = toIstDateTimeLocalInput(new Date(Date.now() + 2 * 60 * 60 * 1000)) ?? '2026-12-19T15:00';
    fireEvent.change(screen.getByLabelText(/Scenario 1 Time/i), { target: { value: sameIst } });
    fireEvent.change(screen.getByLabelText(/Scenario 2 Time/i), { target: { value: sameIst } });

    fireEvent.click(screen.getByRole('button', { name: /Compare Scenarios/i }));
    expect(screen.getByText(/All scenario reference times must be distinct/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Add 3rd Scenario/i }));
    expect(screen.getByLabelText(/Scenario 3 Time/i)).toBeInTheDocument();
  });

  it('renders mocked scenario comparison with shared cache metadata and neutral cards', async () => {
    const mockScenarioResponse = {
      application: 'FrostRoute',
      status: 'completed',
      generated_at: '2026-12-19T07:00:00+00:00',
      route: {
        route_id: 'route_1',
        distance_km: 268.42,
        duration_minutes: 201.62,
        geometry: {
          type: 'LineString',
          coordinates: [
            [77.2090057, 28.6138954],
            [76.7797143, 30.7334421],
          ],
        },
        sample_count: 2,
      },
      available_routes: 1,
      total_evaluations: 4,
      successful_evaluations: 4,
      coverage_pct: 100,
      scenario_count: 2,
      unique_cached_locations: 2,
      scenarios: [
        {
          scenario_id: 'scenario_1',
          reference_time: '2026-12-19T08:00:00+00:00',
          summary: {
            total_samples: 2,
            successful_samples: 2,
            failed_samples: 0,
            coverage_pct: 100,
            forecast_validated: false,
            road_level_validated: false,
            disclaimer: 'Experimental.',
            mean_provider_visibility_m: 7000,
            mean_ml_visibility_m: 2100,
            mean_disagreement_m: 4900,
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
              simulated_timestamp: '2026-12-19T08:00:00+00:00',
              forecast_timestamp: '2026-12-19T08:00:00+00:00',
              temperature_c: 15,
              relative_humidity_pct: 68,
              provider_visibility_m: 7000,
              ml_visibility_m: 2100,
              low_visibility_score: 0.03,
              experimental_flag: false,
              absolute_disagreement_m: 4900,
            },
          ],
          failures: [],
        },
        {
          scenario_id: 'scenario_2',
          reference_time: '2026-12-19T11:00:00+00:00',
          summary: {
            total_samples: 2,
            successful_samples: 2,
            failed_samples: 0,
            coverage_pct: 100,
            forecast_validated: false,
            road_level_validated: false,
            disclaimer: 'Experimental.',
            mean_provider_visibility_m: 5500,
            mean_ml_visibility_m: 1600,
            mean_disagreement_m: 3900,
            experimental_flag_count: 1,
          },
          samples: [],
          failures: [],
        },
      ],
      forecast_validated: false,
      road_level_validated: false,
      traffic_validated: false,
      attribution: {
        maps: 'OpenStreetMap contributors',
        routing: 'OSRM',
        weather: 'Open-Meteo',
        historical_data: 'NOAA Global Hourly',
      },
      disclaimer: 'Experimental comparison of weather estimates.',
    };

    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(jsonResponse(mockScenarioResponse)));

    renderWithProviders(<ScenarioComparisonPage />, '/scenarios');
    selectResearchStation('Origin', 'Delhi');
    selectResearchStation('Destination', 'Chandigarh');
    fireEvent.click(screen.getByRole('button', { name: /Compare Scenarios/i }));

    await waitFor(() => {
      expect(screen.getByText('Unique Cached Locations')).toBeInTheDocument();
      expect(screen.getByText(/Scenario Summaries/i)).toBeInTheDocument();
      expect(screen.getByText(/Shared Route Map — scenario_1/i)).toBeInTheDocument();
    });
  });
});

describe('cross-hook expensive request coordination', () => {
  it('blocks useScenarioCompare while useAnalysis holds the shared frontend slot', async () => {
    let resolveAnalysis!: (res: Response) => void;
    const fetchMock = vi.fn().mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveAnalysis = resolve;
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const analysisHook = renderHook(() => useAnalysis(), { wrapper });
    const scenarioHook = renderHook(() => useScenarioCompare(), { wrapper });

    let pAnalysis!: Promise<unknown>;
    let pScenario!: Promise<unknown>;
    act(() => {
      pAnalysis = analysisHook.result.current.analyze({
        origin: { latitude: 28.6139, longitude: 77.209 },
        destination: { latitude: 30.7334, longitude: 76.7797 },
        reference_time: '2026-12-19T13:00:00+05:30',
        interval_km: 100,
      });
      pScenario = scenarioHook.result.current.compare({
        origin: { latitude: 28.6139, longitude: 77.209 },
        destination: { latitude: 30.7334, longitude: 76.7797 },
        reference_times: ['2026-12-19T13:00:00+05:30', '2026-12-19T16:00:00+05:30'],
        interval_km: 100,
      });
    });

    await waitFor(() => {
      expect(scenarioHook.result.current.isBlockedByOtherRequest).toBe(true);
    });
    expect(await pScenario).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveAnalysis(jsonResponse({ detail: 'Busy', request_id: 'busy-coord' }, 429));
      await pAnalysis;
    });

    await waitFor(() => {
      expect(scenarioHook.result.current.isBlockedByOtherRequest).toBe(false);
    });
  });
});
