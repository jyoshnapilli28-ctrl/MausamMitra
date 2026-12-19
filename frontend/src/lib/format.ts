const MISSING_FALLBACK = '—';

function isUsableNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function formatNumber(
  value: number | null | undefined,
  decimals = 0,
  fallback = MISSING_FALLBACK
): string {
  if (!isUsableNumber(value)) return fallback;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatVisibilityMeters(
  value: number | null | undefined,
  decimals = 0,
  fallback = MISSING_FALLBACK
): string {
  if (!isUsableNumber(value)) return fallback;
  return `${formatNumber(value, decimals)} m`;
}

export function formatVisibilityKm(
  meters: number | null | undefined,
  decimals = 2,
  fallback = MISSING_FALLBACK
): string {
  if (!isUsableNumber(meters)) return fallback;
  return `${formatNumber(meters / 1000, decimals)} km`;
}

export function formatDistanceKm(
  km: number | null | undefined,
  decimals = 2,
  fallback = MISSING_FALLBACK
): string {
  if (!isUsableNumber(km)) return fallback;
  return `${formatNumber(km, decimals)} km`;
}

export function formatDurationMinutes(
  minutes: number | null | undefined,
  fallback = MISSING_FALLBACK
): string {
  if (!isUsableNumber(minutes) || minutes < 0) return fallback;
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} hr`;
  return `${hours} hr ${mins} min`;
}

export function formatPercent(
  value: number | null | undefined,
  decimals = 1,
  fallback = MISSING_FALLBACK
): string {
  if (!isUsableNumber(value)) return fallback;
  return `${formatNumber(value, decimals)}%`;
}

/**
 * Formats evaluation metrics (MAE, RMSE, R², ROC-AUC, Precision, Recall, F1, Brier).
 * Strictly distinguishes 0 from missing values (null/undefined/NaN/Infinity).
 */
export function formatMetric(
  value: number | null | undefined,
  decimals = 4,
  fallback = MISSING_FALLBACK
): string {
  if (!isUsableNumber(value)) return fallback;
  return value.toFixed(decimals);
}

/**
 * Formats experimental classifier score (0..1) explicitly without labeling it
 * as a calibrated probability or percentage chance.
 */
export function formatExperimentalScore(
  value: number | null | undefined,
  decimals = 4,
  fallback = MISSING_FALLBACK
): string {
  if (!isUsableNumber(value)) return fallback;
  return value.toFixed(decimals);
}

export function formatCoordinate(
  value: number | null | undefined,
  decimals = 5,
  fallback = MISSING_FALLBACK
): string {
  if (!isUsableNumber(value)) return fallback;
  return value.toFixed(decimals);
}
