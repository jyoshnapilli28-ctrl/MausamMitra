import { useMemo } from 'react';

import {
  GitCompareArrows,
  Route,
  CheckCircle2,
} from 'lucide-react';

import type { JourneyRoute } from '@/api/types';

import {
  compareRoutes,
  type MetricSummary,
} from '@/lib/journey/routeComparison';

interface RouteComparisonProps {
  weatherProvider?: string;
  routes: JourneyRoute[];
  selectedRouteId: string | null;
  onSelectRoute: (routeId: string) => void;
}

function formatDuration(minutes: number) {
  const rounded = Math.round(minutes);
  return `${Math.floor(rounded / 60)}h ${rounded % 60}m`;
}

function formatArrival(timestamp: string) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(timestamp));
}

function WeatherValue({
  metric,
  field,
  unit,
  decimals = 1,
}: {
  metric: MetricSummary;
  field: 'minimum' | 'maximum' | 'average';
  unit: string;
  decimals?: number;
}) {
  const value = metric[field];

  return (
    <div>
      <p className="font-semibold text-[#142D4E]">
        {value === null
          ? 'Unavailable'
          : `${value.toFixed(decimals)} ${unit}`}
      </p>

      <p className="mt-1 text-[11px] text-slate-500">
        {metric.availableSamples}/{metric.totalSamples}
        {' measurements'}
      </p>
    </div>
  );
}

export function RouteComparison({
  weatherProvider = 'Open-Meteo',
  routes,
  selectedRouteId,
  onSelectRoute,
}: RouteComparisonProps) {

  const summaries = useMemo(
    () => compareRoutes(routes),
    [routes]
  );

  if (summaries.length < 2) return null;

  const shortestDistance = Math.min(
    ...summaries.map(item => item.distanceKm)
  );

  const shortestDuration = Math.min(
    ...summaries.map(item => item.durationMinutes)
  );

  const rows = [
    {
      label: 'Distance',
      values: summaries.map(item => (
        <div>
          <p className="font-semibold">
            {item.distanceKm.toFixed(1)} km
          </p>
          {item.distanceKm === shortestDistance && (
            <p className="mt-1 text-xs text-emerald-700">
              Shortest distance
            </p>
          )}
        </div>
      )),
    },
    {
      label: 'Estimated duration',
      values: summaries.map(item => (
        <div>
          <p className="font-semibold">
            {formatDuration(item.durationMinutes)}
          </p>
          {item.durationMinutes === shortestDuration && (
            <p className="mt-1 text-xs text-emerald-700">
              Shortest estimated duration
            </p>
          )}
        </div>
      )),
    },
    {
      label: 'Estimated arrival (IST)',
      values: summaries.map(item =>
        formatArrival(item.arrival)
      ),
    },
    {
      label: 'Average temperature',
      values: summaries.map(item => (
        <WeatherValue
          metric={item.temperature}
          field="average"
          unit="°C"
        />
      )),
    },
    {
      label: 'Minimum sampled visibility',
      values: summaries.map(item => (
        <WeatherValue
          metric={item.visibility}
          field="minimum"
          unit="km"
          decimals={2}
        />
      )),
    },
    {
      label: 'Maximum precipitation chance',
      values: summaries.map(item => (
        <WeatherValue
          metric={item.precipitation}
          field="maximum"
          unit="%"
          decimals={0}
        />
      )),
    },
    {
      label: 'Maximum wind speed',
      values: summaries.map(item => (
        <WeatherValue
          metric={item.windSpeed}
          field="maximum"
          unit="km/h"
        />
      )),
    },
    {
      label: 'Maximum wind gusts',
      values: summaries.map(item => (
        <WeatherValue
          metric={item.windGusts}
          field="maximum"
          unit="km/h"
        />
      )),
    },
    {
      label: 'Average humidity',
      values: summaries.map(item => (
        <WeatherValue
          metric={item.humidity}
          field="average"
          unit="%"
        />
      )),
    },
    {
      label: 'Usable forecast coverage',
      values: summaries.map(item => (
        <div className="space-y-2">
          <p className="font-bold">
            {item.coverage.percentage === null ||
             item.coverage.notRequested === item.coverage.total
              ? 'Unavailable'
              : `${item.coverage.percentage.toFixed(1)}%`}
          </p>

          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-sky-500"
              style={{
                width: `${item.coverage.percentage ?? 0}%`,
              }}
            />
          </div>

          <p className="text-[11px] text-slate-500">
            {item.coverage.available} complete
            {' · '}
            {item.coverage.partial} partial
            {' · '}
            {item.coverage.unavailable} unavailable
            {' · '}
            {item.coverage.notRequested} not requested
          </p>
        </div>
      )),
    },
  ];

  return (
    <section
      className="mm-card overflow-hidden"
      aria-label="Alternative route comparison"
    >
      <div className="bg-[#142D4E] p-5 text-white md:p-6">

        <div className="flex items-center gap-3">
          <GitCompareArrows
            size={25}
            className="text-emerald-300"
            aria-hidden="true"
          />

          <h2 className="text-xl font-bold">
            Compare your routes
          </h2>
        </div>

        <p className="mt-2 text-sm text-slate-200">
          Explore travel estimates and sampled weather
          conditions across available alternatives.
        </p>

        <p className="mt-3 flex items-center gap-2 text-xs">
          <Route size={16} aria-hidden="true" />
          {summaries.length} routes available for comparison
        </p>
      </div>

      <div className="overflow-x-auto">

        <table className="w-full min-w-[600px] border-collapse text-left text-sm">

          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">

              <th
                scope="col"
                className="p-4 font-semibold"
              >
                Journey metrics
              </th>

              {summaries.map((item, index) => {

                const selected =
                  item.routeId === selectedRouteId;

                return (
                  <th
                    scope="col"
                    key={item.routeId}
                    className={`min-w-[170px] p-4 ${
                      selected ? 'bg-emerald-50' : ''
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        onSelectRoute(item.routeId)
                      }
                      className={`w-full rounded-xl border p-3 text-left ${
                        selected
                          ? 'border-emerald-600 bg-white'
                          : 'border-slate-200 bg-white hover:border-slate-400'
                      }`}
                    >
                      <span className="font-bold">
                        Route {index + 1}
                      </span>

                      <span className="mt-2 flex items-center gap-1 text-xs text-emerald-800">
                        {selected && (
                          <CheckCircle2
                            size={14}
                            aria-hidden="true"
                          />
                        )}
                        {selected ? 'Selected' : 'Select route'}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {rows.map(row => (
              <tr
                key={row.label}
                className="border-b border-slate-200 last:border-0"
              >
                <th
                  scope="row"
                  className="p-4 text-xs font-semibold text-slate-600"
                >
                  {row.label}
                </th>

                {row.values.map((value, index) => (
                  <td
                    key={summaries[index]!.routeId}
                    className={`p-4 align-top ${
                      summaries[index]!.routeId === selectedRouteId
                        ? 'bg-emerald-50/50'
                        : ''
                    }`}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      <div className="space-y-2 border-t border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
        <p>
          Routing: OSRM. Weather: {weatherProvider}.
        </p>

        <p>
          Weather statistics describe available sampled
          locations at estimated arrival times.
          Averages are not distance-weighted.
          Different routes may have different sample
          counts and forecast coverage.
        </p>

        <p>
          These comparisons do not establish road safety.
          Live traffic and road closures are not verified.
        </p>
      </div>

    </section>
  );
}
