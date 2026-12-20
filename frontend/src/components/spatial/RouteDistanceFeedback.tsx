import type { Coordinates } from '@/api/types';
import { PROTOTYPE_LIMITS } from '@/config/env';
import { formatDistanceKm } from '@/lib/format';
import { geodesicDistanceKm } from '@/lib/geo';

interface RouteDistanceFeedbackProps {
  origin: Coordinates | null;
  destination: Coordinates | null;
}

export function RouteDistanceFeedback({
  origin,
  destination,
}: RouteDistanceFeedbackProps) {
  if (!origin || !destination) return null;

  const distanceKm = geodesicDistanceKm(origin, destination);
  const withinLimit = distanceKm <= PROTOTYPE_LIMITS.maxDistanceKm;

  return (
    <p
      role="status"
      className={`rounded-md border px-3 py-2 text-xs ${
        withinLimit
          ? 'border-frost-border bg-frost-bg/45 text-frost-muted'
          : 'border-frost-warn/40 bg-frost-warn/10 text-amber-100'
      }`}
    >
      Straight-line distance: {formatDistanceKm(distanceKm)}.{' '}
      {withinLimit
        ? `Within the ${PROTOTYPE_LIMITS.maxDistanceKm} km pre-check; the actual OSRM road route is validated separately and may exceed the limit.`
        : `Exceeds the ${PROTOTYPE_LIMITS.maxDistanceKm} km straight-line pre-check, so this request cannot be submitted.`}
    </p>
  );
}
