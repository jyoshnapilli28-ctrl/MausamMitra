import { describe, expect, it } from 'vitest';
import {
  formatCoordinate,
  formatDistanceKm,
  formatDurationMinutes,
  formatExperimentalScore,
  formatMetric,
  formatPercent,
  formatVisibilityKm,
  formatVisibilityMeters,
} from '@/lib/format';
import {
  areCoordinatesEqual,
  geodesicDistanceKm,
  geoJsonLineToLeaflet,
  geoJsonToLeafletTuple,
  isInsideResearchCoverage,
  isWithinPrototypeGeodesicLimit,
  isValidCoordinates,
} from '@/lib/geo';
import {
  awareIsoToUtcIso,
  formatIstTimestamp,
  hasDuplicateTimestamps,
  isTimezoneAwareIso,
  istInputToAwareIso,
  toIstDateTimeLocalInput,
  validateAnalysisReferenceTime,
  validateScenarioReferenceTime,
} from '@/lib/time';

describe('time utilities (Asia/Kolkata)', () => {
  it('converts IST input to aware ISO and UTC ISO independently of browser timezone', () => {
    const aware = istInputToAwareIso('2026-12-19T12:30');
    expect(aware).toBe('2026-12-19T12:30:00+05:30');
    expect(isTimezoneAwareIso(aware ?? '')).toBe(true);
    expect(awareIsoToUtcIso(aware ?? '')).toBe('2026-12-19T07:00:00.000Z');
    expect(toIstDateTimeLocalInput('2026-12-19T07:00:00Z')).toBe('2026-12-19T12:30');
  });

  it('rejects naive timestamps and invalid rollover dates', () => {
    expect(isTimezoneAwareIso('2026-12-19T12:30:00')).toBe(false);
    expect(istInputToAwareIso('2026-02-30T10:00')).toBeNull();
    expect(istInputToAwareIso('not-a-date')).toBeNull();
  });

  it('formats timestamps with explicit IST label', () => {
    const text = formatIstTimestamp('2026-12-19T07:00:00Z');
    expect(text).toContain('IST (UTC+05:30)');
    expect(text).toContain('12:30');
    expect(formatIstTimestamp(null)).toBe('—');
  });

  it('enforces endpoint-specific reference time windows', () => {
    const now = Date.parse('2026-12-19T06:00:00Z');

    // 3 minutes ago: allowed for /analysis, rejected for /scenarios/compare
    expect(validateAnalysisReferenceTime('2026-12-19T05:57:00Z', now).valid).toBe(true);
    expect(validateScenarioReferenceTime('2026-12-19T05:57:00Z', now).valid).toBe(false);

    // 6 minutes ago: rejected for both
    expect(validateAnalysisReferenceTime('2026-12-19T05:54:00Z', now).valid).toBe(false);

    // Exactly now & +24h: allowed for both
    expect(validateScenarioReferenceTime('2026-12-19T06:00:00Z', now).valid).toBe(true);
    expect(validateScenarioReferenceTime('2026-12-20T06:00:00Z', now).valid).toBe(true);
    expect(validateAnalysisReferenceTime('2026-12-20T06:00:01Z', now).valid).toBe(false);
    expect(validateScenarioReferenceTime('2026-12-20T06:00:01Z', now).valid).toBe(false);
  });

  it('detects duplicate scenario timestamps across offset representations', () => {
    expect(
      hasDuplicateTimestamps(['2026-12-19T12:30:00+05:30', '2026-12-19T07:00:00Z'])
    ).toBe(true);
    expect(
      hasDuplicateTimestamps(['2026-12-19T12:30:00+05:30', '2026-12-19T14:30:00+05:30'])
    ).toBe(false);
  });
});

