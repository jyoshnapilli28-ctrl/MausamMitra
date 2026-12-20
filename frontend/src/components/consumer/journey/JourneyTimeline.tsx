import { useState } from 'react';

import {
  MapPin,
  Flag,
  Clock,
  Route,
  ChevronDown,
  ChevronUp,
  Droplets,
  Wind,
  Eye,
  CloudRain,
} from 'lucide-react';

import type { JourneyRoute } from '@/api/types';

import { getWeatherCondition } from
  '../weather/WeatherCondition';

import { JourneyWeatherPopup } from
  './JourneyWeatherPopup';


interface JourneyTimelineProps {
  weatherProvider?: string;
  route: JourneyRoute;
  originLabel: string;
  destinationLabel: string;
  selectedSampleId: number | null;
  onSelectSample: (id: number | null) => void;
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


function formatMetric(
  value: number | null | undefined,
  unit: string,
  decimals = 1,
  multiplier = 1,
) {
  if (value == null || !Number.isFinite(value)) {
    return 'Unavailable';
  }

  return `${(value * multiplier).toFixed(decimals)}${unit}`;
}


export function JourneyTimeline({
  weatherProvider = 'Open-Meteo',
  route,
  originLabel,
  destinationLabel,
  selectedSampleId,
  onSelectSample,
}: JourneyTimelineProps) {

  const [expandedId, setExpandedId] =
    useState<number | null>(null);

  const samples = route.samples;

  return (
    <section
      className="mm-card overflow-hidden"
      aria-label="Journey weather timeline"
    >

      <div className="bg-[#142D4E] p-5 text-white md:p-6">

        <div className="flex items-center gap-3">
          <Route
            size={25}
            className="text-emerald-300"
            aria-hidden="true"
          />

          <h2 className="text-xl font-bold">
            Journey weather timeline
          </h2>
        </div>

        <p className="mt-2 text-sm text-slate-200">
          {originLabel} to {destinationLabel}
        </p>

        <div className="mt-4 flex flex-wrap gap-4 text-xs">

          <span className="flex items-center gap-2">
            <MapPin size={15} aria-hidden="true" />
            {samples.length} forecast locations
          </span>

          <span className="flex items-center gap-2">
            <Route size={15} aria-hidden="true" />
            {route.distance_km.toFixed(1)} km
          </span>

          <span className="flex items-center gap-2">
            <Clock size={15} aria-hidden="true" />
            Estimated times in IST
          </span>

        </div>
      </div>

      <div className="p-4 md:p-6">

        <ol className="space-y-0">

          {samples.map((sample, index) => {

            const isStart = index === 0;

            const isEnd =
              index === samples.length - 1;

            const title = isStart
              ? originLabel
              : isEnd
                ? destinationLabel
                : sample.location?.display_name ??
                  'Location name unavailable';

            const weather = sample.forecast?.weather;

            const { label, Icon } = getWeatherCondition(
              weather?.weather_code,
              weather?.is_day
            );

            const expanded =
              expandedId === sample.sample_id;

            const isSelected =
              selectedSampleId === sample.sample_id;

            const status = sample.weather_status;

            const metrics = [
              {
                label: 'Visibility',
                Icon: Eye,
                value: formatMetric(
                  weather?.provider_visibility_m,
                  ' km', 2, 0.001
                ),
              },
              {
                label: 'Precipitation chance',
                Icon: CloudRain,
                value: formatMetric(
                  weather?.precipitation_probability_pct,
                  '%', 0
                ),
              },
              {
                label: 'Humidity',
                Icon: Droplets,
                value: formatMetric(
                  weather?.relative_humidity_pct,
                  '%', 0
                ),
              },
              {
                label: 'Wind speed',
                Icon: Wind,
                value: formatMetric(
                  weather?.wind_speed_ms,
                  ' km/h', 1, 3.6
                ),
              },
            ];

            return (
              <li
                key={sample.sample_id}
                className="relative flex gap-3 md:gap-5"
              >

                {!isEnd && (
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-[17px] top-9 w-px bg-slate-300"
                  />
                )}

                <div className="relative z-10 shrink-0">

                  <div className={`flex h-9 w-9 items-center justify-center rounded-full border-4 border-white shadow-sm ${
                    isStart
                      ? 'bg-emerald-600 text-white'
                      : isEnd
                        ? 'bg-[#142D4E] text-white'
                        : 'bg-sky-100 text-sky-700'
                  }`}>

                    {isEnd ? (
                      <Flag size={15} aria-hidden="true" />
                    ) : (
                      <MapPin size={15} aria-hidden="true" />
                    )}

                  </div>
                </div>

                <article
                  className={`mb-5 min-w-0 flex-1 overflow-hidden rounded-2xl border bg-white transition-colors ${
                    isSelected
                      ? 'border-emerald-600 ring-2 ring-emerald-500'
                      : 'border-slate-200'
                  }`}
                >

                  <div className="p-4">

                    <div className="flex flex-wrap items-center gap-2 text-xs">

                      <span className="font-semibold text-slate-600">
                        {isStart
                          ? 'Departure'
                          : isEnd
                            ? 'Destination'
                            : `Sample location ${index}`}
                      </span>

                      <span className="text-slate-400">
                        ·
                      </span>

                      <span className="text-slate-500">
                        {sample.distance_from_origin_km.toFixed(1)} km
                      </span>

                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">

                      <div className="min-w-0 flex-1">

                        <h3 className="break-words text-lg font-bold text-[#142D4E]">
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() =>
                              onSelectSample(sample.sample_id)
                            }
                            className="text-left hover:text-emerald-700"
                          >
                            {title}
                          </button>
                        </h3>

                        {isSelected && (
                          <span className="mt-1 inline-block text-xs font-semibold text-emerald-700">
                            Selected location
                          </span>
                        )}

                        {sample.location?.state && (
                          <p className="mt-1 text-xs text-slate-500">
                            {sample.location.state}
                          </p>
                        )}

                        <p className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-600">
                          <Clock size={14} aria-hidden="true" />
                          {formatIST(sample.estimated_timestamp)} IST
                        </p>

                      </div>

                      <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">

                        <Icon
                          size={32}
                          className="text-amber-500"
                          aria-hidden="true"
                        />

                        <div>

                          <p className="text-xl font-bold text-[#142D4E]">
                            {formatMetric(
                              weather?.temperature_c,
                              '°C'
                            )}
                          </p>

                          <p className="text-xs text-slate-500">
                            {label}
                          </p>

                        </div>
                      </div>
                    </div>

                    {weather && (
                      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">

                        {metrics.map(metric => (
                          <div
                            key={metric.label}
                            className="rounded-xl bg-slate-50 p-3"
                          >

                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <metric.Icon
                                size={15}
                                aria-hidden="true"
                              />
                              {metric.label}
                            </div>

                            <p className="mt-2 text-sm font-semibold text-[#142D4E]">
                              {metric.value}
                            </p>

                          </div>
                        ))}

                      </div>
                    )}

                    {status === 'partial' && (
                      <p className="mt-3 text-xs text-amber-800">
                        Some forecast measurements are unavailable.
                      </p>
                    )}

                    {status === 'unavailable' && (
                      <p className="mt-3 text-xs text-slate-500">
                        Forecast unavailable for this location.
                      </p>
                    )}

                    {status === 'not_requested' && (
                      <p className="mt-3 text-xs text-slate-500">
                        Weather was not requested.
                      </p>
                    )}

                  </div>

                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => {
                      onSelectSample(sample.sample_id);
                      setExpandedId(
                        expanded ? null : sample.sample_id
                      );
                    }}
                    className="flex w-full items-center justify-between border-t border-slate-200 px-4 py-3 text-left text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                  >

                    {expanded
                      ? 'Hide weather details'
                      : 'Explore weather details'}

                    {expanded ? (
                      <ChevronUp size={17} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={17} aria-hidden="true" />
                    )}

                  </button>

                  {expanded && (
                    <div className="border-t border-slate-200 bg-slate-50 p-4">

                      <JourneyWeatherPopup
                        sample={sample}
                        title={title}
                        location={
                          sample.location?.state ?? undefined
                        }
                      />

                    </div>
                  )}

                </article>

              </li>
            );
          })}

        </ol>

        <div className="rounded-xl bg-slate-100 p-4 text-xs leading-relaxed text-slate-600">
          Weather source: {weatherProvider}.
          Locality source: GeoNames.
          Intermediate locality names are approximate.
          Sample times and forecasts are estimates,
          not live road observations or safety assessments.
          Conditions between sampled locations may differ.
        </div>

      </div>

    </section>
  );
}
