import type { Coordinates, LonLatTuple } from '@/api/types';
import { PROTOTYPE_LIMITS, RESEARCH_COVERAGE, RESEARCH_STATIONS } from '@/config/env';

/** Leaflet expects [latitude, longitude] tuples. */
export type LatLonTuple = [number, number];

export function isValidLatitude(latitude: number): boolean {
  return Number.isFinite(latitude) && latitude >= -90 && latitude <= 90;
}

export function isValidLongitude(longitude: number): boolean {
  return Number.isFinite(longitude) && longitude >= -180 && longitude <= 180;
}

export function isValidCoordinates(coords: Coordinates): boolean {
  return isValidLatitude(coords.latitude) && isValidLongitude(coords.longitude);
}

/**
 * Checks the manifest-derived 15-station research inference envelope enforced by
 * /api/v1/analysis and /api/v1/scenarios/compare. This envelope is not a claim of
 * uniform spatial validation between research stations.
 */
export function isInsideResearchCoverage(coords: Coordinates): boolean {
  if (!isValidCoordinates(coords)) return false;
  return (
    coords.latitude >= RESEARCH_COVERAGE.minLat &&
    coords.latitude <= RESEARCH_COVERAGE.maxLat &&
    coords.longitude >= RESEARCH_COVERAGE.minLon &&
    coords.longitude <= RESEARCH_COVERAGE.maxLon
  );
}

export function geodesicDistanceKm(a: Coordinates, b: Coordinates): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(b.latitude - a.latitude);
  const longitudeDelta = radians(b.longitude - a.longitude);
  const latitudeA = radians(a.latitude);
  const latitudeB = radians(b.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitudeA) * Math.cos(latitudeB) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

export function isWithinPrototypeGeodesicLimit(a: Coordinates, b: Coordinates): boolean {
  return geodesicDistanceKm(a, b) <= PROTOTYPE_LIMITS.maxDistanceKm;
}

export interface NearbyResearchStation {
  city: string;
  station: string;
  coordinates: Coordinates;
  distanceKm: number;
}

export function findNearbyResearchStations(
  reference: Coordinates,
  excludedCoordinates?: Coordinates
): NearbyResearchStation[] {
  return RESEARCH_STATIONS
    .map((station) => ({
      city: station.city,
      station: station.station,
      coordinates: { latitude: station.latitude, longitude: station.longitude },
      distanceKm: geodesicDistanceKm(reference, station),
    }))
    .filter(
      (station) =>
        station.distanceKm <= PROTOTYPE_LIMITS.maxDistanceKm &&
        (!excludedCoordinates ||
          station.coordinates.latitude !== excludedCoordinates.latitude ||
          station.coordinates.longitude !== excludedCoordinates.longitude)
    )
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export function areCoordinatesEqual(a: Coordinates, b: Coordinates): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

/**
 * Converts a single GeoJSON [longitude, latitude] coordinate tuple into a
 * Leaflet [latitude, longitude] tuple while preserving full floating-point precision.
 */
export function geoJsonToLeafletTuple(coord: LonLatTuple): LatLonTuple {
  return [coord[1], coord[0]];
}

/**
 * Converts an array of GeoJSON [longitude, latitude] coordinates into Leaflet
 * [latitude, longitude] coordinates while preserving exact coordinate precision.
 */
export function geoJsonLineToLeaflet(coords: LonLatTuple[]): LatLonTuple[] {
  return coords.map(geoJsonToLeafletTuple);
}

/**
 * Leaflet bounding box corners for the expanded research envelope:
 * [[south, west], [north, east]].
 */
export const RESEARCH_COVERAGE_BOUNDS: [LatLonTuple, LatLonTuple] = [
  [RESEARCH_COVERAGE.minLat, RESEARCH_COVERAGE.minLon],
  [RESEARCH_COVERAGE.maxLat, RESEARCH_COVERAGE.maxLon],
];
