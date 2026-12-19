import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/api/errors';
import type { ExposureSample } from '@/api/types';
import { AnalysisErrorState } from '@/components/spatial/AnalysisErrorState';

const mockFitBounds = vi.fn();
const mockSetView = vi.fn();
const mockInvalidateSize = vi.fn();
const mockContainer = document.createElement('div');
const mockMap = {
  fitBounds: mockFitBounds,
  setView: mockSetView,
  invalidateSize: mockInvalidateSize,
  getContainer: () => mockContainer,
};

const captured = {
  tileLayers: [] as Array<{
    url: string;
    attribution?: string;
    maxZoom?: number;
    eventHandlers?: { tileerror?: () => void };
  }>,
  panes: [] as Array<{ name: string; style?: { zIndex?: number } }>,
  polylines: [] as Array<{
    positions: Array<[number, number]>;
    pathOptions?: { color?: string; weight?: number; opacity?: number };
    interactive?: boolean;
  }>,
  circleMarkers: [] as Array<{
    center: [number, number];
    radius?: number;
    eventHandlers?: { click?: () => void };
  }>,
  popups: [] as Array<{ pane?: string }>,
};

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: ReactNode }) => (
    <div data-testid="leaflet-map">{children}</div>
  ),
  TileLayer: (props: {
    url: string;
    attribution?: string;
    maxZoom?: number;
    eventHandlers?: { tileerror?: () => void };
  }) => {
    captured.tileLayers.push(props);
    return <div data-testid="tile-layer" data-url={props.url} />;
  },
  Pane: ({
    name,
    style,
    children,
  }: {
    name: string;
    style?: { zIndex?: number };
    children: ReactNode;
  }) => {
    captured.panes.push({ name, style });
    return (
      <div data-testid={`pane-${name}`} data-z-index={style?.zIndex}>
        {children}
      </div>
    );
  },
  Rectangle: () => <div data-testid="pilot-bounds-rect" />,
  Polyline: (props: {
    positions: Array<[number, number]>;
    pathOptions?: { color?: string; weight?: number; opacity?: number };
    interactive?: boolean;
  }) => {
    captured.polylines.push(props);
    return <div data-testid="polyline" data-color={props.pathOptions?.color} />;
  },
  CircleMarker: ({
    center,
    radius,
    eventHandlers,
    children,
  }: {
    center: [number, number];
    radius?: number;
    eventHandlers?: { click?: () => void };
    children?: ReactNode;
  }) => {
    captured.circleMarkers.push({ center, radius, eventHandlers });
    return (
      <div
        data-testid="circle-marker"
        data-lat={center[0]}
        data-lon={center[1]}
        onClick={() => eventHandlers?.click?.()}
      >
        {children}
      </div>
    );
  },
  Popup: ({ pane, children }: { pane?: string; children: ReactNode }) => {
    captured.popups.push({ pane });
    return (
      <div data-testid="leaflet-popup" data-pane={pane ?? 'inherited'}>
        {children}
      </div>
    );
  },
  useMap: () => mockMap,
}));

import { RouteMap } from '@/components/map/RouteMap';

const SAMPLE_LIST: ExposureSample[] = [
  {
    sample_id: 1,
    latitude: 28.6139,
    longitude: 77.209,
    distance_from_origin_km: 0,
    geometry_fraction: 0,
    simulated_elapsed_minutes: 0,
    simulated_timestamp: '2026-12-19T08:00:00+00:00',
    forecast_timestamp: '2026-12-19T08:00:00+00:00',
    temperature_c: 12,
    relative_humidity_pct: 80,
    provider_visibility_m: 4000,
    ml_visibility_m: 1500,
    low_visibility_score: 0.08,
    experimental_flag: false,
    absolute_disagreement_m: 2500,
  },
  {
    sample_id: 2,
    latitude: 30.7333,
    longitude: 76.7794,
    distance_from_origin_km: 268.4,
    geometry_fraction: 1,
    simulated_elapsed_minutes: 201,
    simulated_timestamp: '2026-12-19T11:21:00+00:00',
    forecast_timestamp: '2026-12-19T11:00:00+00:00',
    temperature_c: 10,
    relative_humidity_pct: 90,
    provider_visibility_m: 2200,
    ml_visibility_m: 900,
    low_visibility_score: 0.42,
    experimental_flag: true,
    absolute_disagreement_m: 1300,
  },
];

