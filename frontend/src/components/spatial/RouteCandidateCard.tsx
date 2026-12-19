import type { AnalyzedRoute } from '@/api/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  formatDistanceKm,
  formatDurationMinutes,
  formatNumber,
  formatPercent,
  formatVisibilityMeters,
} from '@/lib/format';

interface RouteCandidateCardProps {
  route: AnalyzedRoute;
  selected: boolean;
  onSelect: () => void;
}

export function RouteCandidateCard({ route, selected, onSelect }: RouteCandidateCardProps) {
  const { summary } = route.analysis;
  const isPartial = summary.failed_samples > 0;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`w-full rounded-xl border p-4 text-left transition-colors ${
        selected
          ? 'border-frost-accent bg-frost-elevated/80 shadow-card'
          : 'border-frost-border bg-frost-surface hover:border-frost-border-strong hover:bg-frost-elevated/40'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-semibold text-frost-text">{route.route_id}</span>
          {selected ? <StatusBadge tone="info">Selected</StatusBadge> : null}
        </div>
        <StatusBadge tone={isPartial ? 'warning' : 'neutral'}>
          {formatNumber(summary.successful_samples)}/{formatNumber(summary.total_samples)} samples (
          {formatPercent(summary.coverage_pct, 1)})
        </StatusBadge>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <div>
          <p className="text-frost-subtle">Distance</p>
          <p className="frost-num mt-0.5 font-mono font-semibold text-frost-text">
            {formatDistanceKm(route.distance_km)}
          </p>
        </div>
        <div>
          <p className="text-frost-subtle">Est. Duration*</p>
          <p className="frost-num mt-0.5 font-mono font-semibold text-frost-text">
            {formatDurationMinutes(route.duration_minutes)}
          </p>
        </div>
        <div>
          <p className="text-frost-subtle">Provider Mean Vis</p>
          <p className="frost-num mt-0.5 font-mono font-semibold text-frost-accent">
            {formatVisibilityMeters(summary.mean_provider_visibility_m, 1)}
          </p>
        </div>
        <div>
          <p className="text-frost-subtle">ML Mean Vis (Exp.)</p>
          <p className="frost-num mt-0.5 font-mono font-semibold text-frost-ml">
            {formatVisibilityMeters(summary.mean_ml_visibility_m, 1)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-frost-border/60 pt-2.5 text-[11px] text-frost-muted">
        <span className="frost-num">
          Disagreement:{' '}
          <strong className="font-mono text-frost-warn">
            {formatVisibilityMeters(summary.mean_disagreement_m, 1)}
          </strong>
        </span>
        <span className="frost-num">
          Exp. flags:{' '}
          <strong className="font-mono text-frost-text">
            {summary.experimental_flag_count !== undefined
              ? formatNumber(summary.experimental_flag_count)
              : '—'}
          </strong>
        </span>
        <span className="frost-num">
          Interval: {route.sampling_interval_km} km · Geometry pts:{' '}
          {formatNumber(route.original_geometry_points)}
        </span>
      </div>
    </button>
  );
}
