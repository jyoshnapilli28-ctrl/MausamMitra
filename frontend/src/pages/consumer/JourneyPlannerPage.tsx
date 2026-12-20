import { useState } from 'react';

import {
  Route,
  ArrowDownUp,
  CalendarDays,
  Clock,
  MapPin,
  Car,
  Loader2,
  AlertCircle,
  Navigation,
} from 'lucide-react';

import { ConsumerShell } from
  '@/components/consumer/ConsumerShell';

import { ConsumerLocationSelector } from
  '@/components/consumer/ConsumerLocationSelector';

import { useJourneyPlanner } from
  '@/hooks/useJourneyPlanner';

import { JourneyMap } from
  '@/components/consumer/journey/JourneyMap';

import { JourneyTimeline } from
  '@/components/consumer/journey/JourneyTimeline';

import { JourneyWeatherTrends } from
  '@/components/consumer/journey/JourneyWeatherTrends';

import { RouteComparison } from
  '@/components/consumer/journey/RouteComparison';

import type { ConsumerLocation } from
  '@/config/cities';


function getDefaultDeparture() {
  const date = new Date(Date.now() + 3600000);

  const ist = new Date(
    date.getTime() + 330 * 60000
  ).toISOString();

  return {
    date: ist.slice(0, 10),
    time: ist.slice(11, 16),
  };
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


function formatDuration(minutes: number) {
  const rounded = Math.round(minutes);

  const hours = Math.floor(rounded / 60);
  const remaining = rounded % 60;

  return hours > 0
    ? `${hours}h ${remaining}m`
    : `${remaining} min`;
}


export function JourneyPlannerPage() {

  const [origin, setOrigin] =
    useState<ConsumerLocation | null>(null);

  const [destination, setDestination] =
    useState<ConsumerLocation | null>(null);

  const [departure, setDeparture] =
    useState(getDefaultDeparture);

  const [selectorVersion, setSelectorVersion] =
    useState(0);

  const [inputError, setInputError] =
    useState<string | null>(null);

  const [selectedRouteId, setSelectedRouteId] =
    useState<string | null>(null);

  const [selectedSampleId, setSelectedSampleId] =
    useState<number | null>(null);

  const planner = useJourneyPlanner();

  function selectRoute(routeId: string) {
    if (routeId !== selectedRouteId) {
      setSelectedSampleId(null);
    }

    setSelectedRouteId(routeId);
  }

  const selectedRoute =
    planner.data?.routes.find(
      route => route.route_id === selectedRouteId
    ) ?? planner.data?.routes[0];


  function clearResults() {
    planner.reset();
    setInputError(null);
    setSelectedRouteId(null);
    setSelectedSampleId(null);
  }

  function changeOrigin(
    location: ConsumerLocation | null
  ) {
    clearResults();
    setOrigin(location);
  }

  function changeDestination(
    location: ConsumerLocation | null
  ) {
    clearResults();
    setDestination(location);
  }

  function swapLocations() {
    clearResults();

    setOrigin(destination);
    setDestination(origin);

    setSelectorVersion(value => value + 1);
  }

  async function handlePlan() {

    if (planner.isPlanning) return;

    setInputError(null);

    if (!origin || !destination) {
      setInputError(
        'Select both starting location and destination.'
      );
      return;
    }

    const start = origin.coordinates;
    const end = destination.coordinates;

    if (
      Math.abs(start.latitude - end.latitude) < 0.000001 &&
      Math.abs(start.longitude - end.longitude) < 0.000001
    ) {
      setInputError(
        'Starting location and destination must be different.'
      );
      return;
    }

    const departureTime = new Date(
      `${departure.date}T${departure.time}:00+05:30`
    );

    if (!Number.isFinite(departureTime.getTime())) {
      setInputError(
        'Select a valid departure date and time.'
      );
      return;
    }

    if (departureTime.getTime() < Date.now()) {
      setInputError(
        'Departure time cannot be in the past.'
      );
      return;
    }

    if (
      departureTime.getTime() >
      Date.now() + 72 * 3600000
    ) {
      setInputError(
        'Departure must be within the next 72 hours.'
      );
      return;
    }

    setSelectedRouteId(null);
    setSelectedSampleId(null);

    const result = await planner.plan({
      origin: start,
      destination: end,
      departure_time: departureTime.toISOString(),
      include_weather: true,
    });

    if (result) {
      setSelectedRouteId(
        result.routes[0]?.route_id ?? null
      );
    }
  }

  return (
    <ConsumerShell>

      <section className="bg-[#142d4e] py-8 text-white md:py-10">
        <div className="mm-container">

          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-200">
            <Route size={19} aria-hidden="true" />
            JOURNEY PLANNER
          </div>

          <h1 className="mt-3 text-3xl font-bold md:text-4xl">
            Your journey begins here.
          </h1>

          <p className="mt-3 max-w-2xl text-sm text-slate-200 md:text-base">
            Explore road routes between cities, towns
            and villages across India.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-200">
            <span className="flex items-center gap-2">
              <Car size={17} aria-hidden="true" />
              Road journeys
            </span>

            <span className="flex items-center gap-2">
              <MapPin size={17} aria-hidden="true" />
              India-wide search
            </span>

            <span className="flex items-center gap-2">
              <Clock size={17} aria-hidden="true" />
              Indian Standard Time
            </span>
          </div>

        </div>
      </section>

      <section className="mm-container space-y-6 py-6">

        <div className="mm-card space-y-6 p-4 md:p-6">

          <h2 className="text-xl font-bold">
            Plan your journey
          </h2>

          <div className="grid items-start gap-5 lg:grid-cols-[1fr_auto_1fr]">

            <div className="min-w-0">
              <ConsumerLocationSelector
                key={`origin-${selectorVersion}`}
                title="Starting location"
                value={origin}
                onChange={changeOrigin}
                placeholder="Search starting city or town"
                disabled={planner.isPlanning}
              />
            </div>

            <button
              type="button"
              onClick={swapLocations}
              disabled={
                planner.isPlanning ||
                (!origin && !destination)
              }
              className="mm-button mm-button-secondary justify-self-center lg:mt-7"
              aria-label="Swap starting location and destination"
            >
              <ArrowDownUp size={20} aria-hidden="true" />
              Swap
            </button>

            <div className="min-w-0">
              <ConsumerLocationSelector
                key={`destination-${selectorVersion}`}
                title="Destination"
                value={destination}
                onChange={changeDestination}
                placeholder="Search destination city or town"
                disabled={planner.isPlanning}
              />
            </div>

          </div>

          <div className="border-t border-slate-200 pt-5">

            <div className="grid gap-4 sm:grid-cols-2">

              <div>
                <label
                  htmlFor="journey-date"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold"
                >
                  <CalendarDays size={18} aria-hidden="true" />
                  Departure date
                </label>

                <input
                  id="journey-date"
                  type="date"
                  value={departure.date}
                  disabled={planner.isPlanning}
                  className="mm-input"
                  onChange={event => {
                    clearResults();
                    setDeparture(previous => ({
                      ...previous,
                      date: event.target.value,
                    }));
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="journey-time"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold"
                >
                  <Clock size={18} aria-hidden="true" />
                  Departure time (IST)
                </label>

                <input
                  id="journey-time"
                  type="time"
                  value={departure.time}
                  disabled={planner.isPlanning}
                  className="mm-input"
                  onChange={event => {
                    clearResults();
                    setDeparture(previous => ({
                      ...previous,
                      time: event.target.value,
                    }));
                  }}
                />
              </div>

            </div>

          </div>

          {inputError && (
            <div
              role="alert"
              className="flex gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle
                size={20}
                className="shrink-0"
                aria-hidden="true"
              />
              {inputError}
            </div>
          )}

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={handlePlan}
              disabled={planner.isPlanning}
              className="mm-button mm-button-primary flex-1 sm:flex-none"
            >
              {planner.isPlanning ? (
                <Loader2
                  size={20}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Navigation size={20} aria-hidden="true" />
              )}

              {planner.isPlanning
                ? 'Finding routes...'
                : 'Explore routes'}
            </button>

            {planner.isPlanning && (
              <button
                type="button"
                onClick={planner.cancel}
                className="mm-button mm-button-secondary"
              >
                Cancel
              </button>
            )}

          </div>

          {planner.isPlanning && (
            <p role="status" className="mm-muted text-sm">
              Retrieving routes and preparing journey
              sample points...
            </p>
          )}

          {planner.isCancelled && (
            <p role="status" className="mm-muted text-sm">
              Request cancelled. You can explore routes again.
            </p>
          )}

          {planner.error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 p-4 text-sm text-red-800"
            >
              {planner.error.message}
            </div>
          )}

        </div>

        {planner.data && (

          <section
            aria-label="Journey results"
            className="space-y-4"
          >

            <div>
              <h2 className="text-2xl font-bold">
                Available routes
              </h2>

              <p className="mm-muted mt-1 text-sm">
                {origin?.label} to {destination?.label}
                {' · '}
                {planner.data.planned_routes}
                {' route(s)'}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

              {planner.data.routes.map((route, index) => {

                const selected =
                  selectedRouteId === route.route_id;

                return (
                  <button
                    key={route.route_id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      selectRoute(route.route_id)
                    }
                    className={`mm-card space-y-4 p-5 text-left ${
                      selected
                        ? '!border-emerald-600 ring-2 ring-emerald-600'
                        : 'hover:border-slate-400'
                    }`}
                  >

                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">
                        Route {index + 1}
                      </span>

                      {selected && (
                        <span className="text-xs font-semibold text-emerald-800">
                          Selected
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">

                      <div>
                        <p className="mm-muted text-xs">
                          Distance
                        </p>
                        <p className="text-xl font-bold">
                          {route.distance_km.toFixed(1)} km
                        </p>
                      </div>

                      <div>
                        <p className="mm-muted text-xs">
                          Estimated duration
                        </p>
                        <p className="text-xl font-bold">
                          {formatDuration(route.duration_minutes)}
                        </p>
                      </div>

                      <div>
                        <p className="mm-muted text-xs">
                          Departure (IST)
                        </p>
                        <p className="text-sm font-semibold">
                          {formatIST(route.estimated_departure)}
                        </p>
                      </div>

                      <div>
                        <p className="mm-muted text-xs">
                          Estimated arrival (IST)
                        </p>
                        <p className="text-sm font-semibold">
                          {formatIST(route.estimated_arrival)}
                        </p>
                      </div>

                    </div>

                    <div className="border-t border-slate-200 pt-3 text-xs text-slate-600">
                      {route.sample_count} sample points
                      {' · '}
                      {route.provider}
                    </div>

                  </button>
                );
              })}

            </div>

            <RouteComparison
                weatherProvider={planner.data.weather_summary?.provider ?? "Not requested"}
              routes={planner.data.routes}
              selectedRouteId={selectedRouteId}
              onSelectRoute={selectRoute}
            />

            <JourneyMap
              routes={planner.data.routes}
              selectedRouteId={selectedRouteId}
              originLabel={origin?.label ?? 'Origin'}
              destinationLabel={destination?.label ?? 'Destination'}
              onSelectRoute={selectRoute}
              selectedSampleId={selectedSampleId}
              onSelectSample={setSelectedSampleId}
            />

            {selectedRoute && (
              <JourneyWeatherTrends
                weatherProvider={planner.data.weather_summary?.provider ?? "Not requested"}
                selectedSampleId={selectedSampleId}
                onSelectSample={setSelectedSampleId}
                route={selectedRoute}
                originLabel={origin?.label ?? 'Origin'}
                destinationLabel={destination?.label ?? 'Destination'}
              />
            )}

            {selectedRoute && (
              <JourneyTimeline
                weatherProvider={planner.data.weather_summary?.provider ?? "Not requested"}
                selectedSampleId={selectedSampleId}
                onSelectSample={setSelectedSampleId}
                key={`${planner.data.generated_at}-${selectedRoute.route_id}`}
                route={selectedRoute}
                originLabel={origin?.label ?? 'Origin'}
                destinationLabel={destination?.label ?? 'Destination'}
              />
            )}


            <div className="mm-card p-4 text-sm">

              <p className="font-semibold">
                Journey information
              </p>

              <p className="mm-muted mt-2">
                {planner.data.total_samples} sample points
                prepared across all displayed routes.
              </p>

              {planner.data.weather_summary ? (
                <div className="mt-4 space-y-3">

                  <h3 className="font-semibold">
                    Journey weather coverage
                  </h3>
                  {planner.data.weather_summary.provider === 'WeatherAPI.com' && (
                    <p className="mm-muted text-xs">
                      WeatherAPI.com fallback provides up to three days. Fields without comparable
                      measurements and arrival times outside the provider forecast window are unavailable.
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">

                    <div className="rounded-xl bg-sky-50 p-3">
                      <div className="text-xs text-slate-600">
                        Available
                      </div>
                      <div className="mt-1 text-xl font-bold text-sky-800">
                        {planner.data.weather_summary.available_samples}
                      </div>
                    </div>

                    <div className="rounded-xl bg-amber-50 p-3">
                      <div className="text-xs text-slate-600">
                        Partial
                      </div>
                      <div className="mt-1 text-xl font-bold text-amber-800">
                        {planner.data.weather_summary.partial_samples}
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-100 p-3">
                      <div className="text-xs text-slate-600">
                        Unavailable
                      </div>
                      <div className="mt-1 text-xl font-bold">
                        {planner.data.weather_summary.unavailable_samples}
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-100 p-3">
                      <div className="text-xs text-slate-600">
                        Usable coverage
                      </div>
                      <div className="mt-1 text-xl font-bold">
                        {planner.data.weather_summary.coverage_pct.toFixed(1)}%
                      </div>
                    </div>

                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-sky-500"
                      style={{
                        width: `${planner.data.weather_summary.coverage_pct}%`,
                      }}
                    />
                  </div>

                  <p className="mm-muted text-xs">
                    Coverage includes complete and partial forecasts.
                    It does not measure forecast accuracy or road safety.
                  </p>

                  <p className="mm-muted text-xs">
                    Select a map marker to explore weather at its
                    estimated arrival time.
                  </p>

                </div>
              ) : (
                <p className="mm-muted mt-2">
                  Weather forecasts were not requested.
                </p>
              )}

              <p className="mm-muted mt-3 text-xs">
                Experimental ML predictions are not included
                in the consumer Journey Planner.
              </p>

              <p className="mm-muted mt-2">
                {planner.data.disclaimer}
              </p>

              <p className="mm-muted mt-3 text-xs">
                {planner.data.attribution.maps}
                {' · '}
                {planner.data.attribution.routing}
                {planner.data.attribution.weather &&
                  ` · ${planner.data.attribution.weather}`}
              </p>

            </div>

          </section>
        )}

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Travel information notice:</strong>
          {' '}Routes and travel times are estimates.
          Live traffic, road closures and road safety
          conditions are not verified.
          Use official travel advisories and operate
          the planner only while safely stopped or
          as a passenger.
        </div>

      </section>

    </ConsumerShell>
  );
}
