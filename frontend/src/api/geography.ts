import { apiRequest } from './client';

export interface GeographyResponse {
  latitude: number;
  longitude: number;
  locality: string | null;
  locality_type: string | null;
  district: string | null;
  state: string | null;
  country: string | null;
  display_name: string;
  full_name: string | null;
  locality_resolved: boolean;
  approximate: boolean;
}

function validateGeography(
  data: unknown
): GeographyResponse {

  if (!data || typeof data !== 'object') {
    throw new Error('Invalid geography response');
  }

  const value = data as Record<string, unknown>;

  const nullableFields = [
    'locality',
    'locality_type',
    'district',
    'state',
    'country',
    'full_name',
  ];

  for (const field of nullableFields) {
    if (
      value[field] !== null &&
      typeof value[field] !== 'string'
    ) {
      throw new Error(`Invalid geography field: ${field}`);
    }
  }

  if (
    typeof value.latitude !== 'number' ||
    !Number.isFinite(value.latitude) ||
    Math.abs(value.latitude) > 90 ||
    typeof value.longitude !== 'number' ||
    !Number.isFinite(value.longitude) ||
    Math.abs(value.longitude) > 180 ||
    typeof value.display_name !== 'string' ||
    typeof value.locality_resolved !== 'boolean' ||
    value.approximate !== true
  ) {
    throw new Error('Invalid geography response');
  }

  return value as unknown as GeographyResponse;
}

export function reverseGeography(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<GeographyResponse> {

  return apiRequest({
    method: 'GET',
    path: '/api/v1/locations/reverse',
    query: {
      latitude: String(latitude),
      longitude: String(longitude),
      include_locality: 'true',
    },
    signal,
    timeoutMs: 30000,
    validate: validateGeography,
  });
}
