import { useState } from 'react';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

import type { ForecastRecord } from '@/api/types';

interface WeatherTrendChartProps {
  records: ForecastRecord[];
}

const METRICS = [
  {
    key: 'temperature',
    label: 'Temperature',
    unit: '°C',
    color: '#D97706',
  },
  {
    key: 'humidity',
    label: 'Humidity',
    unit: '%',
    color: '#0284C7',
  },
  {
    key: 'wind',
    label: 'Wind speed',
    unit: ' km/h',
    color: '#13865B',
  },
  {
    key: 'visibility',
    label: 'Visibility',
    unit: ' km',
    color: '#7C3AED',
  },
] as const;

type MetricKey = typeof METRICS[number]['key'];

function formatTime(timestamp: string) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(timestamp));
}

export function WeatherTrendChart({
  records,
}: WeatherTrendChartProps) {
  const [metric, setMetric] =
    useState<MetricKey>('temperature');

  const [hours, setHours] = useState(24);

  const selected =
    METRICS.find((item) => item.key === metric)
    ?? METRICS[0];

  const ordered = [...records]
    .filter(record => Number.isFinite(Date.parse(record.timestamp)))
    .sort(
      (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)
    );

  const firstTimestamp = ordered[0]
    ? Date.parse(ordered[0].timestamp)
    : 0;

  const cutoff = firstTimestamp + hours * 3600000;

  const windowRecords = ordered.filter(
    record => Date.parse(record.timestamp) < cutoff
  );

  const data = windowRecords.map((record) => ({
    time: formatTime(record.timestamp),
    temperature: record.temperature_c,
    humidity: record.relative_humidity_pct,
    wind: Number((record.wind_speed_ms * 3.6).toFixed(1)),
    visibility: Number(
      (record.provider_visibility_m / 1000).toFixed(2)
    ),
  }));

  if (data.length === 0) return null;

  const lastRecord = windowRecords[windowRecords.length - 1];

  const spanHours = lastRecord
    ? (Date.parse(lastRecord.timestamp) - firstTimestamp) / 3600000
    : 0;

  const values = data.map((item) => item[metric]);

  const minimum = Math.min(...values);
  const maximum = Math.max(...values);

  const average =
    values.reduce((sum, value) => sum + value, 0)
    / values.length;

  return (
    <section className="mm-card p-5 md:p-7">

      <h2 className="text-xl font-bold">
        Weather trends
      </h2>

      <p className="mm-muted mt-2 text-sm">
        Explore upcoming hourly weather forecasts.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {METRICS.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={metric === item.key}
            onClick={() => setMetric(item.key)}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
              metric === item.key
                ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {[12, 24, 48, 72].map((count) => (
          <button
            key={count}
            type="button"
            aria-pressed={hours === count}
            onClick={() => setHours(count)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold ${
              hours === count
                ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            Next {count}h
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          ['Minimum', minimum],
          ['Average', average],
          ['Maximum', maximum],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl bg-slate-50 p-4"
          >
            <p className="text-xs text-slate-500">
              {label}
            </p>

            <p className="mt-2 text-lg font-bold">
              {Number(value).toFixed(1)}
              {selected.unit}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 h-[320px] min-w-0">

        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 15,
              bottom: 15,
              left: 5,
            }}
          >
            <CartesianGrid
              stroke="#E2E8F0"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: '#64748B' }}
              minTickGap={45}
              tickLine={false}
            />

            <YAxis
              tick={{ fontSize: 11, fill: '#64748B' }}
              tickLine={false}
              domain={
                metric === 'humidity'
                  ? [0, 100]
                  : ['auto', 'auto']
              }
              unit={selected.unit}
              width={70}
            />

            <Tooltip
              formatter={(value: number) => [
                `${value.toFixed(1)}${selected.unit}`,
                selected.label,
              ]}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #E2E8F0',
                color: '#142D4E',
              }}
            />

            <Area
              type="linear"
              dataKey={metric}
              stroke={selected.color}
              fill={selected.color}
              fillOpacity={0.12}
              strokeWidth={2.5}
              isAnimationActive={false}
              connectNulls={false}
            />

          </AreaChart>
        </ResponsiveContainer>

      </div>

      <p className="mm-muted mt-4 text-xs">
        Showing {data.length} available hourly forecasts
        within the selected {hours}-hour window.
        First-to-last forecast span: {spanHours.toFixed(0)} hours.
        All timestamps are displayed in IST.
        Source: Open-Meteo.
      </p>

    </section>
  );
}
