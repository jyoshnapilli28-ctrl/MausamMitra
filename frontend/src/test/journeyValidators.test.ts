import { describe, expect, it } from 'vitest';

import { validateJourneyResponse } from '@/api/validators';

import type {
  JourneyResponse,
  JourneyWeatherStatus,
} from '@/api/types';

import { makeJourneyResponse } from './fixtures/journey';

describe('Journey response validation', () => {

  const modes: JourneyWeatherStatus[] = [
    'available',
    'partial',
    'unavailable',
    'not_requested',
  ];

  it.each(modes)(
    'accepts valid %s weather response',
    mode => {
      const response = makeJourneyResponse(mode);

      expect(
        validateJourneyResponse(response)
      ).toEqual(response);
    }
  );

  it('preserves zero-valued weather measurements', () => {
    const result = validateJourneyResponse(
      makeJourneyResponse()
    );

    const weather =
      result.routes[0]!.samples[0]!.forecast!.weather!;

    expect(weather.rain_mm).toBe(0);
    expect(weather.precipitation_probability_pct).toBe(0);
  });

  it('preserves nearby locality names', () => {
    const result = validateJourneyResponse(
      makeJourneyResponse()
    );

    expect(
      result.routes[0]!.samples[1]!.location?.locality
    ).toBe('Test Town B');
  });

  it('accepts older responses without geography', () => {
    const response = makeJourneyResponse('not_requested');

    delete response.geography_summary;

    for (const sample of response.routes[0]!.samples) {
      delete sample.location;
    }

    expect(
      validateJourneyResponse(response).total_samples
    ).toBe(3);
  });

  it('accepts state-only geographical fallback', () => {
    const response = makeJourneyResponse();

    const location =
      response.routes[0]!.samples[1]!.location!;

    Object.assign(location, {
      locality: null,
      geonameid: null,
      distance_km: null,
      feature_code: null,
      display_name: 'Delhi',
      status: 'unavailable',
    });

    Object.assign(response.geography_summary!, {
      resolved_samples: 2,
      state_only_samples: 1,
      coverage_pct: 66.67,
    });

    const result = validateJourneyResponse(response);

    expect(
      result.geography_summary?.state_only_samples
    ).toBe(1);
  });

  const invalidCases: [
    string,
    (response: JourneyResponse) => void
  ][] = [

    ['invalid origin latitude', r => {
      r.origin.latitude = 100;
    }],

    ['invalid destination longitude', r => {
      r.destination.longitude = 200;
    }],

    ['negative route distance', r => {
      r.routes[0]!.distance_km = -10;
    }],

    ['route exceeding distance limit', r => {
      r.routes[0]!.distance_km = 5001;
    }],

    ['invalid route duration', r => {
      r.routes[0]!.duration_minutes = 0;
    }],

    ['incorrect geometry count', r => {
      r.routes[0]!.geometry_points = 10;
    }],

    ['incorrect sample count', r => {
      r.routes[0]!.sample_count = 4;
    }],

    ['incorrect overall sample count', r => {
      r.total_samples = 5;
    }],

    ['incorrect planned route count', r => {
      r.planned_routes = 2;
    }],

    ['invalid sample sequence', r => {
      r.routes[0]!.samples[1]!.sample_id = 1;
    }],

    ['missing route starting fraction', r => {
      r.routes[0]!.samples[0]!.geometry_fraction = 0.2;
    }],

    ['missing route ending fraction', r => {
      r.routes[0]!.samples[2]!.geometry_fraction = 0.8;
    }],

    ['invalid departure timezone', r => {
      r.departure_time = '2026-12-19T10:00:00';
    }],

    ['invalid relative humidity', r => {
      r.routes[0]!.samples[0]!
        .forecast!.weather!.relative_humidity_pct = 150;
    }],

    ['invalid precipitation probability', r => {
      r.routes[0]!.samples[0]!
        .forecast!.weather!.precipitation_probability_pct = 101;
    }],

    ['invalid weather condition code', r => {
      r.routes[0]!.samples[0]!
        .forecast!.weather!.weather_code = 999;
    }],

    ['negative visibility', r => {
      r.routes[0]!.samples[0]!
        .forecast!.weather!.provider_visibility_m = -100;
    }],

    ['invalid forecast time difference', r => {
      r.routes[0]!.samples[0]!
        .forecast!.time_difference_minutes = 45;
    }],

    ['incorrect missing weather fields', r => {
      r.routes[0]!.samples[0]!
        .forecast!.weather!.temperature_c = null;
    }],

    ['incorrect weather coverage', r => {
      r.weather_summary!.coverage_pct = 50;
    }],

    ['incorrect geography coverage', r => {
      r.geography_summary!.coverage_pct = 20;
    }],

    ['locality exceeding distance limit', r => {
      r.routes[0]!.samples[0]!.location!.distance_km = 50;
    }],

    ['false locality accuracy claim', r => {
      r.routes[0]!.samples[0]!.location!.approximate = false;
    }],

    ['unexpected external geography requests', r => {
      r.geography_summary!.external_lookup_requests = 1;
    }],
  ];

  it.each(invalidCases)(
    'rejects %s',
    (_label, modify) => {

      const response = makeJourneyResponse();

      modify(response);

      expect(
        () => validateJourneyResponse(response)
      ).toThrow();
    }
  );
});
