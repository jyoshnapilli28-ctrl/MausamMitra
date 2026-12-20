import { useState } from 'react';
import {
  WeatherCondition,
  getWeatherCondition,
} from './WeatherCondition';
import { AdvancedWeatherMetrics } from './AdvancedWeatherMetrics';

import { WeatherTrendChart } from './WeatherTrendChart';
import { DailyForecast } from './DailyForecast';

import {
  Thermometer,
  Droplets,
  Wind,
  Eye,
  Clock,
  RefreshCw,
  Database,
} from 'lucide-react';

import type {
  WeatherForecastResponse,
} from '@/api/types';

import type {
  ConsumerLocation,
} from '@/config/cities';

interface WeatherDashboardProps {
  location: ConsumerLocation;
  forecast: WeatherForecastResponse;
  onRefresh: () => void;
  isRefreshing: boolean;
}

function formatIST(timestamp: string) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(timestamp));
}

export function WeatherDashboard({
  location,
  forecast,
  onRefresh,
  isRefreshing,
}: WeatherDashboardProps) {
  const [showAll, setShowAll] = useState(false);

  const upcoming = [...forecast.records]
    .filter(
      (record) =>
        new Date(record.timestamp).getTime() >= Date.now()
    )
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() -
        new Date(b.timestamp).getTime()
    );

  const current = upcoming[0];

  if (!current) {
    return (
      <div className="mm-card p-6">
        <h2 className="text-xl font-bold">
          No upcoming forecast available
        </h2>

        <p className="mm-muted mt-2">
          Refresh to request updated forecast data.
        </p>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="mm-button mm-button-primary mt-4"
        >
          Refresh forecast
        </button>
      </div>
    );
  }

  const metrics = [
    {
      label: 'Relative humidity',
      value: `${current.relative_humidity_pct.toFixed(0)}%`,
      Icon: Droplets,
    },
    {
      label: 'Wind speed',
      value: `${(current.wind_speed_ms * 3.6).toFixed(1)} km/h`,
      Icon: Wind,
    },
    {
      label: 'Visibility',
      value: `${(current.provider_visibility_m / 1000).toFixed(2)} km`,
      Icon: Eye,
    },
    {
      label: 'Dew point',
      value: `${current.dew_point_c.toFixed(1)}°C`,
      Icon: Thermometer,
    },
  ];

  const visibleRecords = showAll
    ? upcoming
    : upcoming.slice(0, 12);

  return (
    <div className="space-y-6">

      {/* Forecast summary */}
      <section className="rounded-2xl bg-[#142D4E] p-5 text-white md:p-7">

        <div className="flex flex-wrap items-start justify-between gap-5">

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Local weather forecast
            </p>

            <h2 className="mt-3 break-words text-2xl font-bold">
              {location.label}
            </h2>

            {location.fullAddress &&
              location.fullAddress !== location.label && (
                <p className="mt-1 break-words text-xs text-slate-300">
                  {location.fullAddress}
                </p>
              )}

            <p className="mt-3 text-5xl font-bold md:text-6xl">
              {current.temperature_c.toFixed(1)}°C
            </p>

            <p className="mt-4 text-sm text-slate-300">
              Next available hourly forecast
            </p>

            <p className="mt-2 flex items-center gap-2 text-sm text-slate-200">
              <Clock size={16} aria-hidden="true" />
              {formatIST(current.timestamp)} IST
            </p>
          </div>

          <WeatherCondition
            code={current.weather_code}
            isDay={current.is_day}
          />

        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">

          <p className="text-xs text-slate-300">
            Retrieved: {formatIST(forecast.retrieved_at)} IST
          </p>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="mm-button mm-button-secondary text-sm"
          >
            <RefreshCw
              size={17}
              className={isRefreshing ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>

        </div>

      </section>

      {/* Weather metric cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        {metrics.map(({ label, value, Icon }) => (
          <div key={label} className="mm-card min-w-0 p-4">

            <Icon
              size={27}
              className="text-emerald-800"
              aria-hidden="true"
            />

            <p className="mm-muted mt-4 text-sm">
              {label}
            </p>

            <p className="mt-2 break-words text-lg font-bold md:text-xl">
              {value}
            </p>

          </div>
        ))}

      </div>

      <AdvancedWeatherMetrics record={current} />

      {forecast.daily && (
        <DailyForecast forecast={forecast.daily} />
      )}

      {forecast.daily_status === 'unavailable' && (
        <section
          role="status"
          className="mm-card border-amber-200 p-5"
        >
          <h2 className="font-bold">
            Daily forecast temporarily unavailable
          </h2>
          <p className="mm-muted mt-2 text-sm">
            Hourly forecasts are still available.
            Refresh to try retrieving daily forecasts again.
          </p>
        </section>
      )}

      <WeatherTrendChart records={upcoming} />

      {/* Hourly forecast table */}
      <section className="mm-card overflow-hidden">

        <div className="flex flex-wrap items-center justify-between gap-3 p-6">

          <div>
            <h2 className="text-xl font-bold">
              Hourly forecast
            </h2>

            <p className="mm-muted mt-1 text-sm">
              Showing {visibleRecords.length} of
              {' '}{upcoming.length} upcoming records.
            </p>
          </div>

          {upcoming.length > 12 && (
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className="mm-button mm-button-secondary text-sm"
            >
              {showAll ? 'Show fewer' : 'Show all hours'}
            </button>
          )}

        </div>

        <div
          className="overflow-x-auto"
          role="region"
          aria-label="Hourly weather forecast table"
          tabIndex={0}
        >

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="border-y border-slate-200 bg-slate-50">
              <tr>
                {[
                  'Time (IST)',
                  'Condition',
                  'Temperature',
                  'Precipitation chance',
                  'Humidity',
                  'Wind speed',
                  'Visibility',
                  'Dew point',
                ].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="px-4 py-3 font-semibold"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {visibleRecords.map((record) => {
                const { label, Icon } = getWeatherCondition(
                  record.weather_code,
                  record.is_day
                );

                return (
                <tr
                  key={record.timestamp}
                  className="hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium">
                    {formatIST(record.timestamp)}
                  </td>

                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2">
                      <Icon
                        size={20}
                        className="text-amber-600"
                        aria-hidden="true"
                      />
                      {label}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    {record.temperature_c.toFixed(1)}°C
                  </td>

                  <td className="px-4 py-3">
                    {record.precipitation_probability_pct == null
                      ? 'Unavailable'
                      : `${record.precipitation_probability_pct.toFixed(0)}%`}
                  </td>

                  <td className="px-4 py-3">
                    {record.relative_humidity_pct.toFixed(0)}%
                  </td>

                  <td className="px-4 py-3">
                    {(record.wind_speed_ms * 3.6).toFixed(1)} km/h
                  </td>

                  <td className="px-4 py-3">
                    {(record.provider_visibility_m / 1000).toFixed(2)} km
                  </td>

                  <td className="px-4 py-3">
                    {record.dew_point_c.toFixed(1)}°C
                  </td>
                </tr>
                );
              })}

            </tbody>

          </table>

        </div>

      </section>

      {/* Forecast provenance */}
      <section className="mm-card p-6">

        <div className="flex items-center gap-3">
          <Database
            size={22}
            className="text-emerald-800"
            aria-hidden="true"
          />

          <h2 className="font-bold">
            Forecast information
          </h2>
        </div>

        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">

          <div>
            <dt className="mm-muted">Provider</dt>
            <dd className="font-semibold">
              {forecast.provider}
            </dd>
          </div>

          <div>
            <dt className="mm-muted">Display timezone</dt>
            <dd className="font-semibold">
              Indian Standard Time
            </dd>
          </div>

          <div>
            <dt className="mm-muted">Records received</dt>
            <dd className="font-semibold">
              {forecast.records_count}
            </dd>
          </div>

          <div>
            <dt className="mm-muted">Skipped records</dt>
            <dd className="font-semibold">
              {forecast.skipped_records}
            </dd>
          </div>

        </dl>

        <p className="mm-muted mt-5 text-xs">
          These are weather model forecasts, not direct
          observations at your exact location. Forecasts
          may differ from actual local conditions.
        </p>

        {forecast.provider === 'WeatherAPI.com' && (
          <p className="mm-muted mt-2 text-xs">
            Fallback provider: up to three days. Some weather fields are not directly
            comparable and remain unavailable; condition icons are mapped only where
            the provider codes correspond.
          </p>
        )}

        <a
          href={forecast.provider === 'WeatherAPI.com'
            ? 'https://www.weatherapi.com/'
            : 'https://open-meteo.com/'}
          className="mt-3 inline-block text-sm font-semibold text-emerald-800 underline"
        >
          {forecast.provider} weather data
        </a>

      </section>

    </div>
  );
}
