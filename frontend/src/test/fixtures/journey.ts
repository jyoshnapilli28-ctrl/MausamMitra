import type {
  JourneyResponse,
  JourneySample,
  JourneyWeatherStatus,
  JourneyWeatherValues,
  JourneyWeatherCoverage,
} from '@/api/types';

export function makeJourneyResponse(
  mode: JourneyWeatherStatus = 'available',
): JourneyResponse {

  const timestamps = [
    '2026-12-19T10:00:00Z',
    '2026-12-19T11:00:00Z',
    '2026-12-19T12:00:00Z',
  ];

  const names = [
    'Test City A',
    'Test Town B',
    'Test City C',
  ];

  const samples: JourneySample[] = timestamps.map(
    (timestamp, index) => {

      const latitude = 28.5 + index * 0.2;
      const longitude = 77.1;

      const weatherStatus: JourneyWeatherStatus =
        mode === 'partial'
          ? index === 0
            ? 'available'
            : index === 1
              ? 'partial'
              : 'unavailable'
          : mode;

      const sample: JourneySample = {
        sample_id: index + 1,
        latitude,
        longitude,
        geometry_fraction: index / 2,
        distance_from_origin_km: index * 22.25,
        estimated_elapsed_minutes: index * 60,
        estimated_timestamp: timestamp,
        weather_status: weatherStatus,

        location: {
          locality: names[index]!,
          district: null,
          state: 'Delhi',
          geonameid: String(1000 + index),
          distance_km: 0.5,
          feature_code: 'PPL',
          display_name: `Near ${names[index]}`,
          status: 'available',
          approximate: true,
          source: 'GeoNames',
        },
      };

      if (weatherStatus === 'not_requested') {
        return sample;
      }

      if (weatherStatus === 'unavailable') {
        sample.forecast = {
          status: 'unavailable',
          reason: 'Forecast unavailable',
        };

        return sample;
      }

      const weather: JourneyWeatherValues = {
        temperature_c:
          weatherStatus === 'partial' ? null : 20 + index,

        dew_point_c: 15,
        relative_humidity_pct: 75,
        feels_like_c: 21,
        precipitation_probability_pct: 0,
        precipitation_mm: 0,
        rain_mm: 0,
        snowfall_cm: 0,
        weather_code: 1,
        cloud_cover_pct: 20,
        provider_visibility_m: 8000,
        wind_speed_ms: 3,
        wind_gusts_ms: 5,
        is_day: 1,
      };

      sample.forecast = {
        status: weatherStatus,
        forecast_timestamp: timestamp,
        time_difference_minutes: 0,
        weather,

        missing_fields:
          weatherStatus === 'partial'
            ? ['temperature_c']
            : [],

        grid_latitude: latitude,
        grid_longitude: longitude,
        grid_distance_km: 0,
      };

      return sample;
    }
  );

  const available = samples.filter(
    s => s.weather_status === 'available'
  ).length;

  const partial = samples.filter(
    s => s.weather_status === 'partial'
  ).length;

  const unavailable = samples.filter(
    s => s.weather_status === 'unavailable'
  ).length;

  const coverage: JourneyWeatherCoverage = {
    total_samples: samples.length,
    available_samples: available,
    partial_samples: partial,
    unavailable_samples: unavailable,

    coverage_pct: Number(
      ((available + partial) / samples.length * 100)
        .toFixed(2)
    ),
  };

  return {
    application: 'MausamMitra',
    planner_version: '0.3.0',
    status: 'routes_ready',

    origin: {
      latitude: 28.5,
      longitude: 77.1,
    },

    destination: {
      latitude: 28.9,
      longitude: 77.1,
    },

    departure_time: timestamps[0]!,
    generated_at: '2026-12-19T09:00:00Z',

    available_routes: 1,
    planned_routes: 1,
    total_samples: 3,

    routes: [{
      route_id: 'route_1',
      distance_km: 44.5,
      duration_minutes: 120,

      geometry: {
        type: 'LineString',
        coordinates: samples.map(
          s => [s.longitude, s.latitude]
        ),
      },

      geometry_points: 3,
      provider: 'OSRM',
      traffic_validated: false,
      disclaimer: 'Synthetic test route',

      estimated_departure: timestamps[0]!,
      estimated_arrival: timestamps[2]!,

      sampling_interval_km: 22.25,
      sample_count: 3,
      samples,

      ...(mode !== 'not_requested'
        ? { weather_summary: coverage }
        : {}),
    }],

    skipped_routes: [],

    weather_status: mode,
    ml_status: 'not_requested',
    traffic_validated: false,
    road_level_validated: false,

    ...(mode !== 'not_requested'
      ? {
          weather_summary: {
            ...coverage,
            status: mode,
            provider: 'Open-Meteo',
            retrieved_at: timestamps[0]!,
            request_count: 1,
            unique_locations: 3,
            road_level_validated: false,
            disclaimer: 'Synthetic weather forecast',
          },
        }
      : {}),

    geography_summary: {
      provider: 'GeoNames',
      method: 'offline_nearest_populated_place',
      total_samples: 3,
      resolved_samples: 3,
      state_only_samples: 0,
      unavailable_samples: 0,
      unique_coordinates: 3,
      coverage_pct: 100,
      approximate: true,
      external_lookup_requests: 0,
      disclaimer: 'Approximate locality names',
    },

    attribution: {
      maps: 'OpenStreetMap contributors',
      routing: 'OSRM',
      localities: 'GeoNames',
      boundaries: 'geoBoundaries / DataMeet',

      ...(mode !== 'not_requested'
        ? { weather: 'Open-Meteo' }
        : {}),
    },

    disclaimer: 'Synthetic journey for automated testing',
  };
}
