import {
  Umbrella,
  CloudRain,
  CloudSnow,
  Cloud,
  Wind,
  Thermometer,
  Droplets,
  Sun,
  Moon,
  HelpCircle,
} from 'lucide-react';

import type { ForecastRecord } from '@/api/types';

function formatValue(
  value: number | null | undefined,
  unit: string,
  decimals = 1
) {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${value.toFixed(decimals)}${unit}`
    : 'Unavailable';
}

export function AdvancedWeatherMetrics({
  record,
}: {
  record: ForecastRecord;
}) {
  const metrics = [
    {
      label: 'Feels like',
      value: formatValue(record.feels_like_c, '°C'),
      Icon: Thermometer,
    },
    {
      label: 'Precipitation chance',
      value: formatValue(
        record.precipitation_probability_pct, '%', 0
      ),
      Icon: Umbrella,
    },
    {
      label: 'Rainfall',
      value: formatValue(record.rain_mm, ' mm'),
      Icon: CloudRain,
    },
    {
      label: 'Total precipitation',
      value: formatValue(record.precipitation_mm, ' mm'),
      Icon: Droplets,
    },
    {
      label: 'Snowfall',
      value: formatValue(record.snowfall_cm, ' cm'),
      Icon: CloudSnow,
    },
    {
      label: 'Wind gusts',
      value: formatValue(
        record.wind_gusts_ms == null
          ? null
          : record.wind_gusts_ms * 3.6,
        ' km/h'
      ),
      Icon: Wind,
    },
    {
      label: 'Cloud cover',
      value: formatValue(record.cloud_cover_pct, '%', 0),
      Icon: Cloud,
    },
    {
      label: 'Daylight',
      value:
        record.is_day === 1
          ? 'Day'
          : record.is_day === 0
            ? 'Night'
            : 'Unavailable',
      Icon: record.is_day === 0
        ? Moon
        : record.is_day === 1
          ? Sun
          : HelpCircle,
    },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">
          Detailed weather conditions
        </h2>
        <p className="mm-muted mt-1 text-sm">
          Additional parameters for the selected forecast hour.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(({ label, value, Icon }) => (
          <div key={label} className="mm-card min-w-0 p-4">
            <Icon
              size={26}
              className="text-emerald-800"
              aria-hidden="true"
            />

            <p className="mm-muted mt-3 text-sm">
              {label}
            </p>

            <p className="mt-2 break-words text-lg font-bold">
              {value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
