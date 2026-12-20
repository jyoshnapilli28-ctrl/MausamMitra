import { WINTER_EXPANSION } from '@/data/winterExpansion.generated';

const configuredApiOrigin = import.meta.env.VITE_API_BASE_URL;

export const API_CONFIG = {
  baseUrl: (configuredApiOrigin === 'same-origin'
    ? window.location.origin
    : configuredApiOrigin ?? 'http://127.0.0.1:8000').replace(/\/+$/, ''),
  timeoutMs: parsePositiveInt(import.meta.env.VITE_API_TIMEOUT_MS, 30_000),
  analysisTimeoutMs: parsePositiveInt(import.meta.env.VITE_ANALYSIS_TIMEOUT_MS, 180_000),
} as const;

export const MAP_CONFIG = {
  /**
   * Standard OpenStreetMap raster tiles are used for low-volume local prototype
   * viewing only, subject to OSMF's Tile Usage Policy. Override via environment
   * variables for production or higher-volume deployments.
   */
  tileUrl: import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  tileAttribution:
    import.meta.env.VITE_MAP_TILE_ATTRIBUTION ||
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
  maxZoom: 19,
} as const;

export const RESEARCH_STATIONS = WINTER_EXPANSION.stations.map((station) => ({
  city: station.city,
  station: station.station,
  latitude: station.latitude,
  longitude: station.longitude,
})) as ReadonlyArray<{
  city: string;
  station: string;
  latitude: number;
  longitude: number;
}>;

export const RESEARCH_COVERAGE = {
  minLat: Math.min(...RESEARCH_STATIONS.map((station) => station.latitude)),
  maxLat: Math.max(...RESEARCH_STATIONS.map((station) => station.latitude)),
  minLon: Math.min(...RESEARCH_STATIONS.map((station) => station.longitude)),
  maxLon: Math.max(...RESEARCH_STATIONS.map((station) => station.longitude)),
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST (UTC+05:30)',
} as const;

export const RESEARCH_COVERAGE_LABEL =
  `${RESEARCH_COVERAGE.minLat.toFixed(2)}°–${RESEARCH_COVERAGE.maxLat.toFixed(2)}°N, ` +
  `${RESEARCH_COVERAGE.minLon.toFixed(2)}°–${RESEARCH_COVERAGE.maxLon.toFixed(2)}°E`;

export const RESEARCH_COVERAGE_DESCRIPTION =
  `Envelope around ${RESEARCH_STATIONS.length} research station coordinates; not uniform spatial validation.`;

export const PROTOTYPE_LIMITS = {
  maxDistanceKm: 600,
  minIntervalKm: 20,
  maxIntervalKm: 100,
  defaultIntervalKm: 30,
  maxAnalysisRoutes: 2,
  maxAnalysisSamples: 40,
  maxScenarioSamples: 32,
  minScenarioTimes: 2,
  maxScenarioTimes: 3,
} as const;

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}
