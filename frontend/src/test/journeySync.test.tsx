import type { ReactNode } from 'react';

import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { JourneyPlannerPage } from
  '@/pages/consumer/JourneyPlannerPage';

import { planJourney } from '@/api/endpoints';

import type { JourneyResponse } from '@/api/types';

import { makeJourneyResponse } from './fixtures/journey';

const map = vi.hoisted(() => ({
  fitBounds: vi.fn(),
  closePopup: vi.fn(),
  invalidateSize: vi.fn(),
  getContainer: () => document.createElement('div'),
}));

vi.mock('@/api/endpoints', () => ({
  planJourney: vi.fn(),
}));

vi.mock('@/components/consumer/ConsumerShell', () => ({
  ConsumerShell: ({ children }: {
    children: ReactNode;
  }) => <main>{children}</main>,
}));

vi.mock(
  '@/components/consumer/ConsumerLocationSelector',
  () => ({
    ConsumerLocationSelector: ({
      title,
      onChange,
      disabled,
    }: {
      title: string;
      disabled?: boolean;
      onChange: (location: {
        label: string;
        coordinates: {
          latitude: number;
          longitude: number;
        };
      } | null) => void;
    }) => (
      <div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange({
            label: title === 'Starting location'
              ? 'Test City A'
              : 'Test City C',
            coordinates: {
              latitude: title === 'Starting location'
                ? 28.5 : 28.9,
              longitude: 77.1,
            },
          })}
        >
          Choose {title}
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(null)}
        >
          Clear {title}
        </button>

        {title === 'Destination' && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange({
              label: 'Test City A',
              coordinates: {
                latitude: 28.5,
                longitude: 77.1,
              },
            })}
          >
            Choose same destination
          </button>
        )}
      </div>
    ),
  })
);

vi.mock('leaflet', () => ({
  latLngBounds: (positions: unknown) => positions,
}));

vi.mock('react-leaflet', () => ({

  MapContainer: ({ children }: {
    children: ReactNode;
  }) => <div>{children}</div>,

  TileLayer: () => null,

  useMap: () => map,

  Polyline: ({
    eventHandlers,
  }: {
    eventHandlers?: { click?: () => void };
  }) => eventHandlers?.click ? (
    <button
      type="button"
      data-testid="alternative-route"
      onClick={eventHandlers.click}
    >
      Alternative route
    </button>
  ) : null,

  CircleMarker: ({
    radius,
    eventHandlers,
    children,
  }: {
    radius: number;
    eventHandlers?: { click?: () => void };
    children?: ReactNode;
  }) => (
    <div>
      <button
        type="button"
        data-testid="journey-marker"
        data-radius={radius}
        onClick={() => eventHandlers?.click?.()}
      >
        Marker
      </button>

      {children}
    </div>
  ),

  Popup: ({ autoPan }: {
    autoPan?: boolean;
  }) => (
    <span
      data-testid="journey-popup"
      data-auto-pan={String(autoPan)}
    />
  ),
}));

vi.mock('recharts', () => ({

  ResponsiveContainer: ({ children }: {
    children: ReactNode;
  }) => <div>{children}</div>,

  AreaChart: ({
    data,
    children,
    onClick,
  }: {
    data: { sampleId: number }[];
    children: ReactNode;
    onClick?: (event: {
      activeTooltipIndex: number;
    }) => void;
  }) => (
    <div>
      {data.map((point, index) => (
        <button
          key={point.sampleId}
          type="button"
          onClick={() => onClick?.({
            activeTooltipIndex: index,
          })}
        >
          Chart location {point.sampleId}
        </button>
      ))}

      {children}
    </div>
  ),

  Area: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,

  ReferenceLine: ({ x }: { x: number }) => (
    <span
      data-testid="chart-reference-line"
      data-distance={x}
    />
  ),

  ReferenceDot: ({ y }: { y: number }) => (
    <span
      data-testid="chart-reference-dot"
      data-value={y}
    />
  ),
}));

const mockPlan = vi.mocked(planJourney);

async function openJourney(
  response: JourneyResponse = makeJourneyResponse()
) {
  mockPlan.mockResolvedValueOnce(response);

  render(<JourneyPlannerPage />);

  fireEvent.click(screen.getByRole('button', {
    name: 'Choose Starting location',
  }));

  fireEvent.click(screen.getByRole('button', {
    name: 'Choose Destination',
  }));

  fireEvent.click(screen.getByRole('button', {
    name: 'Explore routes',
  }));

  await screen.findByRole('region', {
    name: 'Journey results',
  });
}

function timeline() {
  return within(screen.getByRole('region', {
    name: 'Journey weather timeline',
  }));
}

function chartLocation() {
  return screen.getByLabelText('Explore a location');
}

function markers() {
  return screen.getAllByTestId('journey-marker');
}

