import { useEffect, useMemo, useRef, useState } from 'react';
import { latLngBounds } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CircleMarker,
  MapContainer,
  Pane,
  Polyline,
  Popup,
  Rectangle,
  TileLayer,
  useMap,
} from 'react-leaflet';
import type { Coordinates, ExposureSample, GeoJsonLineString } from '@/api/types';
import { MAP_CONFIG } from '@/config/env';
import {
  formatCoordinate,
  formatDistanceKm,
  formatExperimentalScore,
  formatVisibilityMeters,
} from '@/lib/format';
import { geoJsonLineToLeaflet, RESEARCH_COVERAGE_BOUNDS, type LatLonTuple } from '@/lib/geo';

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

function FitBoundsHelper({
  positions,
  fitKey,
}: {
  positions: LatLonTuple[];
  fitKey: string;
}) {
  const map = useMap();
  const positionsRef = useRef(positions);
  positionsRef.current = positions;

  useEffect(() => {
    const applyFit = () => {
      map.invalidateSize({ animate: false });
      const pts = positionsRef.current;
      if (pts.length >= 2) {
        const bounds = latLngBounds(pts);
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [36, 36], maxZoom: 11, animate: false });
        }
      } else if (pts.length === 1 && pts[0]) {
        map.setView(pts[0], 8, { animate: false });
      } else {
        map.fitBounds(RESEARCH_COVERAGE_BOUNDS, { padding: [20, 20], animate: false });
      }
    };

    const rafId = requestAnimationFrame(applyFit);

    const container = map.getContainer();
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && container) {
      observer = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
      });
      observer.observe(container);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [map, fitKey]);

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

  const { fitPositions, fitKey } = useMemo(() => {
    const selected = leafletRoutes.find((r) => r.selected) ?? leafletRoutes[0];
    if (selected && selected.positions.length >= 2) {
      const first = selected.positions[0]!;
      const last = selected.positions[selected.positions.length - 1]!;
      return {
        fitPositions: selected.positions,
        fitKey: `${selected.routeId}:${selected.positions.length}:${first[0]},${first[1]}:${last[0]},${last[1]}`,
      };
    }

    const pts: LatLonTuple[] = [];
    if (samples.length > 0) {
      for (const s of samples) {
        if (Number.isFinite(s.latitude) && Number.isFinite(s.longitude)) {
          pts.push([s.latitude, s.longitude]);
        }
      }
    }
    if (pts.length === 0) {
      if (origin) pts.push([origin.latitude, origin.longitude]);
      if (destination) pts.push([destination.latitude, destination.longitude]);
    }
    return {
      fitPositions: pts,
      fitKey: `pts:${pts.length}:${origin?.latitude ?? ''},${origin?.longitude ?? ''}:${destination?.latitude ?? ''},${destination?.longitude ?? ''}`,
    };
  }, [leafletRoutes, samples, origin, destination]);

  return (
    <div className="space-y-2">
      {tileErrors >= 3 ? (
        <div
          role="status"
          className="rounded-lg border border-frost-warn/40 bg-frost-warn/10 px-3.5 py-2 text-xs text-amber-100"
        >
          Basemap tiles could not be loaded (network restriction or tile provider availability).
          Route geometry and weather sample coordinates remain rendered below on the coordinate
          canvas.
        </div>
      ) : null}

      <div
        className={`frost-dark-map relative overflow-hidden rounded-xl border border-frost-border bg-frost-bg ${heightClassName}`}
        aria-label="Interactive route and weather sample map"
      >
        <MapContainer
          center={[28.6139, 77.209]}
          zoom={6}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution={MAP_CONFIG.tileAttribution}
            url={MAP_CONFIG.tileUrl}
            maxZoom={MAP_CONFIG.maxZoom}
            eventHandlers={{
              tileerror: () => {
                setTileErrors((prev) => prev + 1);
              },
            }}
          />

          <FitBoundsHelper positions={fitPositions} fitKey={fitKey} />

          {/* Subtle pilot bounding box outline */}
          <Pane name="frost-bounds" style={{ zIndex: 350 }}>
            <Rectangle
              bounds={RESEARCH_COVERAGE_BOUNDS}
              pathOptions={{
                color: '#475569',
                weight: 1,
                dashArray: '4 6',
                fill: false,
              }}
            />
          </Pane>

          {/* Route polylines with high-contrast neutral casing */}
          <Pane name="frost-routes" style={{ zIndex: 420 }}>
            {leafletRoutes
              .filter((r) => !r.selected && r.positions.length >= 2)
              .map((route) => (
                <Polyline
                  key={route.routeId}
                  positions={route.positions}
                  pathOptions={{
                    color: '#64748B',
                    weight: 4,
                    opacity: 0.75,
                  }}
                  eventHandlers={route.onSelect ? { click: route.onSelect } : undefined}
                />
              ))}

            {leafletRoutes
              .filter((r) => r.selected && r.positions.length >= 2)
              .flatMap((route) => [
                <Polyline
                  key={`${route.routeId}-casing`}
                  positions={route.positions}
                  pathOptions={{
                    color: '#0B1120',
                    weight: 8,
                    opacity: 0.85,
                  }}
                  interactive={false}
                />,
                <Polyline
                  key={route.routeId}
                  positions={route.positions}
                  pathOptions={{
                    color: '#E2E8F0',
                    weight: 4,
                    opacity: 0.95,
                  }}
                />,
              ])}
          </Pane>

          {/* Origin, destination, and sample markers always rendered above routes */}
          <Pane name="frost-markers" style={{ zIndex: 460 }}>
            {origin ? (
              <CircleMarker
                center={[origin.latitude, origin.longitude]}
                radius={7}
                pathOptions={{
                  color: '#0B1120',
                  fillColor: '#38BDF8',
                  fillOpacity: 1,
                  weight: 2.5,
                }}
              >
                <Popup pane="popupPane">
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
                pathOptions={{
                  color: '#0B1120',
                  fillColor: '#67E8F9',
                  fillOpacity: 1,
                  weight: 2.5,
                }}
              >
                <Popup pane="popupPane">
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
                  radius={isSelected ? 10 : sample.experimental_flag ? 8 : 6.5}
                  pathOptions={{
                    color: isSelected
                      ? '#F1F5F9'
                      : sample.experimental_flag
                        ? '#F59E0B'
                        : '#0B1120',
                    fillColor: sample.experimental_flag ? '#C084FC' : '#38BDF8',
                    fillOpacity: 0.95,
                    weight: isSelected ? 3 : 2,
                  }}
                  eventHandlers={{
                    click: () => onSelectSample(sample.sample_id),
                  }}
                >
                  <Popup pane="popupPane">
                    <div className="space-y-1 text-xs">
                      <p className="font-semibold">
                        Sample #{sample.sample_id} ({formatDistanceKm(sample.distance_from_origin_km, 1)})
                      </p>
                      <p>Provider Vis: {formatVisibilityMeters(sample.provider_visibility_m, 0)}</p>
                      <p>ML Vis (Exp.): {formatVisibilityMeters(sample.ml_visibility_m, 0)}</p>
                      <p>Disagreement: {formatVisibilityMeters(sample.absolute_disagreement_m, 0)}</p>
                      <p>
                        Exp. Score (uncalibrated):{' '}
                        {formatExperimentalScore(sample.low_visibility_score, 4)}
                      </p>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </Pane>
        </MapContainer>
      </div>

      {/* Neutral visual legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-frost-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1 w-4 rounded-sm border border-[#0B1120] bg-[#E2E8F0]" aria-hidden="true" />
          Selected route (neutral)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" aria-hidden="true" />
          Sample (no flag)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full border border-[#F59E0B] bg-[#C084FC]"
            aria-hidden="true"
          />
          Sample (experimental flag)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm border border-dashed border-[#475569]"
            aria-hidden="true"
          />
          Station-coordinate envelope (not uniform validation)
        </span>
        <span className="text-frost-subtle">
          Basemap: OpenStreetMap standard tiles (low-volume prototype use, subject to OSMF tile
          usage policy).
        </span>
      </div>
    </div>
  );
}
