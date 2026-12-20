import { RESEARCH_COVERAGE } from '@/config/env';

const IST_OFFSET_SUFFIX = '+05:30';
const LOCAL_DATETIME_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;
const TIMEZONE_OFFSET_RE = /(?:Z|[+-]\d{2}:\d{2})$/i;

const istDisplayFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: RESEARCH_COVERAGE.timezone,
  year: 'numeric',
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const istPartsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: RESEARCH_COVERAGE.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function isTimezoneAwareIso(value: string): boolean {
  const trimmed = value.trim();
  if (!TIMEZONE_OFFSET_RE.test(trimmed)) return false;
  return Number.isFinite(Date.parse(trimmed));
}

export function parseAwareIso(value: string): Date | null {
  if (!isTimezoneAwareIso(value)) return null;
  const parsed = new Date(value.trim());
  return Number.isFinite(parsed.getTime()) ? parsed : null;
}

/**
 * Converts a naive local input string (interpreted explicitly as IST / Asia/Kolkata)
 * into a timezone-aware ISO-8601 string with +05:30 offset, independent of browser timezone.
 */
export function istInputToAwareIso(istLocalInput: string): string | null {
  const trimmed = istLocalInput.trim();
  const match = LOCAL_DATETIME_RE.exec(trimmed);
  if (!match) return null;

  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] !== undefined ? Number(match[6]) : 0;

  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59
  ) {
    return null;
  }

  const secondsStr = String(second).padStart(2, '0');
  const candidate = `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${secondsStr}${IST_OFFSET_SUFFIX}`;
  const ms = Date.parse(candidate);
  if (!Number.isFinite(ms)) return null;

  // Reject rollover dates such as Feb 30 -> Mar 2 by round-tripping through Asia/Kolkata parts
  const roundTrip = toIstDateTimeLocalInput(new Date(ms));
  const expected = `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}`;
  if (roundTrip !== expected) return null;

  return candidate;
}

/**
 * Converts any aware ISO string (or Date) into a UTC ISO-8601 string ('Z').
 */
export function awareIsoToUtcIso(value: string | Date): string | null {
  const date = typeof value === 'string' ? parseAwareIso(value) : value;
  if (!date || !Number.isFinite(date.getTime())) return null;
  return date.toISOString();
}

/**
 * Formats a Date or aware ISO string into an IST 'YYYY-MM-DDTHH:mm' string
 * suitable for <input type="datetime-local">, independent of browser timezone.
 */
export function toIstDateTimeLocalInput(value: string | Date): string | null {
  const date = typeof value === 'string' ? parseAwareIso(value) : value;
  if (!date || !Number.isFinite(date.getTime())) return null;

  const parts = istPartsFormatter.formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  const year = pick('year');
  const month = pick('month');
  const day = pick('day');
  const hour = pick('hour');
  const minute = pick('minute');

  if (!year || !month || !day || !hour || !minute) return null;
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

/**
 * Formats an aware ISO timestamp in Asia/Kolkata with explicit IST label.
 * Returns null/fallback for missing or invalid inputs.
 */
export function formatIstTimestamp(
  value: string | null | undefined,
  options?: { includeOffset?: boolean; fallback?: string }
): string {
  const fallback = options?.fallback ?? '—';
  if (!value) return fallback;
  const date = parseAwareIso(value);
  if (!date) return fallback;

  const formatted = istDisplayFormatter.format(date);
  return options?.includeOffset === false ? `${formatted} IST` : `${formatted} IST (UTC+05:30)`;
}

export function formatUtcTimestamp(value: string | null | undefined, fallback = '—'): string {
  if (!value) return fallback;
  const date = parseAwareIso(value);
  if (!date) return fallback;
  return date.toISOString().replace('.000Z', 'Z');
}

export type TimeWindowValidationResult =
  | { valid: true; timestampMs: number }
  | { valid: false; reason: string };

const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;

/**
 * Validates reference_time against backend /api/v1/analysis window:
 * [now - 5 minutes, now + 24 hours].
 */
export function validateAnalysisReferenceTime(
  awareIso: string,
  nowMs: number = Date.now()
): TimeWindowValidationResult {
  const date = parseAwareIso(awareIso);
  if (!date) {
    return { valid: false, reason: 'A valid timezone-aware ISO timestamp is required.' };
  }
  const ts = date.getTime();
  const minMs = nowMs - 5 * MINUTE_MS;
  const maxMs = nowMs + 24 * HOUR_MS;

  if (ts < minMs || ts > maxMs) {
    return {
      valid: false,
      reason: 'Reference time must be between 5 minutes ago and 24 hours ahead (analysis window).',
    };
  }
  return { valid: true, timestampMs: ts };
}

/**
 * Validates reference_time against backend /api/v1/scenarios/compare window:
 * strictly [now, now + 24 hours] (no 5-minute grace buffer).
 */
export function validateScenarioReferenceTime(
  awareIso: string,
  nowMs: number = Date.now()
): TimeWindowValidationResult {
  const date = parseAwareIso(awareIso);
  if (!date) {
    return { valid: false, reason: 'A valid timezone-aware ISO timestamp is required.' };
  }
  const ts = date.getTime();
  const minMs = nowMs;
  const maxMs = nowMs + 24 * HOUR_MS;

  if (ts < minMs || ts > maxMs) {
    return {
      valid: false,
      reason:
        'Scenario reference time must be between now and 24 hours ahead (no past grace buffer).',
    };
  }
  return { valid: true, timestampMs: ts };
}

/**
 * Detects duplicate timestamps by comparing UTC epoch milliseconds so equivalent
 * representations (e.g. +05:30 vs Z) are properly caught as duplicates.
 */
export function hasDuplicateTimestamps(awareIsoList: string[]): boolean {
  const seen = new Set<number>();
  for (const value of awareIsoList) {
    const date = parseAwareIso(value);
    if (!date) continue;
    const ms = date.getTime();
    if (seen.has(ms)) return true;
    seen.add(ms);
  }
  return false;
}
