import {
  CloudSun,
  Loader2,
  AlertCircle,
} from 'lucide-react';

import type {
  ConsumerLocation,
} from '@/config/cities';

import {
  useWeatherForecast,
} from '@/hooks/useWeatherForecast';

import { WeatherDashboard } from './WeatherDashboard';

interface WeatherForecastPanelProps {
  location: ConsumerLocation;
}

export function WeatherForecastPanel({
  location,
}: WeatherForecastPanelProps) {
  const weather = useWeatherForecast();

  function loadForecast() {
    void weather.fetchForecast({
      ...location.coordinates,
      forecast_days: 7,
      include_daily: true,
    });
  }

  return (
    <section
      className="mt-6 space-y-4"
      aria-busy={weather.isFetchingForecast}
    >

      {!weather.data && !weather.isFetchingForecast && (
        <div className="mm-card p-6">

          <CloudSun
            size={36}
            className="text-emerald-800"
            aria-hidden="true"
          />

          <h2 className="mt-4 text-xl font-bold">
            Weather for {location.label}
          </h2>

          <p className="mm-muted mt-2 text-sm">
            Retrieve hourly and daily forecasts for this location.
            Up to seven days from Open-Meteo or three days from the fallback provider.
          </p>

          <button
            type="button"
            onClick={loadForecast}
            className="mm-button mm-button-primary mt-5"
          >
            {weather.error
              ? 'Retry forecast'
              : 'Get weather forecast'}
          </button>

        </div>
      )}

      {weather.isFetchingForecast && (
        <div className="mm-card flex flex-wrap items-center justify-between gap-4 p-6">

          <div role="status" className="flex items-center gap-3">

            <Loader2
              size={24}
              className="animate-spin text-emerald-800"
              aria-hidden="true"
            />

            <div>
              <p className="font-semibold">
                Retrieving weather forecast
              </p>

              <p className="mm-muted text-sm">
                Connecting to the weather provider...
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={weather.cancel}
            className="mm-button mm-button-secondary"
          >
            Cancel
          </button>

        </div>
      )}

      {weather.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"
        >

          <AlertCircle
            size={22}
            className="shrink-0"
            aria-hidden="true"
          />

          <div>
            <p className="font-semibold">
              {weather.isCancelled
                ? 'Forecast request cancelled'
                : 'Unable to retrieve weather'}
            </p>

            <p className="mt-1 text-sm">
              {weather.isCancelled
                ? 'You can request the forecast again.'
                : weather.error.message}
            </p>
          </div>

        </div>
      )}

      {weather.data && (
        <WeatherDashboard
          location={location}
          forecast={weather.data}
          onRefresh={loadForecast}
          isRefreshing={weather.isFetchingForecast}
        />
      )}

    </section>
  );
}
