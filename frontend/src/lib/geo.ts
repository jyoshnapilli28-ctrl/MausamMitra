import type { Coordinates, LonLatTuple } from '@/api/types';
import { PILOT_REGION } from '@/config/env';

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
 * Checks whether coordinates lie within FrostRoute's experimental pilot bounding box
 * enforced by /api/v1/analysis and /api/v1/scenarios/compare:
 * 24 <= lat <= 33 and 73 <= lon <= 85.
 */
export function isInsidePilotRegion(coords: Coordinates): boolean {
  if (!isValidCoordinates(coords)) return false;
  return (
    coords.latitude >= PILOT_REGION.minLat &&
    coords.latitude <= PILOT_REGION.maxLat &&
    coords.longitude >= PILOT_REGION.minLon &&
    coords.longitude <= PILOT_REGION.maxLon
  );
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
 * Leaflet bounding box corners for the experimental pilot region:
 * [[south, west], [north, east]].
 */
export const PILOT_REGION_BOUNDS: [LatLonTuple, LatLonTuple] = [
  [PILOT_REGION.minLat, PILOT_REGION.minLon],
  [PILOT_REGION.maxLat, PILOT_REGION.maxLon],
];