describe('geospatial utilities', () => {
  it('validates coordinates and research envelope boundaries', () => {
    expect(isValidCoordinates({ latitude: 28.6139, longitude: 77.209 })).toBe(true);
    expect(isValidCoordinates({ latitude: 95, longitude: 77.209 })).toBe(false);
    expect(isValidCoordinates({ latitude: Number.NaN, longitude: 77.209 })).toBe(false);

    // Exact envelope corners included
    expect(isInsideResearchCoverage({ latitude: 24.744, longitude: 74.797 })).toBe(true);
    expect(isInsideResearchCoverage({ latitude: 31.71, longitude: 91.586 })).toBe(true);

    // Outside the station-coordinate envelope (e.g. Mumbai)
    expect(isInsideResearchCoverage({ latitude: 19.076, longitude: 72.8777 })).toBe(false);
    expect(isInsideResearchCoverage({ latitude: 31.7101, longitude: 77.2 })).toBe(false);

    expect(
      areCoordinatesEqual(
        { latitude: 28.6, longitude: 77.2 },
        { latitude: 28.6, longitude: 77.2 }
      )
    ).toBe(true);
  });

  it('pre-checks straight-line route distance without asserting road-route distance', () => {
    const delhi = { latitude: 28.6139, longitude: 77.209 };
    const chandigarh = { latitude: 30.7334, longitude: 76.7797 };
    const amritsar = { latitude: 31.634, longitude: 74.8723 };
    const varanasi = { latitude: 25.3176, longitude: 82.9739 };

    expect(geodesicDistanceKm(delhi, chandigarh)).toBeLessThan(600);
    expect(isWithinPrototypeGeodesicLimit(delhi, chandigarh)).toBe(true);
    expect(geodesicDistanceKm(amritsar, varanasi)).toBeGreaterThan(600);
    expect(isWithinPrototypeGeodesicLimit(amritsar, varanasi)).toBe(false);
  });

  it('converts GeoJSON [lon, lat] to Leaflet [lat, lon] preserving precision', () => {
    expect(geoJsonToLeafletTuple([77.20877341, 28.61392719])).toEqual([28.61392719, 77.20877341]);
    expect(
      geoJsonLineToLeaflet([
        [77.208773, 28.613927],
        [76.779714, 30.733442],
      ])
    ).toEqual([
      [28.613927, 77.208773],
      [30.733442, 76.779714],
    ]);
  });
});

describe('formatting utilities', () => {
  it('distinguishes real zero values from missing/invalid values', () => {
    expect(formatVisibilityMeters(0)).toBe('0 m');
    expect(formatVisibilityMeters(1297.03)).toBe('1,297 m');
    expect(formatVisibilityMeters(null)).toBe('—');
    expect(formatVisibilityMeters(undefined)).toBe('—');
    expect(formatVisibilityMeters(Number.NaN)).toBe('—');

    expect(formatVisibilityKm(0)).toBe('0.00 km');
    expect(formatVisibilityKm(3200)).toBe('3.20 km');
    expect(formatVisibilityKm(undefined)).toBe('—');

    expect(formatDistanceKm(0)).toBe('0.00 km');
    expect(formatDistanceKm(268.42)).toBe('268.42 km');
    expect(formatDistanceKm(null)).toBe('—');

    expect(formatDurationMinutes(0)).toBe('0 min');
    expect(formatDurationMinutes(201.62)).toBe('3 hr 22 min');
    expect(formatDurationMinutes(120)).toBe('2 hr');
    expect(formatDurationMinutes(undefined)).toBe('—');

    expect(formatPercent(0)).toBe('0.0%');
    expect(formatPercent(null)).toBe('—');

    expect(formatMetric(0, 4)).toBe('0.0000');
    expect(formatMetric(0.6377982, 4)).toBe('0.6378');
    expect(formatMetric(Number.POSITIVE_INFINITY, 4)).toBe('—');

    expect(formatExperimentalScore(0.0158)).toBe('0.0158');
    expect(formatExperimentalScore(null)).toBe('—');

    expect(formatCoordinate(28.6138954, 5)).toBe('28.61390');
    expect(formatCoordinate(undefined)).toBe('—');
  });
});
