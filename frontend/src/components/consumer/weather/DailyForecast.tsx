import { useState } from 'react';

import {
  Sunrise,
  Sunset,
  Sun,
  Umbrella,
  Wind,
  Droplets,
  Snowflake,
  Thermometer,
} from 'lucide-react';

import type { DailyForecastResponse } from '@/api/types';

import { getWeatherCondition } from './WeatherCondition';

function formatNumber(
  value: number | null,
  unit = '',
  decimals = 1
) {
  return value !== null && Number.isFinite(value)
    ? `${value.toFixed(decimals)}${unit}`
    : 'Unavailable';
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(date));
}

function formatSolarTime(value: string | null) {
  if (!value) return 'Unavailable';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value));
}

function formatDuration(seconds: number | null) {
  if (seconds === null) return 'Unavailable';

  const minutes = Math.floor(seconds / 60);

  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export function DailyForecast({
  forecast,
}: {
  forecast: DailyForecastResponse;
}) {
  const [selectedDate, setSelectedDate] = useState('');

  const records = forecast.records;

  const selected =
    records.find((record) => record.date === selectedDate)
    ?? records[0];

  if (!selected) return null;

  const temperatures = records.flatMap((record) =>
    [record.temperature_min_c, record.temperature_max_c]
      .filter((value): value is number => value !== null)
  );

  const globalMin = temperatures.length
    ? Math.min(...temperatures)
    : 0;

  const globalMax = temperatures.length
    ? Math.max(...temperatures)
    : 1;

  const range = Math.max(globalMax - globalMin, 1);

  const metrics = [
    {
      label: 'Sunrise',
      value: formatSolarTime(selected.sunrise),
      Icon: Sunrise,
    },
    {
      label: 'Sunset',
      value: formatSolarTime(selected.sunset),
      Icon: Sunset,
    },
    {
      label: 'Daylight duration',
      value: formatDuration(selected.daylight_duration_seconds),
      Icon: Sun,
    },
    {
      label: 'Maximum UV index',
      value: formatNumber(selected.uv_index_max),
      Icon: Sun,
    },
    {
      label: 'Maximum hourly precipitation chance',
      value: formatNumber(
        selected.precipitation_probability_max_pct, '%', 0
      ),
      Icon: Umbrella,
    },
    {
      label: 'Total precipitation',
      value: formatNumber(selected.precipitation_mm, ' mm'),
      Icon: Droplets,
    },
    {
      label: 'Rainfall',
      value: formatNumber(selected.rain_mm, ' mm'),
      Icon: Droplets,
    },
    {
      label: 'Snowfall',
      value: formatNumber(selected.snowfall_cm, ' cm'),
      Icon: Snowflake,
    },
    {
      label: 'Maximum wind speed',
      value: formatNumber(
        selected.wind_speed_max_ms === null
          ? null
          : selected.wind_speed_max_ms * 3.6,
        ' km/h'
      ),
      Icon: Wind,
    },
    {
      label: 'Maximum wind gusts',
      value: formatNumber(
        selected.wind_gusts_max_ms === null
          ? null
          : selected.wind_gusts_max_ms * 3.6,
        ' km/h'
      ),
      Icon: Wind,
    },
    {
      label: 'Minimum feels like',
      value: formatNumber(selected.feels_like_min_c, '°C'),
      Icon: Thermometer,
    },
    {
      label: 'Maximum feels like',
      value: formatNumber(selected.feels_like_max_c, '°C'),
      Icon: Thermometer,
    },
  ];

  return (
    <section className="space-y-5">
      <div className="mm-card p-5 md:p-6">
        <h2 className="text-xl font-bold">
          {records.length}-day forecast
        </h2>

        <p className="mm-muted mt-1 text-sm">
          Select a day to explore detailed weather conditions.
          All dates follow Indian Standard Time.
        </p>

        <div className="mt-5 space-y-2">
          {records.map((record) => {
            const { label, Icon } =
              getWeatherCondition(record.weather_code, 1);

            const min = record.temperature_min_c;
            const max = record.temperature_max_c;

            const active = record.date === selected.date;

            return (
              <button
                key={record.date}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedDate(record.date)}
                className={`w-full rounded-xl border p-3 text-left
                  transition-colors ${
                    active
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
              >
                <div className="grid grid-cols-[1fr_auto] items-center gap-3 md:grid-cols-[110px_1fr_100px_1fr]">

                  <span className="text-sm font-semibold">
                    {formatDate(record.date)}
                  </span>

                  <div className="flex items-center gap-2">
                    <Icon
                      size={24}
                      className="shrink-0 text-amber-600"
                      aria-hidden="true"
                    />
                    <span className="text-sm">{label}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-sky-700">
                    <Umbrella size={16} aria-hidden="true" />
                    {formatNumber(
                      record.precipitation_probability_max_pct,
                      '%',
                      0
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-600">
                      {formatNumber(min, '°')}
                    </span>

                    <div className="relative h-2 min-w-8 flex-1 rounded-full bg-slate-200">
                      {min !== null && max !== null && (
                        <div
                          className="absolute h-2 rounded-full bg-gradient-to-r from-sky-400 to-amber-500"
                          style={{
                            left: `${(min - globalMin) / range * 100}%`,
                            width: `${(max - min) / range * 100}%`,
                          }}
                        />
                      )}
                    </div>

                    <span className="text-xs font-bold">
                      {formatNumber(max, '°')}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mm-muted mt-4 text-xs">
          Percentages represent the maximum hourly
          precipitation probability for each day.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-bold">
          Daily details · {formatDate(selected.date)}
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metrics.map(({ label, value, Icon }) => (
            <div key={label} className="mm-card p-4">
              <Icon
                size={24}
                className="text-emerald-800"
                aria-hidden="true"
              />

              <p className="mm-muted mt-2 text-xs">
                {label}
              </p>

              <p className="mt-2 break-words text-lg font-bold">
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
