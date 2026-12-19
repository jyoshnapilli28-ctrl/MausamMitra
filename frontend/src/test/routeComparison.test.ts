import { describe, it, expect } from 'vitest';

import {
  summarizeMetric,
  summarizeRoute,
  compareRoutes,
} from '@/lib/journey/routeComparison';

import type { JourneyRoute } from '@/api/types';

function makeRoute(
  id = 'route-1',
  distance = 120,
): JourneyRoute {
  return {
    route_id: id,
    distance_km: distance,
    duration_minutes: 150,
    estimated_departure: '2026-12-20T04:00:00Z',
    estimated_arrival: '2026-12-20T06:30:00Z',

    samples: [
      {
        sample_id: 1,
        weather_status: 'available',
        forecast: {
          status: 'available',
          weather: {
            temperature_c: 20,
            provider_visibility_m: 5000,
            precipitation_probability_pct: 10,
            wind_speed_ms: 5,
            wind_gusts_ms: 10,
            relative_humidity_pct: 60,
          },
        },
      },
      {
        sample_id: 2,
        weather_status: 'partial',
        forecast: {
          status: 'partial',
          weather: {
            temperature_c: 30,
            provider_visibility_m: 2000,
            precipitation_probability_pct: 40,
            wind_speed_ms: 10,
            wind_gusts_ms: null,
            relative_humidity_pct: 80,
          },
        },
      },
      {
        sample_id: 3,
        weather_status: 'unavailable',
        forecast: {
          status: 'unavailable',
        },
      },
    ],
  } as JourneyRoute;
}

describe('Metric summary', () => {

  it('calculates minimum, maximum and average', () => {
    expect(summarizeMetric([10, 20, 30])).toEqual({
      minimum: 10,
      maximum: 30,
      average: 20,
      availableSamples: 3,
      totalSamples: 3,
    });
  });

  it('ignores missing measurements', () => {
    const result = summarizeMetric([
      10, null, undefined, 30,
    ]);

    expect(result.average).toBe(20);
    expect(result.availableSamples).toBe(2);
    expect(result.totalSamples).toBe(4);
  });

  it('preserves valid zero measurements', () => {
    const result = summarizeMetric([0, 10]);

    expect(result.minimum).toBe(0);
    expect(result.average).toBe(5);
  });

  it('rejects non-finite measurements', () => {
    const result = summarizeMetric([
      NaN, Infinity, -Infinity, 15,
    ]);

    expect(result.average).toBe(15);
    expect(result.availableSamples).toBe(1);
  });

  it('handles completely missing data', () => {
    expect(summarizeMetric([null, undefined])).toEqual({
      minimum: null,
      maximum: null,
      average: null,
      availableSamples: 0,
      totalSamples: 2,
    });
  });

  it('handles an empty sample array', () => {
    expect(summarizeMetric([]).average).toBeNull();
  });
});

describe('Route comparison', () => {

  it('preserves route distance and duration', () => {
    const result = summarizeRoute(makeRoute());

    expect(result.distanceKm).toBe(120);
    expect(result.durationMinutes).toBe(150);
  });

  it('calculates average temperature', () => {
    const result = summarizeRoute(makeRoute());

    expect(result.temperature.average).toBe(25);
  });

  it('converts visibility from metres to kilometres', () => {
    const result = summarizeRoute(makeRoute());

    expect(result.visibility.minimum).toBe(2);
    expect(result.visibility.maximum).toBe(5);
  });

  it('calculates maximum precipitation probability', () => {
    const result = summarizeRoute(makeRoute());

    expect(result.precipitation.maximum).toBe(40);
  });

  it('converts wind speed to kilometres per hour', () => {
    const result = summarizeRoute(makeRoute());

    expect(result.windSpeed.minimum).toBe(18);
    expect(result.windSpeed.maximum).toBe(36);
  });

  it('excludes missing wind gust measurements', () => {
    const result = summarizeRoute(makeRoute());

    expect(result.windGusts.maximum).toBe(36);
    expect(result.windGusts.availableSamples).toBe(1);
  });

  it('calculates average humidity', () => {
    const result = summarizeRoute(makeRoute());

    expect(result.humidity.average).toBe(70);
  });

  it('calculates complete and partial coverage', () => {
    const result = summarizeRoute(makeRoute());

    expect(result.coverage.available).toBe(1);
    expect(result.coverage.partial).toBe(1);
    expect(result.coverage.unavailable).toBe(1);
    expect(result.coverage.percentage)
      .toBeCloseTo(66.6667, 3);
  });

  it('handles weather not requested', () => {
    const route = makeRoute();

    route.samples = route.samples.map(sample => ({
      ...sample,
      weather_status: 'not_requested',
      forecast: undefined,
    }));

    const result = summarizeRoute(route);

    expect(result.coverage.notRequested).toBe(3);
    expect(result.temperature.average).toBeNull();
  });

  it('handles an empty route sample array', () => {
    const route = makeRoute();
    route.samples = [];

    const result = summarizeRoute(route);

    expect(result.coverage.percentage).toBeNull();
    expect(result.visibility.minimum).toBeNull();
  });

  it('compares multiple routes independently', () => {
    const results = compareRoutes([
      makeRoute('route-1', 120),
      makeRoute('route-2', 145),
      makeRoute('route-3', 160),
    ]);

    expect(results).toHaveLength(3);
    expect(results.map(item => item.distanceKm))
      .toEqual([120, 145, 160]);
  });

  it('handles no available routes', () => {
    expect(compareRoutes([])).toEqual([]);
  });

  it('does not modify the original route', () => {
    const route = makeRoute();
    const before = JSON.stringify(route);

    summarizeRoute(route);

    expect(JSON.stringify(route)).toBe(before);
  });
});
