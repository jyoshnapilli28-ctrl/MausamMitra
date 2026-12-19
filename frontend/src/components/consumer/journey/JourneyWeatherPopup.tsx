import type { JourneySample } from '@/api/types';

import {
  getWeatherCondition,
} from '../weather/WeatherCondition';

interface JourneyWeatherPopupProps {
  sample: JourneySample;
  title?: string;
  location?: string;
}

function formatIST(timestamp: string) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(timestamp)) + ' IST';
}

function formatValue(
  value: number | null | undefined,
  unit: string,
  decimals = 1,
  multiplier = 1
) {
  if (value == null || !Number.isFinite(value)) {
    return 'Unavailable';
  }

  return `${(value * multiplier).toFixed(decimals)}${unit}`;
}

export function JourneyWeatherPopup({
  sample,
  title,
  location,
}: JourneyWeatherPopupProps) {

  const forecast = sample.forecast;
  const weather = forecast?.weather;

  const { label, Icon } = getWeatherCondition(
    weather?.weather_code,
    weather?.is_day
  );

  const metrics = [
    {
      label: 'Feels like',
      value: formatValue(weather?.feels_like_c, '°C'),
    },
    {
      label: 'Humidity',
      value: formatValue(weather?.relative_humidity_pct, '%', 0),
    },
    {
      label: 'Visibility',
      value: formatValue(weather?.provider_visibility_m, ' km', 2, 0.001),
    },
    {
      label: 'Wind speed',
      value: formatValue(weather?.wind_speed_ms, ' km/h', 1, 3.6),
    },
    {
      label: 'Precipitation chance',
      value: formatValue(weather?.precipitation_probability_pct, '%', 0),
    },
    {
      label: 'Cloud cover',
      value: formatValue(weather?.cloud_cover_pct, '%', 0),
    },
    {
      label: 'Rainfall',
      value: formatValue(weather?.rain_mm, ' mm'),
    },
    {
      label: 'Wind gusts',
      value: formatValue(weather?.wind_gusts_ms, ' km/h', 1, 3.6),
    },
  ];

  return (
    <div className="w-full space-y-3 text-slate-800">

      <div>
        <div className="text-sm font-bold">
          {title ?? `Sample ${sample.sample_id}`}
        </div>

        {location && (
          <div className="mt-1 text-xs">{location}</div>
        )}

        <div className="mt-1 text-xs text-slate-500">
          {sample.distance_from_origin_km.toFixed(1)} km from origin
        </div>
      </div>

      <div className="rounded-lg bg-slate-100 p-2 text-xs">
        <div className="font-semibold">Estimated arrival</div>
        {formatIST(sample.estimated_timestamp)}
      </div>

      {weather ? (
        <>
          <div className="flex items-center justify-between rounded-xl bg-[#142D4E] p-3 text-white">

            <div>
              <div className="text-2xl font-bold">
                {formatValue(weather.temperature_c, '°C')}
              </div>

              <div className="mt-1 text-xs">
                {label}
              </div>
            </div>

            <Icon
              size={38}
              className="text-amber-300"
              aria-hidden="true"
            />
          </div>

          {forecast?.status === 'partial' && (
            <div className="rounded-lg bg-amber-50 p-2 text-xs text-amber-800">
              Some forecast measurements are unavailable.
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {metrics.map(metric => (
              <div
                key={metric.label}
                className="rounded-lg border border-slate-200 p-2"
              >
                <div className="text-[10px] text-slate-500">
                  {metric.label}
                </div>

                <div className="mt-1 text-xs font-semibold">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>

          {forecast?.forecast_timestamp && (
            <div className="text-xs text-slate-600">
              <strong>Forecast time:</strong>
              <br />
              {formatIST(forecast.forecast_timestamp)}
            </div>
          )}

          <div className="border-t border-slate-200 pt-2 text-[10px] text-slate-500">
            Source: Open-Meteo.
            Grid-based forecast, not a live road observation.
          </div>
        </>
      ) : (
        <div className="rounded-lg bg-slate-100 p-3 text-xs">

          <strong>
            {sample.weather_status === 'not_requested'
              ? 'Weather not requested'
              : 'Weather unavailable'}
          </strong>

          <div className="mt-1">
            {forecast?.reason ??
              'No forecast measurements are available for this sample.'}
          </div>

        </div>
      )}
    </div>
  );
}
