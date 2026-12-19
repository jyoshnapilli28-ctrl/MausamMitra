import type { SampleFailure, SkippedRoute } from '@/api/types';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { formatNumber, formatPercent } from '@/lib/format';

interface CoverageSummaryProps {
  totalSamples: number;
  successfulSamples: number;
  failedSamples: number;
  coveragePct: number;
  failures: SampleFailure[];
  skippedRoutes?: SkippedRoute[];
}

export function CoverageSummary({
  totalSamples,
  successfulSamples,
  failedSamples,
  coveragePct,
  failures,
  skippedRoutes,
}: CoverageSummaryProps) {
  const isPartial = failedSamples > 0;

  return (
    <div className="space-y-3">
      {isPartial ? (
        <AlertBanner
          variant="partial"
          title={`Partial sample coverage: ${formatNumber(successfulSamples)} of ${formatNumber(totalSamples)} samples returned (${formatPercent(coveragePct, 2)})`}
        >
          <p>
            Missing or failed samples are <strong>not</strong> favorable conditions and are not
            plotted with fabricated coordinates on the map. Coverage reflects returned sample
            coverage only, not predictive accuracy or continuous geographic coverage.
          </p>
        </AlertBanner>
      ) : null}

      {failures.length > 0 ? (
        <div className="rounded-lg border border-frost-warn/40 bg-frost-warn/10 p-3.5 text-xs">
          <p className="font-semibold text-amber-200">
            Failed Samples (coordinates not returned by backend)
          </p>
          <ul className="mt-2 space-y-1 text-frost-text">
            {failures.map((failure) => (
              <li key={failure.sample_id} className="frost-num font-mono text-[11px]">
                Sample #{failure.sample_id}: <span className="font-sans text-frost-muted">{failure.error}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {skippedRoutes && skippedRoutes.length > 0 ? (
        <div className="rounded-lg border border-frost-border-strong bg-frost-elevated/60 p-3.5 text-xs">
          <p className="font-semibold text-frost-text">Skipped Route Candidates</p>
          <ul className="mt-1.5 space-y-1 text-frost-muted">
            {skippedRoutes.map((skipped) => (
              <li key={skipped.route_id}>
                <span className="font-mono text-frost-accent-alt">{skipped.route_id}</span>:{' '}
                {skipped.reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
