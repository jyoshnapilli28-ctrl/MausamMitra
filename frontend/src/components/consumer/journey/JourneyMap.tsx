import { useEffect, useMemo, useState } from 'react';

import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  useMap,
} from 'react-leaflet';

import {
  latLngBounds,
  type LatLngTuple,
} from 'leaflet';

import type {
  JourneyRoute,
  JourneySample,
} from '@/api/types';

import {
  getWeatherCondition,
} from '../weather/WeatherCondition';




import 'leaflet/dist/leaflet.css';


interface JourneyMapProps {
  routes: JourneyRoute[];
  selectedRouteId: string | null;
  originLabel: string;
  destinationLabel: string;
  selectedSampleId: number | null;
  onSelectSample: (id: number | null) => void;
  onSelectRoute: (routeId: string) => void;
}


function FitRoute({
  positions,
  fitVersion,
}: {
  positions: LatLngTuple[];
  fitVersion: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (positions.length < 2) return;

    map.closePopup();
    map.invalidateSize({ pan: false });

    map.fitBounds(latLngBounds(positions), {
      padding: [40, 40],
      maxZoom: 14,
      animate: false,
    });
  }, [map, positions, fitVersion]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ pan: false });
    });

    observer.observe(map.getContainer());

    return () => observer.disconnect();
  }, [map]);

  return null;
}

function CompactWeather({
  sample,
  title,
  subtitle,
}: {
  sample: JourneySample;
  title: string;
  subtitle?: string;
}) {
  const weather = sample.forecast?.weather;

  const { label, Icon } = getWeatherCondition(
    weather?.weather_code,
    weather?.is_day
  );

  const arrival = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(sample.estimated_timestamp));

  return (
    <div className="w-[180px] space-y-1 text-slate-800">
      <div className="text-sm font-bold">
        {title}
      </div>

      {subtitle && (
        <div className="text-xs text-slate-500">
          {subtitle}
        </div>
      )}

      <div className="flex items-center gap-3">
        <Icon
          size={28}
          className="text-amber-500"
          aria-hidden="true"
        />

        <div>
          <div className="text-lg font-bold">
            {weather?.temperature_c != null
              ? `${weather.temperature_c.toFixed(1)}°C`
              : 'Unavailable'}
          </div>

          <div className="text-xs">
            {label}
          </div>
        </div>
      </div>

      <div className="text-xs text-slate-500">
        Arrival: {arrival} IST
      </div>

      <div className="text-xs text-slate-500">
        See journey weather timeline
      </div>
    </div>
  );
}


