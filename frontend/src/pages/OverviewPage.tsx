import { UnifiedResearchSummary } from '@/components/research/UnifiedResearchSummary';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Clock,
  Database,
  FlaskConical,
  Map as MapIcon,
  RefreshCw,
  Server,
  ShieldAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { AlertBanner } from '@/components/ui/AlertBanner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { MetricCard } from '@/components/ui/MetricCard';
import { StatusBadge, type BadgeTone } from '@/components/ui/StatusBadge';
import { RESEARCH_COVERAGE_LABEL } from '@/config/env';
import { REPORT_SNAPSHOT } from '@/data/reportSnapshot.generated';
import { useBackendStatus } from '@/hooks/useBackendStatus';
import { formatMetric, formatNumber, formatVisibilityMeters } from '@/lib/format';

function livenessBadge(state: 'checking' | 'live' | 'unreachable' | 'error'): {
  label: string;
  tone: BadgeTone;
} {
  switch (state) {
    case 'live':
      return { label: 'Live (HTTP 200)', tone: 'healthy' };
    case 'checking':
      return { label: 'Checking…', tone: 'info' };
    case 'unreachable':
      return { label: 'Unreachable', tone: 'warning' };
    case 'error':
      return { label: 'Error', tone: 'danger' };
  }
}

function modelReadinessBadge(state: 'checking' | 'ready' | 'unavailable' | 'error'): {
  label: string;
  tone: BadgeTone;
} {
  switch (state) {
    case 'ready':
      return { label: 'Metadata Ready', tone: 'healthy' };
    case 'checking':
      return { label: 'Checking…', tone: 'info' };
    case 'unavailable':
      return { label: 'Unavailable', tone: 'warning' };
    case 'error':
      return { label: 'Error', tone: 'danger' };
  }
}

const CAPABILITY_LINKS = [
  {
    to: '/workspace',
    title: 'Spatial Intelligence Workspace',
    description:
      'OSRM route geometry, 20–100 km weather sampling, provider vs experimental ML visibility, and partial-coverage inspection.',
    status: 'Implemented',
    implemented: true,
    Icon: MapIcon,
  },
  {
    to: '/scenarios',
    title: 'Scenario Comparison',
    description:
      'Neutral side-by-side comparison across two or three distinct IST reference times on the primary route.',
    status: 'Implemented',
    implemented: true,
    Icon: Clock,
  },
  {
    to: '/ml-lab',
    title: 'ML Laboratory',
    description:
      'Overall vs winter evaluation metrics, threshold trade-offs, calibration curve, and experimental prediction playground.',
    status: 'Implemented',
    implemented: true,
    Icon: FlaskConical,
  },
  {
    to: '/data',
    title: 'Data Explorer',
    description:
      'NOAA Global Hourly provenance, station imbalances, chronological splits, 11 model features, and 6 verified EDA figures.',
    status: 'Implemented',
    implemented: true,
    Icon: Database,
  },
  {
    to: '/methodology',
    title: 'Methodology & Transparency',
    description:
      'System architecture, ML and spatial sampling methodology, limitations, and provider attributions.',
    status: 'Implemented',
    implemented: true,
    Icon: BookOpen,
  },
];