describe('Journey Planner synchronization', () => {

  beforeEach(() => {
    mockPlan.mockReset();
    map.fitBounds.mockClear();

    vi.spyOn(Date, 'now').mockReturnValue(
      Date.parse('2026-12-19T09:00:00Z')
    );

    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      unobserve() {}
      disconnect() {}
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('synchronizes map selection with timeline and chart', async () => {
    await openJourney();

    fireEvent.click(markers()[0]!);

    expect(timeline().getByRole('button', {
      name: 'Near Test Town B',
    })).toHaveAttribute('aria-pressed', 'true');

    expect(chartLocation()).toHaveValue('2');

    expect(screen.getByTestId(
      'chart-reference-line'
    )).toHaveAttribute('data-distance', '22.25');
  });

  it('synchronizes timeline selection with map and chart', async () => {
    await openJourney();

    fireEvent.click(timeline().getByRole('button', {
      name: 'Near Test Town B',
    }));

    expect(markers()[0]).toHaveAttribute(
      'data-radius', '12'
    );

    expect(chartLocation()).toHaveValue('2');
  });

  it('synchronizes chart clicks with map and timeline', async () => {
    await openJourney();

    fireEvent.click(screen.getByRole('button', {
      name: 'Chart location 3',
    }));

    expect(chartLocation()).toHaveValue('3');

    expect(timeline().getByRole('button', {
      name: 'Test City C',
    })).toHaveAttribute('aria-pressed', 'true');

    expect(markers()[2]).toHaveAttribute(
      'data-radius', '15'
    );
  });

  it('clears selection when All locations is selected', async () => {
    await openJourney();

    fireEvent.change(chartLocation(), {
      target: { value: '2' },
    });

    expect(markers()[0]).toHaveAttribute(
      'data-radius', '12'
    );

    fireEvent.change(chartLocation(), {
      target: { value: '' },
    });

    expect(markers()[0]).toHaveAttribute(
      'data-radius', '9'
    );

    expect(screen.queryByTestId(
      'chart-reference-line'
    )).not.toBeInTheDocument();

    expect(timeline().getByRole('button', {
      name: 'Near Test Town B',
    })).toHaveAttribute('aria-pressed', 'false');
  });

  it('does not refit the map when selecting a location', async () => {
    await openJourney();

    const initialFits = map.fitBounds.mock.calls.length;

    fireEvent.click(markers()[0]!);
    fireEvent.click(markers()[1]!);
    fireEvent.click(markers()[2]!);

    expect(map.fitBounds).toHaveBeenCalledTimes(
      initialFits
    );
  });

  it('keeps map popups visible by enabling automatic panning', async () => {
    await openJourney();

    for (const popup of screen.getAllByTestId(
      'journey-popup'
    )) {
      expect(popup).toHaveAttribute(
        'data-auto-pan', 'true'
      );
    }
  });

  it('refits the map when Fit Route is pressed', async () => {
    await openJourney();

    const initialFits = map.fitBounds.mock.calls.length;

    fireEvent.click(screen.getByRole('button', {
      name: 'Fit Route',
    }));

    expect(map.fitBounds).toHaveBeenCalledTimes(
      initialFits + 1
    );
  });

  it('clears the selected sample when changing routes', async () => {
    const response = makeJourneyResponse();

    const alternative = makeJourneyResponse().routes[0]!;

    alternative.route_id = 'route_2';

    alternative.samples[1]!.location!.display_name =
      'Near Alternative Town';

    response.routes.push(alternative);
    response.available_routes = 2;
    response.planned_routes = 2;
    response.total_samples = 6;

    Object.assign(response.weather_summary!, {
      total_samples: 6,
      available_samples: 6,
    });

    Object.assign(response.geography_summary!, {
      total_samples: 6,
      resolved_samples: 6,
    });

    await openJourney(response);

    fireEvent.click(markers()[0]!);

    expect(chartLocation()).toHaveValue('2');

    fireEvent.click(screen.getByTestId(
      'alternative-route'
    ));

    expect(chartLocation()).toHaveValue('');

    expect(timeline().getByRole('button', {
      name: 'Near Alternative Town',
    })).toHaveAttribute('aria-pressed', 'false');

    expect(markers()[0]).toHaveAttribute(
      'data-radius', '9'
    );
  });

  it('does not create a chart dot for missing values', async () => {
    await openJourney(
      makeJourneyResponse('partial')
    );

    fireEvent.click(markers()[0]!);

    expect(screen.getByTestId(
      'chart-reference-line'
    )).toBeInTheDocument();

    expect(screen.queryByTestId(
      'chart-reference-dot'
    )).not.toBeInTheDocument();

    expect(timeline().getByText(
      'Some forecast measurements are unavailable.'
    )).toBeInTheDocument();
  });

  it('handles entirely unavailable weather', async () => {
    await openJourney(
      makeJourneyResponse('unavailable')
    );

    expect(screen.getByText(
      'No forecast measurements are available for this metric.'
    )).toBeInTheDocument();

    expect(markers()).toHaveLength(3);
  });

  function prepareForm() {
    render(<JourneyPlannerPage />);

    fireEvent.click(screen.getByRole('button', {
      name: 'Choose Starting location',
    }));

    fireEvent.click(screen.getByRole('button', {
      name: 'Choose Destination',
    }));
  }

  it('requires both journey locations', () => {
    render(<JourneyPlannerPage />);

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Select both starting location and destination.'
    );

    expect(mockPlan).not.toHaveBeenCalled();
  });

  it('rejects an incomplete journey', () => {
    render(<JourneyPlannerPage />);

    fireEvent.click(screen.getByRole('button', {
      name: 'Choose Starting location',
    }));

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    expect(screen.getByRole('alert')).toBeInTheDocument();

    expect(mockPlan).not.toHaveBeenCalled();
  });

  it('rejects identical starting location and destination', () => {
    prepareForm();

    fireEvent.click(screen.getByRole('button', {
      name: 'Choose same destination',
    }));

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Starting location and destination must be different.'
    );

    expect(mockPlan).not.toHaveBeenCalled();
  });

  it('rejects a departure in the past', () => {
    prepareForm();

    fireEvent.change(
      screen.getByLabelText('Departure date'),
      { target: { value: '2026-12-18' } }
    );

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Departure time cannot be in the past.'
    );

    expect(mockPlan).not.toHaveBeenCalled();
  });

  it('rejects departure beyond 72 hours', () => {
    prepareForm();

    fireEvent.change(
      screen.getByLabelText('Departure date'),
      { target: { value: '2026-12-23' } }
    );

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Departure must be within the next 72 hours.'
    );

    expect(mockPlan).not.toHaveBeenCalled();
  });

  it('converts IST departure into UTC correctly', async () => {
    mockPlan.mockResolvedValueOnce(makeJourneyResponse());

    prepareForm();

    fireEvent.change(
      screen.getByLabelText('Departure time (IST)'),
      { target: { value: '15:45' } }
    );

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    await screen.findByRole('region', {
      name: 'Journey results',
    });

    expect(mockPlan).toHaveBeenCalledWith(
      expect.objectContaining({
        departure_time: '2026-12-19T10:15:00.000Z',
        include_weather: true,
      }),
      expect.anything()
    );
  });

  it('swaps origin and destination coordinates', async () => {
    mockPlan.mockResolvedValueOnce(makeJourneyResponse());

    prepareForm();

    fireEvent.click(screen.getByRole('button', {
      name: 'Swap starting location and destination',
    }));

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    await screen.findByRole('region', {
      name: 'Journey results',
    });

    expect(mockPlan).toHaveBeenCalledWith(
      expect.objectContaining({
        origin: {
          latitude: 28.9,
          longitude: 77.1,
        },
        destination: {
          latitude: 28.5,
          longitude: 77.1,
        },
      }),
      expect.anything()
    );
  });

  it('clears stale results after departure changes', async () => {
    await openJourney();

    fireEvent.change(
      screen.getByLabelText('Departure time (IST)'),
      { target: { value: '16:00' } }
    );

    expect(screen.queryByRole('region', {
      name: 'Journey results',
    })).not.toBeInTheDocument();
  });

  it('clears stale results after removing a location', async () => {
    await openJourney();

    fireEvent.click(screen.getByRole('button', {
      name: 'Clear Starting location',
    }));

    expect(screen.queryByRole('region', {
      name: 'Journey results',
    })).not.toBeInTheDocument();
  });

  it('disables inputs while loading and supports cancellation', async () => {
    mockPlan.mockImplementationOnce((_payload, options) =>
      new Promise<JourneyResponse>((_resolve, reject) => {
        options?.signal?.addEventListener(
          'abort',
          () => reject(new Error('Request cancelled')),
          { once: true }
        );
      })
    );

    prepareForm();

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    expect(screen.getByRole('button', {
      name: 'Finding routes...',
    })).toBeDisabled();

    expect(screen.getByLabelText(
      'Departure date'
    )).toBeDisabled();

    expect(screen.getByLabelText(
      'Departure time (IST)'
    )).toBeDisabled();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', {
        name: 'Cancel',
      }));
    });

    expect(screen.getByText(
      'Request cancelled. You can explore routes again.'
    )).toBeInTheDocument();

    expect(screen.getByRole('button', {
      name: 'Explore routes',
    })).toBeEnabled();

    expect(
      mockPlan.mock.calls[0]![1]?.signal?.aborted
    ).toBe(true);
  });

  it('recovers from a provider failure on retry', async () => {
    mockPlan
      .mockRejectedValueOnce(
        new Error('Routing provider unavailable')
      )
      .mockResolvedValueOnce(makeJourneyResponse());

    prepareForm();

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Routing provider unavailable');

    fireEvent.click(screen.getByRole('button', {
      name: 'Explore routes',
    }));

    await screen.findByRole('region', {
      name: 'Journey results',
    });

    expect(screen.queryByRole('alert'))
      .not.toBeInTheDocument();

    expect(mockPlan).toHaveBeenCalledTimes(2);
  });

});