describe('RouteMap regression checks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    captured.tileLayers = [];
    captured.panes = [];
    captured.polylines = [];
    captured.circleMarkers = [];
    captured.popups = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', () => {});
  });

  it('uses OpenStreetMap standard tiles (not CARTO) with required attribution and maxZoom <= 19', () => {
    render(
      <RouteMap
        routes={[
          {
            routeId: 'route_1',
            geometry: {
              type: 'LineString',
              coordinates: [
                [77.209, 28.6139],
                [76.7794, 30.7333],
              ],
            },
            selected: true,
          },
        ]}
        samples={SAMPLE_LIST}
        selectedSampleId={1}
        onSelectSample={vi.fn()}
      />
    );

    const tile = captured.tileLayers[0]!;
    expect(tile.url).toBe('https://tile.openstreetmap.org/{z}/{x}/{y}.png');
    expect(tile.url.toLowerCase()).not.toContain('carto');
    expect(tile.attribution).toContain('OpenStreetMap');
    expect(tile.maxZoom).toBeLessThanOrEqual(19);
    expect(screen.getByText(/OSMF tile usage policy/i)).toBeInTheDocument();
  });

  it('orders panes safely and mounts every Popup in Leaflet popupPane so markers cannot overlap popups', () => {
    render(
      <RouteMap
        routes={[
          {
            routeId: 'route_1',
            geometry: {
              type: 'LineString',
              coordinates: [
                [77.209, 28.6139],
                [76.7794, 30.7333],
              ],
            },
            selected: true,
          },
        ]}
        samples={SAMPLE_LIST}
        selectedSampleId={1}
        onSelectSample={vi.fn()}
        origin={{ latitude: 28.6139, longitude: 77.209 }}
        destination={{ latitude: 30.7333, longitude: 76.7794 }}
      />
    );

    const zByPane = Object.fromEntries(captured.panes.map((p) => [p.name, p.style?.zIndex ?? 0]));
    expect(zByPane['frost-bounds']).toBeLessThan(zByPane['frost-routes']!);
    expect(zByPane['frost-routes']).toBeLessThan(zByPane['frost-markers']!);

    // Origin + destination + 2 sample popups = 4 popups, ALL explicitly in popupPane (z-index 700)
    expect(captured.popups).toHaveLength(4);
    for (const popup of captured.popups) {
      expect(popup.pane).toBe('popupPane');
    }
  });

  it('converts GeoJSON [lon, lat] to Leaflet [lat, lon] and renders neutral casing + route polylines', () => {
    render(
      <RouteMap
        routes={[
          {
            routeId: 'route_1',
            geometry: {
              type: 'LineString',
              coordinates: [
                [77.209, 28.6139],
                [76.7794, 30.7333],
              ],
            },
            selected: true,
          },
        ]}
        samples={SAMPLE_LIST}
        selectedSampleId={null}
        onSelectSample={vi.fn()}
      />
    );

    // Selected route renders casing (#0B1120) + foreground neutral polyline (#E2E8F0)
    expect(captured.polylines).toHaveLength(2);
    expect(captured.polylines[0]!.pathOptions?.color).toBe('#0B1120');
    expect(captured.polylines[1]!.pathOptions?.color).toBe('#E2E8F0');
    expect(captured.polylines[1]!.positions).toEqual([
      [28.6139, 77.209],
      [30.7333, 76.7794],
    ]);
  });

  it('keeps fitBounds stable on sample selection changes and syncs marker clicks via onSelectSample', () => {
    const onSelectSample = vi.fn();
    const { rerender } = render(
      <RouteMap
        routes={[
          {
            routeId: 'route_1',
            geometry: {
              type: 'LineString',
              coordinates: [
                [77.209, 28.6139],
                [76.7794, 30.7333],
              ],
            },
            selected: true,
          },
        ]}
        samples={SAMPLE_LIST}
        selectedSampleId={1}
        onSelectSample={onSelectSample}
      />
    );

    expect(mockInvalidateSize).toHaveBeenCalledTimes(1);
    expect(mockFitBounds).toHaveBeenCalledTimes(1);

    // Parent creates a new array reference when selectedSampleId changes
    rerender(
      <RouteMap
        routes={[
          {
            routeId: 'route_1',
            geometry: {
              type: 'LineString',
              coordinates: [
                [77.209, 28.6139],
                [76.7794, 30.7333],
              ],
            },
            selected: true,
          },
        ]}
        samples={SAMPLE_LIST}
        selectedSampleId={2}
        onSelectSample={onSelectSample}
      />
    );

    // Zoom/pan must NOT reset just because sample selection changed
    expect(mockFitBounds).toHaveBeenCalledTimes(1);

    const markers = screen.getAllByTestId('circle-marker');
    fireEvent.click(markers[1]!);
    expect(onSelectSample).toHaveBeenCalledWith(2);
  });

  it('shows graceful basemap fallback notice after 3 tile errors without unmounting route or markers', () => {
    render(
      <RouteMap
        routes={[
          {
            routeId: 'route_1',
            geometry: {
              type: 'LineString',
              coordinates: [
                [77.209, 28.6139],
                [76.7794, 30.7333],
              ],
            },
            selected: true,
          },
        ]}
        samples={SAMPLE_LIST}
        selectedSampleId={1}
        onSelectSample={vi.fn()}
      />
    );

    const onTileError = captured.tileLayers[0]!.eventHandlers?.tileerror;
    expect(onTileError).toBeDefined();

    act(() => {
      onTileError!();
      onTileError!();
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      onTileError!();
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Basemap tiles could not be loaded/i);
    expect(screen.getAllByTestId('polyline').length).toBe(2);
    expect(screen.getAllByTestId('circle-marker').length).toBe(2);
  });
});

describe('AnalysisErrorState distance-limit messaging', () => {
  it('explicitly mentions the 600 km limit on validation errors about route distance', () => {
    const error = new ApiError({
      kind: 'validation',
      status: 422,
      message: 'Selected route exceeds maximum supported distance.',
    });
    render(<AnalysisErrorState error={error} contextLabel="Spatial Analysis" />);
    expect(screen.getByRole('alert')).toHaveTextContent(/600 km or less/i);
  });
});
