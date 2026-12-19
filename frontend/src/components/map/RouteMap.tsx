import { useEffect, useMemo, useState } from 'react';
import { latLngBounds } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CircleMarker, MapContainer, Polyline, Popup, Rectangle, TileLayer, useMap } from 'react-leaflet';
import type { Coordinates, ExposureSample, GeoJsonLineString } from '@/api/types';
import { formatCoordinate, formatDistanceKm, formatExperimentalScore, formatVisibilityMeters } from '@/lib/format';
import { geoJsonLineToLeaflet, PILOT_REGION_BOUNDS, type LatLonTuple } from '@/lib/geo';

export interface MapRouteLayer {
  routeId: string;
  geometry: GeoJsonLineString;
  selected: boolean;
  onSelect?: () => void;
}

interface RouteMapProps {
  routes: MapRouteLayer[];
  samples: ExposureSample[];
  selectedSampleId: number | null;
  onSelectSample: (sampleId: number) => void;
  origin?: Coordinates | null;
  destination?: Coordinates | null;
  heightClassName?: string;
}

function FitBoundsHelper({ positions }: { positions: LatLonTuple[] }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length >= 2) {
      const bounds = latLngBounds(positions);
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 11 });
    } else if (positions.length === 1 && positions[0]) {
      map.setView(positions[0], 8);
    } else {
      map.fitBounds(PILOT_REGION_BOUNDS, { padding: [20, 20] });
    }
  }, [map, positions]);

  return null;
}

export function RouteMap({
  routes,
  samples,
  selectedSampleId,
  onSelectSample,
  origin,
  destination,
  heightClassName = 'h-[420px]',
}: RouteMapProps) {
  const [tileErrors, setTileErrors] = useState(0);

  const leafletRoutes = useMemo(
    () =>
      routes.map((route) => ({
        ...route,
        positions: geoJsonLineToLeaflet(route.geometry.coordinates),
      })),
    [routes]
  );

  const fitPositions = useMemo(() => {
    const selected = leafletRoutes.find((r) => r.selected) ?? leafletRoutes[0];
    if (selected && selected.positions.length >= 2) {
      return selected.positions;
    }
    const pts: LatLonTuple[] = [];
    if (origin) pts.push([origin.latitude, origin.longitude]);
    if (destination) pts.push([destination.latitude, destination.longitude]);
    return pts;
  }, [leafletRoutes, origin, destination]);

  return (
    <div className="space-y-2">
      {tileErrors >= 3 ? (
        <div
          role="status"
          className="rounded-lg border border-frost-warn/40 bg-frost-warn/10 px-3.5 py-2 text-xs text-amber-100"
        >
          Basemap tiles could not be loaded (network restriction or CARTO tile availability). Route
          geometry and weather sample coordinates remain rendered below on the coordinate canvas.
        </div>
      ) : null}

      <div
        className={`relative overflow-hidden rounded-xl border border-frost-border bg-frost-bg ${heightClassName}`}
        aria-label="Interactive route and weather sample map"
      >
        <MapContainer
          center={[28.6139, 77.209]}
          zoom={6}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            subdomains="abcd"
            maxZoom={19}
            eventHandlers={{
              tileerror: () => {
                setTileErrors((prev) => prev + 1);
              },
            }}
          />

          <FitBoundsHelper positions={fitPositions} />

          {/* Subtle pilot bounding box outline */}
          <Rectangle
            bounds={PILOT_REGION_BOUNDS}
            pathOptions={{
              color: '#475569',
              weight: 1,
              dashArray: '4 6',
              fill: false,
            }}
          />

          {/* Unselected routes first in neutral slate */}
          {leafletRoutes
            .filter((r) => !r.selected)
            .map((route) => (
              <Polyline
                key={route.routeId}
                positions={route.positions}
                pathOptions={{
                  color: '#64748B',
                  weight: 4,
                  opacity: 0.65,
                }}
                eventHandlers={route.onSelect ? { click: route.onSelect } : undefined}
              />
            ))}

          {/* Selected route in neutral slate-blue (no green/red safety meaning) */}
          {leafletRoutes
            .filter((r) => r.selected)
            .map((route) => (
              <Polyline
                key={route.routeId}
                positions={route.positions}
                pathOptions={{
                  color: '#94A3B8',
                  weight: 5,
                  opacity: 0.95,
                }}
              />
            ))}

          {/* Origin & Destination markers */}
          {origin ? (
            <CircleMarker
              center={[origin.latitude, origin.longitude]}
              radius={7}
              pathOptions={{ color: '#F1F5F9', fillColor: '#38BDF8', fillOpacity: 1, weight: 2 }}
            >
              <Popup>
                <div className="text-xs">
                  <p className="font-semibold">Origin</p>
                  <p className="font-mono text-[11px]">
                    {formatCoordinate(origin.latitude, 5)}, {formatCoordinate(origin.longitude, 5)}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          ) : null}

          {destination ? (
            <CircleMarker
              center={[destination.latitude, destination.longitude]}
              radius={7}
              pathOptions={{ color: '#F1F5F9', fillColor: '#67E8F9', fillOpacity: 1, weight: 2 }}
            >
              <Popup>
                <div className="text-xs">
                  <p className="font-semibold">Destination</p>
                  <p className="font-mono text-[11px]">
                    {formatCoordinate(destination.latitude, 5)},{' '}
                    {formatCoordinate(destination.longitude, 5)}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          ) : null}

          {/* Successful sample markers only (failed samples carry no coordinates) */}
          {samples.map((sample) => {
            const isSelected = sample.sample_id === selectedSampleId;
            return (
              <CircleMarker
                key={sample.sample_id}
                center={[sample.latitude, sample.longitude]}
                radius={isSelected ? 9 : sample.experimental_flag ? 7 : 5.5}
                pathOptions={{
                  color: isSelected
                    ? '#F1F5F9'
                    : sample.experimental_flag
                      ? '#F59E0B'
                      : '#38BDF8',
                  fillColor: sample.experimental_flag ? '#C084FC' : '#38BDF8',
                  fillOpacity: 0.9,
                  weight: isSelected ? 3 : 2,
                }}
                eventHandlers={{
                  click: () => onSelectSample(sample.sample_id),
                }}
              >
                <Popup>
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold">
                      Sample #{sample.sample_id} ({formatDistanceKm(sample.distance_from_origin_km, 1)})
                    </p>
                    <p>Provider Vis: {formatVisibilityMeters(sample.provider_visibility_m, 0)}</p>
                    <p>ML Vis (Exp.): {formatVisibilityMeters(sample.ml_visibility_m, 0)}</p>
                    <p>Disagreement: {formatVisibilityMeters(sample.absolute_disagreement_m, 0)}</p>
                    <p>
                      Exp. Score (uncalibrated): {formatExperimentalScore(sample.low_visibility_score, 4)}
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

      {/* Neutral visual legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-frost-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-[#94A3B8]" aria-hidden="true" />
          Selected route (neutral)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" aria-hidden="true" />
          Sample (no flag)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-[#F59E0B] bg-[#C084FC]" aria-hidden="true" />
          Sample (experimental flag)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-[#475569]" aria-hidden="true" />
          Pilot bounds (24°–33°N, 73°–85°E)
        </span>
        <span className="text-frost-subtle">
          Basemap: CARTO Dark Matter (subject to usage terms) &amp; OpenStreetMap contributors.
        </span>
      </div>
    </div>
  );
}