export function OverviewPage() {
  const status = useBackendStatus();
  const overall = REPORT_SNAPSHOT.final_test_metrics.overall;
  const evalPeriod = REPORT_SNAPSHOT.final_test_metrics.evaluation_period;

  const liveBadge = livenessBadge(status.liveness);
  const modelBadge = modelReadinessBadge(status.modelReadiness);
  const rootAvailable = status.root !== undefined;

  return (
    <AppShell
      title="Overview Dashboard"
      subtitle="Verified historical evaluation summary and live backend subsystem status"
    >
      <UnifiedResearchSummary />
      <h2 className="text-lg font-semibold text-frost-muted">Research prototype and system status</h2>

      {/* Project Introduction */}
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="experimental">Experimental Prototype</StatusBadge>
                <StatusBadge tone="info">
                  15-station research envelope: {RESEARCH_COVERAGE_LABEL}
                </StatusBadge>
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-frost-text sm:text-2xl">
                FrostRoute — AI-Powered Winter Mobility Intelligence
              </h2>
              <p className="text-sm leading-relaxed text-frost-muted">
                FrostRoute is an experimental weather analytics platform that combines historical
                NOAA Global Hourly machine learning estimates, live Open-Meteo forecasts, and OSRM
                spatial route sampling for exploratory winter visibility analysis across Northern
                India. Provider forecasts and experimental ML estimates are maintained strictly
                separately.
              </p>
            </div>
            <div className="shrink-0 rounded-lg border border-frost-border bg-frost-bg/60 px-4 py-3 text-xs text-frost-muted">
              <p className="font-semibold text-frost-text">Expanded research scope</p>
              <p className="mt-1">15 NOAA station cities</p>
              <p>Historical train: 2021–2023</p>
              <p>Independent test: Jan 1–Aug 24, 2025</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <details className="rounded-xl border border-frost-border p-4">
        <summary className="cursor-pointer font-semibold text-frost-accent">
          Historical five-city benchmark — dataset and model results
        </summary>
        <p className="mt-2 text-xs text-frost-muted">
          Retained as a separate historical reference. These figures are not the primary expanded
          experiment.
        </p>
        <div className="mt-4 space-y-6">

      {/* Historical five-city dataset and system statistics */}
      <section aria-labelledby="stats-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="stats-heading" className="text-sm font-semibold tracking-wide text-frost-text">
            Verified Dataset & System Inventory
          </h2>
          <p className="text-xs text-frost-subtle">
            Source: committed snapshots in reports/metrics/
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            label="Raw Historical Observations"
            value={formatNumber(REPORT_SNAPSHOT.dataset_raw_summary.total_raw_rows)}
            unit="rows"
            detail="NOAA Global Hourly (2021–2025)"
            provenance="historical"
          />
          <MetricCard
            label="Pilot Weather Stations"
            value={formatNumber(REPORT_SNAPSHOT.dataset_raw_summary.station_count)}
            unit="stations"
            detail="Delhi, Amritsar, Chandigarh, Lucknow, Varanasi"
            provenance="historical"
          />
          <MetricCard
            label="Backend REST Endpoints"
            value={formatNumber(REPORT_SNAPSHOT.backend_audit.endpoint_count)}
            unit="routes"
            detail="FastAPI v1.0.0"
            provenance="prototype"
          />
          <MetricCard
            label="Independent Test Observations"
            value={formatNumber(overall.samples)}
            unit="rows"
            detail={evalPeriod}
            provenance="historical"
          />
          <MetricCard
            label="Evaluated Regression Models"
            value={formatNumber(REPORT_SNAPSHOT.validation_metrics.models.length)}
            unit="models"
            detail={`${REPORT_SNAPSHOT.backend_audit.models.length} .joblib artifacts on disk`}
            provenance="historical"
          />
          <MetricCard
            label="Low-Visibility Classifier"
            value="1"
            unit="experimental"
            detail={`Threshold ${formatMetric(REPORT_SNAPSHOT.final_test_metrics.threshold, 2)} (uncalibrated score)`}
            provenance="experimental"
          />
        </div>
      </section>

      {/* Historical five-city independent 2025 model performance */}
      <section aria-labelledby="perf-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="perf-heading" className="text-sm font-semibold tracking-wide text-frost-text">
            Independent Historical Test Performance — Overall ({evalPeriod})
          </h2>
          <p className="text-xs text-frost-warn">
            Historical station data only — NOT live forecast accuracy
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Regression MAE"
            value={formatVisibilityMeters(overall.mae, 1)}
            detail={`2025 test · n = ${formatNumber(overall.samples)}`}
            provenance="historical"
          />
          <MetricCard
            label="Regression RMSE"
            value={formatVisibilityMeters(overall.rmse, 1)}
            detail="2025 historical test"
            provenance="historical"
          />
          <MetricCard
            label="Regression R²"
            value={formatMetric(overall.r2, 4)}
            detail="2025 historical test"
            provenance="historical"
          />
          <MetricCard
            label="Classifier ROC-AUC"
            value={formatMetric(overall.roc_auc, 4)}
            detail="Ranking metric (not accuracy)"
            provenance="historical"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Classifier Recall (<1000 m)"
            value={formatMetric(overall.recall, 4)}
            detail={`Threshold ${formatMetric(REPORT_SNAPSHOT.final_test_metrics.threshold, 2)} · 2025 test`}
            provenance="historical"
          />
          <MetricCard
            label="Classifier Precision"
            value={formatMetric(overall.precision, 4)}
            detail="2025 historical test"
            provenance="historical"
          />
          <MetricCard
            label="Classifier F1 Score"
            value={formatMetric(overall.f1, 4)}
            detail="2025 historical test"
            provenance="historical"
          />
          <Card className="p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-frost-muted">
              Error Counts (2025 Test)
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-md border border-frost-warn/35 bg-frost-warn/10 p-2.5">
                <p className="text-[11px] text-amber-200">False Negatives</p>
                <p className="frost-num mt-0.5 font-mono text-lg font-semibold text-frost-text">
                  {formatNumber(overall.false_negatives)}
                </p>
              </div>
              <div className="rounded-md border border-frost-border bg-frost-bg/60 p-2.5">
                <p className="text-[11px] text-frost-muted">False Positives</p>
                <p className="frost-num mt-0.5 font-mono text-lg font-semibold text-frost-text">
                  {formatNumber(overall.false_positives)}
                </p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-frost-subtle">
              TP: {formatNumber(overall.true_positives)} · TN:{' '}
              {formatNumber(overall.true_negatives)} · Positives:{' '}
              {formatNumber(overall.positive_cases)}
            </p>
          </Card>
        </div>
      </section>
        </div>
      </details>

      {/* Live System Status */}
      <section aria-labelledby="status-heading">
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>
                <span id="status-heading" className="inline-flex items-center gap-2">
                  <Server className="h-4 w-4 text-frost-accent" aria-hidden="true" />
                  Live Backend Subsystem Status
                </span>
              </CardTitle>
              <CardDescription>
                Liveness, API metadata, model metadata, and external providers are tracked
                independently. A healthy /health response does not verify upstream providers or
                live inference.
              </CardDescription>
            </div>
            <button
              type="button"
              onClick={() => void status.refetchAll()}
              disabled={status.isFetching}
              className="inline-flex items-center gap-1.5 rounded-lg border border-frost-border-strong bg-frost-elevated px-3 py-1.5 text-xs font-medium text-frost-text transition-colors hover:border-frost-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${status.isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>
          </CardHeader>
          <CardContent className="space-y-4">
            {status.liveness === 'checking' && status.modelReadiness === 'checking' ? (
              <LoadingSpinner label="Checking local FastAPI endpoints…" />
            ) : null}

            {status.healthError ? (
              <AlertBanner
                variant={status.healthError.kind === 'network' ? 'warning' : 'error'}
                title="Backend liveness check failed"
                requestId={status.healthError.requestId}
              >
                <p>{status.healthError.message}</p>
              </AlertBanner>
            ) : null}

            {status.modelError ? (
              <AlertBanner
                variant="warning"
                title="Model metadata check failed"
                requestId={status.modelError.requestId}
              >
                <p>{status.modelError.message}</p>
              </AlertBanner>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-frost-border bg-frost-bg/50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-frost-muted">Backend Liveness</span>
                  <Activity className="h-3.5 w-3.5 text-frost-accent" aria-hidden="true" />
                </div>
                <div className="mt-2">
                  <StatusBadge tone={liveBadge.tone}>{liveBadge.label}</StatusBadge>
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-frost-subtle">GET /health</p>
              </div>

              <div className="rounded-lg border border-frost-border bg-frost-bg/50 p-3.5">
                <span className="text-xs font-medium text-frost-muted">API Metadata</span>
                <div className="mt-2">
                  <StatusBadge
                    tone={
                      rootAvailable
                        ? 'healthy'
                        : status.rootError
                          ? 'warning'
                          : 'info'
                    }
                  >
                    {rootAvailable
                      ? `v${status.root?.version ?? ''}`
                      : status.rootError
                        ? 'Unavailable'
                        : 'Checking…'}
                  </StatusBadge>
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-frost-subtle">GET /</p>
              </div>

              <div className="rounded-lg border border-frost-border bg-frost-bg/50 p-3.5">
                <span className="text-xs font-medium text-frost-muted">Model Metadata</span>
                <div className="mt-2">
                  <StatusBadge tone={modelBadge.tone}>{modelBadge.label}</StatusBadge>
                </div>
                <p className="mt-1.5 text-[11px] text-frost-subtle">
                  {status.modelInfo
                    ? `${status.modelInfo.regression_model} (${status.modelInfo.feature_count} features)`
                    : 'GET /api/v1/model/info'}
                </p>
              </div>

              <div className="rounded-lg border border-frost-border bg-frost-bg/50 p-3.5">
                <span className="text-xs font-medium text-frost-muted">Live Inference Check</span>
                <div className="mt-2">
                  <StatusBadge tone="neutral">Not Executed</StatusBadge>
                </div>
                <p className="mt-1.5 text-[11px] text-frost-subtle">
                  Metadata load does not verify live prediction latency or inputs.
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-frost-border bg-frost-bg/40 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-frost-text">External Providers</span>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge tone="neutral">Nominatim: Not checked</StatusBadge>
                  <StatusBadge tone="neutral">OSRM: Not checked</StatusBadge>
                  <StatusBadge tone="neutral">Open-Meteo: Not checked</StatusBadge>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-frost-subtle">
                Concurrency model: process-local single-request lock (not distributed) on expensive
                analysis endpoints.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Platform Capabilities Navigation */}
      <section aria-labelledby="caps-heading" className="space-y-3">
        <h2 id="caps-heading" className="text-sm font-semibold tracking-wide text-frost-text">
          Platform Modules
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITY_LINKS.map(({ to, title, description, status: modStatus, implemented, Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col justify-between rounded-xl border border-frost-border bg-frost-surface p-5 shadow-card transition-colors duration-150 hover:border-frost-accent/60 hover:bg-frost-elevated/60"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-frost-border bg-frost-bg/60 text-frost-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <StatusBadge tone={implemented ? 'healthy' : 'warning'}>{modStatus}</StatusBadge>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-frost-text group-hover:text-frost-accent-alt">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-frost-muted">{description}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-frost-accent">
                Open module
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Persistent Scientific Boundaries */}
      <section aria-labelledby="limits-heading">
        <Card className="border-frost-warn/35">
          <CardHeader>
            <CardTitle>
              <span id="limits-heading" className="inline-flex items-center gap-2 text-amber-200">
                <ShieldAlert className="h-4 w-4 text-frost-warn" aria-hidden="true" />
                Scientific Boundaries & Non-Claims
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid grid-cols-1 gap-2 text-xs leading-relaxed text-frost-muted sm:grid-cols-2">
              <li>• Not validated on live weather forecast inputs (trained on historical NOAA station observations).</li>
              <li>• Not validated at road level; airport/synoptic weather stations may differ from highways.</li>
              <li>• No live traffic validation or road-closure awareness.</li>
              <li>• Experimental classifier scores are not calibrated probabilities.</li>
              <li>• Does not provide travel safety assessments, accident predictions, or departure rankings.</li>
              <li>• Zero experimental flags do not indicate safe travel conditions.</li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}
