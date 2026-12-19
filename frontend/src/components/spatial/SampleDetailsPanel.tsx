import type { ExposureSample } from '@/api/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  formatCoordinate,
  formatDistanceKm,
  formatDurationMinutes,
  formatExperimentalScore,
  formatNumber,
  formatPercent,
  formatVisibilityMeters,
} from '@/lib/format';
import { formatIstTimestamp, formatUtcTimestamp } from '@/lib/time';

interface SampleDetailsPanelProps {
  sample: ExposureSample | null;
}

export function SampleDetailsPanel({ sample }: SampleDetailsPanelProps) {
  if (!sample) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Selected Sample Details</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-frost-muted">
            Select a sample marker on the map or a row in the sample table to inspect its aligned
            provider forecast and experimental ML values.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle>Sample #{sample.sample_id} Details</CardTitle>
        <StatusBadge tone={sample.experimental_flag ? 'warning' : 'neutral'}>
          {sample.experimental_flag ? 'Experimental Flag' : 'No Experimental Flag'}
        </StatusBadge>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <p className="text-frost-subtle">Provider Visibility</p>
            <p className="frost-num mt-0.5 font-mono text-sm font-semibold text-frost-accent">
              {formatVisibilityMeters(sample.provider_visibility_m, 1)}
            </p>
          </div>
          <div>
            <p className="text-frost-subtle">ML Visibility (Exp.)</p>
            <p className="frost-num mt-0.5 font-mono text-sm font-semibold text-frost-ml">
              {formatVisibilityMeters(sample.ml_visibility_m, 1)}
            </p>
          </div>
          <div>
            <p className="text-frost-subtle">Abs. Disagreement</p>
            <p className="frost-num mt-0.5 font-mono text-sm font-semibold text-frost-warn">
              {formatVisibilityMeters(sample.absolute_disagreement_m, 1)}
            </p>
          </div>
          <div>
            <p className="text-frost-subtle">Exp. Score (uncalibrated)</p>
            <p className="frost-num mt-0.5 font-mono text-sm font-semibold text-frost-text">
              {formatExperimentalScore(sample.low_visibility_score, 4)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 border-t border-frost-border/60 pt-3 sm:grid-cols-2">
          <p className="text-frost-muted">
            <strong className="text-frost-text">Coordinates:</strong>{' '}
            <span className="frost-num font-mono">
              {formatCoordinate(sample.latitude, 6)}, {formatCoordinate(sample.longitude, 6)}
            </span>
          </p>
          <p className="text-frost-muted">
            <strong className="text-frost-text">Distance / Elapsed:</strong>{' '}
            <span className="frost-num font-mono">
              {formatDistanceKm(sample.distance_from_origin_km)} ·{' '}
              {formatDurationMinutes(sample.simulated_elapsed_minutes)}
            </span>
          </p>
          <p className="text-frost-muted">
            <strong className="text-frost-text">Temperature / RH:</strong>{' '}
            <span className="frost-num font-mono">
              {formatNumber(sample.temperature_c, 1)} °C · {formatPercent(sample.relative_humidity_pct, 2)}
            </span>
          </p>
          <p className="text-frost-muted">
            <strong className="text-frost-text">Simulated Timestamp:</strong>{' '}
            <span className="frost-num font-mono">{formatIstTimestamp(sample.simulated_timestamp, { includeOffset: false })}</span>
            <span className="ml-1 text-[11px] text-frost-subtle">
              ({formatUtcTimestamp(sample.simulated_timestamp)})
            </span>
          </p>
          <p className="text-frost-muted sm:col-span-2">
            <strong className="text-frost-text">Aligned Forecast Timestamp:</strong>{' '}
            <span className="frost-num font-mono">{formatIstTimestamp(sample.forecast_timestamp, { includeOffset: false })}</span>
            <span className="ml-1 text-[11px] text-frost-subtle">
              ({formatUtcTimestamp(sample.forecast_timestamp)})
            </span>
          </p>
        </div>
        <p className="text-[11px] text-frost-subtle">
          Experimental classifier scores are not calibrated probabilities. No flag does not indicate
          safe travel conditions.
        </p>
      </CardContent>
    </Card>
  );
}