export function JourneyMap({
  routes,
  selectedRouteId,
  originLabel,
  destinationLabel,
  selectedSampleId,
  onSelectSample,
  onSelectRoute,
}: JourneyMapProps) {

  const selected =
    routes.find(
      route => route.route_id === selectedRouteId
    ) ?? routes[0];

  const positions = useMemo<LatLngTuple[]>(
    () => selected
      ? selected.geometry.coordinates.map(
          ([lon, lat]) => [lat, lon]
        )
      : [],
    [selected]
  );



  const [fitVersion, setFitVersion] = useState(0);
  const [expanded, setExpanded] = useState(false);



  if (!selected || positions.length < 2) {
    return null;
  }

  const start = positions[0]!;
  const end = positions[positions.length - 1]!;

  const alternatives = routes.filter(
    route => route.route_id !== selected.route_id
  );

  return (
    <section className="mm-card overflow-hidden">

      <div className="space-y-2 p-5">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">
            Journey map
          </h2>

          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-100"
              onClick={() => setFitVersion(value => value + 1)}
            >
              Fit Route
            </button>

            <button
              type="button"
              aria-expanded={expanded}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-100"
              onClick={() => setExpanded(value => !value)}
            >
              {expanded ? 'Reduce map' : 'Expand map'}
            </button>
          </div>
        </div>

        <p className="mm-muted text-sm">
          {originLabel} to {destinationLabel}
          {' · '}
          {selected.distance_km.toFixed(1)} km
        </p>

        <div className="flex flex-wrap gap-4 text-xs">

          <span className="flex items-center gap-2">
            <span className="h-1 w-6 rounded bg-emerald-600" />
            Selected route
          </span>

          <span className="flex items-center gap-2">
            <span className="h-1 w-6 rounded bg-slate-400" />
            Alternative route
          </span>

          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border-2 border-slate-700 bg-sky-400" />
            Forecast available
          </span>

          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border-2 border-slate-700 bg-amber-400" />
            Partial forecast
          </span>

          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border-2 border-slate-700 bg-slate-300" />
            Forecast unavailable or not requested
          </span>

        </div>
      </div>

      <div
        className={`mm-journey-map relative isolate w-full ${
          expanded
            ? 'h-[75vh]'
            : 'h-[420px] md:h-[540px]'
        }`}
        aria-label="Interactive journey route map"
      >

        <MapContainer
          center={start}
          zoom={6}
          scrollWheelZoom={true}
          zoomSnap={0.5}
          zoomDelta={0.5}
          wheelPxPerZoomLevel={100}
          dragging={true}
          doubleClickZoom={false}
          touchZoom={true}
          inertia={true}
          preferCanvas={false}
          style={{
            height: '100%',
            width: '100%',
          }}
        >

          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          <FitRoute
            positions={positions}
            fitVersion={fitVersion}
          />

          {alternatives.map(route => (

            <Polyline
              key={route.route_id}
              positions={
                route.geometry.coordinates.map(
                  ([lon, lat]): LatLngTuple => [lat, lon]
                )
              }
              pathOptions={{
                color: '#94a3b8',
                weight: 5,
                opacity: 0.8,
              }}
              eventHandlers={{
                click: () =>
                  onSelectRoute(route.route_id),
              }}
            >

            </Polyline>

          ))}

          <Polyline
            key={selected.route_id}
            positions={positions}
            pathOptions={{
              color: '#13865b',
              weight: 6,
              opacity: 0.95,
            }}
          />

          {selected.samples.slice(1, -1).map(sample => (

            <CircleMarker
              key={`${selected.route_id}-${sample.sample_id}`}
              center={[
                sample.latitude,
                sample.longitude,
              ]}
              radius={
                selectedSampleId === sample.sample_id ? 12 : 9
              }
              bubblingMouseEvents={false}
              eventHandlers={{
                click: () => onSelectSample(sample.sample_id),
              }}
              pathOptions={{
                color:
                  selectedSampleId === sample.sample_id
                    ? '#0369a1'
                    : '#142D4E',
                fillColor:
                  sample.weather_status === 'available'
                    ? '#38bdf8'
                    : sample.weather_status === 'partial'
                      ? '#fbbf24'
                      : '#cbd5e1',
                fillOpacity: 1,
                weight: 2,
              }}
            >
              <Popup
                maxWidth={210}
                autoPan
                autoPanPadding={[12, 12]}
              >
                <CompactWeather
                  sample={sample}
                  title={
                    sample.location?.display_name ??
                    'Location name unavailable'
                  }
                  subtitle={
                    sample.location?.state ?? undefined
                  }
                />
              </Popup>
            </CircleMarker>

          ))}

          <CircleMarker
            center={start}
            radius={
              selectedSampleId === selected.samples[0]?.sample_id
                ? 15 : 11
            }
            bubblingMouseEvents={false}
            eventHandlers={{
              click: () => onSelectSample(
                selected.samples[0]?.sample_id ?? null
              ),
            }}
            pathOptions={{
              color: '#ffffff',
              fillColor: '#13865b',
              fillOpacity: 1,
              weight: 3,
            }}
          >
            <Popup
              maxWidth={210}
              autoPan
              autoPanPadding={[12, 12]}
            >
              {selected.samples[0] && (
                <CompactWeather
                  sample={selected.samples[0]}
                  title={originLabel}
                />
              )}
            </Popup>
          </CircleMarker>

          <CircleMarker
            center={end}
            radius={
              selectedSampleId ===
                selected.samples[selected.samples.length - 1]?.sample_id
                ? 15 : 11
            }
            bubblingMouseEvents={false}
            eventHandlers={{
              click: () => onSelectSample(
                selected.samples[selected.samples.length - 1]
                  ?.sample_id ?? null
              ),
            }}
            pathOptions={{
              color: '#ffffff',
              fillColor: '#dc2626',
              fillOpacity: 1,
              weight: 3,
            }}
          >
            <Popup
              maxWidth={210}
              autoPan
              autoPanPadding={[12, 12]}
            >
              {selected.samples[selected.samples.length - 1] && (
                <CompactWeather
                  sample={selected.samples[selected.samples.length - 1]!}
                  title={destinationLabel}
                />
              )}
            </Popup>
          </CircleMarker>

        </MapContainer>

      </div>

      <div className="mm-muted border-t border-slate-200 px-4 py-3 text-[11px]">
        Routing: OSRM · Weather: Open-Meteo ·{' '}
        Localities: <a
          href="https://www.geonames.org/"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >GeoNames</a> (CC BY 4.0) ·
        Boundaries: geoBoundaries / DataMeet India
        (CC BY 2.5 IN).
        Locality names and forecasts are approximate.
        Marker colors indicate forecast availability,
        not road safety.
      </div>

    </section>
  );
}
