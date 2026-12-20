import { useState } from 'react';

import {
  AreaChart,
  ReferenceLine,
  ReferenceDot,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import {
  Activity,
  Thermometer,
  Eye,
  CloudRain,
  Wind,
  Droplets,
} from 'lucide-react';

import type { JourneyRoute } from '@/api/types';


interface JourneyWeatherTrendsProps {
  weatherProvider?: string;
  route: JourneyRoute;
  originLabel: string;
  destinationLabel: string;
  selectedSampleId: number | null;
  onSelectSample: (id: number | null) => void;
}


const METRICS = [
  {
    key: 'temperature_c',
    label: 'Temperature',
    unit: '°C',
    color: '#d97706',
    multiplier: 1,
    Icon: Thermometer,
  },
  {
    key: 'provider_visibility_m',
    label: 'Visibility',
    unit: 'km',
    color: '#0284c7',
    multiplier: 0.001,
    Icon: Eye,
  },
  {
    key: 'precipitation_probability_pct',
    label: 'Precipitation chance',
    unit: '%',
    color: '#2563eb',
    multiplier: 1,
    Icon: CloudRain,
  },
  {
    key: 'wind_speed_ms',
    label: 'Wind speed',
    unit: 'km/h',
    color: '#13865b',
    multiplier: 3.6,
    Icon: Wind,
  },
  {
    key: 'wind_gusts_ms',
    label: 'Wind gusts',
    unit: 'km/h',
    color: '#0d9488',
    multiplier: 3.6,
    Icon: Wind,
  },
  {
    key: 'relative_humidity_pct',
    label: 'Humidity',
    unit: '%',
    color: '#64748b',
    multiplier: 1,
    Icon: Droplets,
  },
] as const;


type MetricKey = typeof METRICS[number]['key'];


export function JourneyWeatherTrends({
  weatherProvider = 'Open-Meteo',
  route,
  originLabel,
  destinationLabel,
  selectedSampleId,
  onSelectSample,
}: JourneyWeatherTrendsProps) {

  const [selectedMetric, setSelectedMetric] =
    useState<MetricKey>('temperature_c');

  const metric = METRICS.find(
    item => item.key === selectedMetric
  ) ?? METRICS[0];

  const data = route.samples.map((sample, index) => {

    const raw =
      sample.forecast?.weather?.[metric.key];

    const value =
      raw != null && Number.isFinite(raw)
        ? Number(
            (raw * metric.multiplier).toFixed(2)
          )
        : null;

    const location = index === 0
      ? originLabel
      : index === route.samples.length - 1
        ? destinationLabel
        : sample.location?.display_name ??
          'Location unavailable';

    return {
      sampleId: sample.sample_id,
      distance: Number(
        sample.distance_from_origin_km.toFixed(2)
      ),
      location,
      value,
      arrival: new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).format(new Date(sample.estimated_timestamp)),
    };
  });

  const selectedPoint = data.find(
    point => point.sampleId === selectedSampleId
  );

  const values = data
    .map(item => item.value)
    .filter(
      (value): value is number => value !== null
    );

  const minimum = values.length
    ? Math.min(...values)
    : null;

  const maximum = values.length
    ? Math.max(...values)
    : null;

  const average = values.length
    ? values.reduce((sum, value) => sum + value, 0)
      / values.length
    : null;

  const stats = [
    { label: 'Minimum', value: minimum },
    { label: 'Sample average', value: average },
    { label: 'Maximum', value: maximum },
  ];

  return (
    <section
      className="mm-card overflow-hidden"
      aria-label="Journey weather trends"
    >

      <div className="bg-[#142D4E] p-5 text-white md:p-6">

        <div className="flex items-center gap-3">

          <Activity
            size={25}
            className="text-emerald-300"
            aria-hidden="true"
          />

          <h2 className="text-xl font-bold">
            Journey weather trends
          </h2>

        </div>

        <p className="mt-2 text-sm text-slate-200">
          {originLabel} to {destinationLabel}
        </p>

        <p className="mt-2 text-xs text-slate-300">
          Explore how forecast conditions vary
          across your selected route.
        </p>

      </div>

      <div className="space-y-5 p-4 md:p-6">

        <div className="flex flex-wrap gap-2">

          {METRICS.map(item => (

            <button
              key={item.key}
              type="button"
              aria-pressed={selectedMetric === item.key}
              onClick={() => setSelectedMetric(item.key)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                selectedMetric === item.key
                  ? 'border-[#142D4E] bg-[#142D4E] text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >

              <item.Icon
                size={16}
                aria-hidden="true"
              />

              {item.label}

            </button>

          ))}

        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

          {stats.map(stat => (

            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >

              <p className="text-xs text-slate-500">
                {stat.label}
              </p>

              <p
                className="mt-2 text-2xl font-bold"
                style={{ color: metric.color }}
              >

                {stat.value === null
                  ? 'Unavailable'
                  : `${stat.value.toFixed(1)} ${metric.unit}`}

              </p>

            </div>

          ))}

        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">

          <h3 className="font-semibold text-[#142D4E]">
            {metric.label} along the route
          </h3>

          <span className="text-xs text-slate-500">
            {values.length}/{data.length} measurements
          </span>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">

          <label
            htmlFor="journey-chart-location"
            className="text-xs font-semibold text-[#142D4E]"
          >
            Explore a location
          </label>

          <select
            id="journey-chart-location"
            value={selectedSampleId ?? ''}
            onChange={event =>
              onSelectSample(
                event.target.value === ''
                  ? null
                  : Number(event.target.value)
              )
            }
            className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">All locations</option>

            {data.map(point => (
              <option
                key={point.sampleId}
                value={point.sampleId}
              >
                {point.location} · {point.distance} km
              </option>
            ))}
          </select>

          {selectedPoint && (
            <p
              role="status"
              className="w-full text-xs font-semibold text-emerald-800"
            >
              {selectedPoint.location}: {' '}
              {selectedPoint.value === null
                ? 'Unavailable'
                : `${selectedPoint.value} ${metric.unit}`}
            </p>
          )}

        </div>

        {values.length > 0 ? (

          <div className="h-[280px] w-full min-w-0 md:h-[340px]">

            <ResponsiveContainer width="100%" height="100%">

              <AreaChart
                data={data}
                onClick={event => {
                  const index = event?.activeTooltipIndex;

                  if (
                    typeof index === 'number' &&
                    data[index]
                  ) {
                    onSelectSample(data[index].sampleId);
                  }
                }}
                margin={{
                  top: 15,
                  right: 20,
                  left: 0,
                  bottom: 30,
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  vertical={false}
                />

                <XAxis
                  dataKey="distance"
                  type="number"
                  domain={['dataMin', 'dataMax']}
                  tick={{ fontSize: 11 }}
                  tickFormatter={value =>
                    `${Math.round(Number(value))}`
                  }
                  label={{
                    value: 'Distance from origin (km)',
                    position: 'insideBottom',
                    offset: -15,
                    fontSize: 11,
                  }}
                />

                <YAxis
                  tick={{ fontSize: 11 }}
                  domain={
                    metric.unit === '%'
                      ? [0, 100]
                      : metric.key === 'temperature_c'
                        ? ['auto', 'auto']
                        : [0, 'auto']
                  }
                  unit={` ${metric.unit}`}
                  width={65}
                />

                <Tooltip
                  content={({ active, payload }) => {

                    const point = payload?.[0]?.payload;

                    if (!active || !point) return null;

                    return (
                      <div className="max-w-[240px] space-y-1 rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">

                        <p className="font-bold text-[#142D4E]">
                          {point.location}
                        </p>

                        <p className="text-slate-500">
                          {point.distance} km from origin
                        </p>

                        <p className="text-slate-500">
                          {point.arrival} IST
                        </p>

                        <p
                          className="pt-1 font-bold"
                          style={{ color: metric.color }}
                        >
                          {metric.label}:{' '}
                          {point.value == null
                            ? 'Unavailable'
                            : `${point.value} ${metric.unit}`}
                        </p>

                      </div>
                    );
                  }}
                />

                <Area
                  type="linear"
                  dataKey="value"
                  stroke={metric.color}
                  strokeWidth={2.5}
                  fill={metric.color}
                  fillOpacity={0.08}
                  connectNulls={false}
                  isAnimationActive={false}
                  dot={{
                    r: 3,
                    fill: metric.color,
                    strokeWidth: 0,
                  }}
                  activeDot={{ r: 5 }}
                />

                {selectedPoint && (
                  <ReferenceLine
                    x={selectedPoint.distance}
                    stroke="#13865b"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />
                )}

                {selectedPoint &&
                  selectedPoint.value !== null && (
                    <ReferenceDot
                      x={selectedPoint.distance}
                      y={selectedPoint.value}
                      r={6}
                      fill="#13865b"
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                  )}

              </AreaChart>

            </ResponsiveContainer>

          </div>

        ) : (

          <div className="rounded-xl bg-slate-100 p-8 text-center text-sm text-slate-600">
            No forecast measurements are available
            for this metric.
          </div>

        )}

        <p className="text-xs leading-relaxed text-slate-500">
          Source: {weatherProvider}. Statistics describe
          available sample measurements only.
          Connecting lines are visual guides, not
          verified conditions between locations.
          Missing measurements are not interpolated.
          Forecasts do not establish road safety.
        </p>

      </div>

    </section>
  );
}
