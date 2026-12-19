import type { JourneyRoute } from '@/api/types';

export interface MetricSummary {
  minimum: number | null;
  maximum: number | null;
  average: number | null;
  availableSamples: number;
  totalSamples: number;
}

export function summarizeMetric(
  values: (number | null | undefined)[],
): MetricSummary {

  const valid = values.filter(
    (value): value is number =>
      typeof value === 'number' &&
      Number.isFinite(value)
  );

  return {
    minimum: valid.length
      ? Math.min(...valid)
      : null,

    maximum: valid.length
      ? Math.max(...valid)
      : null,

    average: valid.length
      ? valid.reduce((sum, value) => sum + value, 0)
        / valid.length
      : null,

    availableSamples: valid.length,
    totalSamples: values.length,
  };
}

export function summarizeRoute(route: JourneyRoute) {

  const samples = route.samples;

  const weather = samples.map(
    sample => sample.forecast?.weather
  );

  const available = samples.filter(
    sample => sample.weather_status === 'available'
  ).length;

  const partial = samples.filter(
    sample => sample.weather_status === 'partial'
  ).length;

  const unavailable = samples.filter(
    sample => sample.weather_status === 'unavailable'
  ).length;

  const notRequested = samples.filter(
    sample => sample.weather_status === 'not_requested'
  ).length;

  return {
    routeId: route.route_id,

    distanceKm: route.distance_km,
    durationMinutes: route.duration_minutes,

    departure: route.estimated_departure,
    arrival: route.estimated_arrival,

    temperature: summarizeMetric(
      weather.map(item => item?.temperature_c)
    ),

    visibility: summarizeMetric(
      weather.map(item =>
        item?.provider_visibility_m == null
          ? null
          : item.provider_visibility_m / 1000
      )
    ),

    precipitation: summarizeMetric(
      weather.map(
        item => item?.precipitation_probability_pct
      )
    ),

    windSpeed: summarizeMetric(
      weather.map(item =>
        item?.wind_speed_ms == null
          ? null
          : item.wind_speed_ms * 3.6
      )
    ),

    windGusts: summarizeMetric(
      weather.map(item =>
        item?.wind_gusts_ms == null
          ? null
          : item.wind_gusts_ms * 3.6
      )
    ),

    humidity: summarizeMetric(
      weather.map(
        item => item?.relative_humidity_pct
      )
    ),

    coverage: {
      total: samples.length,
      available,
      partial,
      unavailable,
      notRequested,

      percentage: samples.length
        ? (available + partial)
          / samples.length * 100
        : null,
    },
  };
}

export type RouteComparisonSummary =
  ReturnType<typeof summarizeRoute>;

export function compareRoutes(
  routes: JourneyRoute[],
): RouteComparisonSummary[] {
  return routes.map(summarizeRoute);
}
