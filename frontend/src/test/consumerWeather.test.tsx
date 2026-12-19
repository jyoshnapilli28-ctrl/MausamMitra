import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import {
  validateWeatherForecastResponse,
} from '@/api/validators';

import {
  getWeatherCondition,
} from '@/components/consumer/weather/WeatherCondition';

import {
  AdvancedWeatherMetrics,
} from '@/components/consumer/weather/AdvancedWeatherMetrics';

import {
  DailyForecast,
} from '@/components/consumer/weather/DailyForecast';

import type {
  DailyForecastResponse,
  ForecastRecord,
} from '@/api/types';

const hourly: ForecastRecord = {
  timestamp: '2026-12-19T12:00:00Z',
  temperature_c: 25,
  dew_point_c: 20,
  relative_humidity_pct: 75,
  wind_speed_ms: 4,
  provider_visibility_m: 8000,
  feels_like_c: 27,
  precipitation_probability_pct: 60,
  precipitation_mm: 2,
  rain_mm: 2,
  snowfall_cm: 0,
  weather_code: 61,
  wind_gusts_ms: 10,
  cloud_cover_pct: 80,
  is_day: 1,
};

const daily: DailyForecastResponse = {
  provider: 'Open-Meteo',
  timezone: 'Asia/Kolkata',
  records_count: 2,
  records: [19, 20].map((day) => ({
    date: `2026-12-${day}`,
    weather_code: 2,
    temperature_max_c: 28,
    temperature_min_c: 20,
    feels_like_max_c: 30,
    feels_like_min_c: 21,
    daylight_duration_seconds: 40000,
    precipitation_mm: 2,
    precipitation_probability_max_pct: 60,
    rain_mm: 2,
    snowfall_cm: 0,
    wind_speed_max_ms: 5,
    wind_gusts_max_ms: 10,
    uv_index_max: day === 19 ? 5 : 7,
    sunrise: `2026-12-${day}T06:20:00+05:30`,
    sunset: `2026-12-${day}T17:30:00+05:30`,
  })),
};

function makeResponse() {
  return {
    provider: 'Open-Meteo',
    requested_latitude: 17.6868,
    requested_longitude: 83.2185,
    grid_latitude: 17.7,
    grid_longitude: 83.2,
    retrieved_at: '2026-12-19T11:00:00Z',
    timezone: 'UTC',
    records_count: 1,
    skipped_records: 0,
    records: [{ ...hourly }],
  };
}

describe('Weather condition mapping', () => {
  it.each([
    [0, 'Clear sky'],
    [2, 'Partly cloudy'],
    [3, 'Overcast'],
    [45, 'Fog'],
    [51, 'Drizzle'],
    [61, 'Rain'],
    [71, 'Snowfall'],
    [95, 'Thunderstorm'],
    [99, 'Thunderstorm with hail'],
    [999, 'Condition unavailable'],
  ] as const)('maps WMO code %s', (code, label) => {
    expect(getWeatherCondition(code, 1).label).toBe(label);
  });

  it('uses different day and night icons', () => {
    expect(getWeatherCondition(0, 1).Icon)
      .not.toBe(getWeatherCondition(0, 0).Icon);
  });

  it('handles missing weather codes', () => {
    expect(getWeatherCondition(null).label)
      .toBe('Condition unavailable');
  });
});

describe('Weather response validation', () => {
  it('preserves valid hourly parameters', () => {
    const result = validateWeatherForecastResponse(
      makeResponse()
    );

    expect(result.records[0]?.temperature_c).toBe(25);
    expect(result.records[0]?.weather_code).toBe(61);
    expect(result.records[0]?.rain_mm).toBe(2);
  });

  it('rejects invalid precipitation probability', () => {
    const payload = makeResponse();

    payload.records[0]!.precipitation_probability_pct = 150;

    const result = validateWeatherForecastResponse(payload);

    expect(
      result.records[0]?.precipitation_probability_pct
    ).toBeNull();
  });

  it('rejects invalid weather codes', () => {
    const payload = makeResponse();
    payload.records[0]!.weather_code = 999;

    const result = validateWeatherForecastResponse(payload);

    expect(result.records[0]?.weather_code).toBeNull();
  });

  it('preserves valid daily forecast records', () => {
    const result = validateWeatherForecastResponse({
      ...makeResponse(),
      daily,
      daily_status: 'available',
    });

    expect(result.daily_status).toBe('available');
    expect(result.daily?.records_count).toBe(2);
  });

  it('preserves hourly data when daily data fails', () => {
    const result = validateWeatherForecastResponse({
      ...makeResponse(),
      daily: null,
      daily_status: 'unavailable',
    });

    expect(result.daily).toBeNull();
    expect(result.daily_status).toBe('unavailable');
    expect(result.records).toHaveLength(1);
  });

  it('rejects malformed daily record counts', () => {
    const result = validateWeatherForecastResponse({
      ...makeResponse(),
      daily: { ...daily, records_count: 7 },
      daily_status: 'available',
    });

    expect(result.daily).toBeNull();
    expect(result.daily_status).toBe('unavailable');
    expect(result.records).toHaveLength(1);
  });

  it('rejects invalid daily timezone', () => {
    const result = validateWeatherForecastResponse({
      ...makeResponse(),
      daily: { ...daily, timezone: 'UTC' },
      daily_status: 'available',
    });

    expect(result.daily).toBeNull();
    expect(result.records).toHaveLength(1);
  });
});

describe('Advanced weather metrics', () => {
  it('renders weather parameters', () => {
    render(<AdvancedWeatherMetrics record={hourly} />);

    expect(screen.getByText('Feels like')).toBeInTheDocument();
    expect(screen.getByText('27.0°C')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
    expect(screen.getByText('36.0 km/h')).toBeInTheDocument();
  });

  it('displays unavailable values rather than zero', () => {
    render(
      <AdvancedWeatherMetrics
        record={{ ...hourly, feels_like_c: null }}
      />
    );

    expect(screen.getByText('Unavailable'))
      .toBeInTheDocument();
  });
});

describe('Daily forecast interaction', () => {
  it('renders available forecast days', () => {
    render(<DailyForecast forecast={daily} />);

    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getByText('Sunrise')).toBeInTheDocument();
    expect(screen.getByText('Sunset')).toBeInTheDocument();
  });

  it('updates selected day details', () => {
    render(<DailyForecast forecast={daily} />);

    const buttons = screen.getAllByRole('button');

    expect(buttons[0]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(buttons[1]!);

    expect(buttons[0]).toHaveAttribute('aria-pressed', 'false');
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('7.0')).toBeInTheDocument();
  });
});
