import { useMemo, useState } from 'react';
import { ArrowLeftRight, Map as MapIcon, Play, ShieldAlert, Square } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DisagreementChart } from '@/components/charts/DisagreementChart';
import { VisibilityProfileChart } from '@/components/charts/VisibilityProfileChart';
import { RouteMap } from '@/components/map/RouteMap';
import { RouteDistanceFeedback } from '@/components/spatial/RouteDistanceFeedback';
import { AnalysisErrorState } from '@/components/spatial/AnalysisErrorState';
import { CoverageSummary } from '@/components/spatial/CoverageSummary';
import {
  LocationSelector,
  type SelectedLocation,
} from '@/components/spatial/LocationSelector';
import { ReferenceTimeInput } from '@/components/spatial/ReferenceTimeInput';
import { RouteCandidateCard } from '@/components/spatial/RouteCandidateCard';
import { SampleDetailsPanel } from '@/components/spatial/SampleDetailsPanel';
import { SampleTable } from '@/components/spatial/SampleTable';
import { SamplingIntervalControl } from '@/components/spatial/SamplingIntervalControl';
import { AlertBanner } from '@/components/ui/AlertBanner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PROTOTYPE_LIMITS, RESEARCH_COVERAGE_LABEL } from '@/config/env';
import { useAnalysis } from '@/hooks/useAnalysis';
import { formatNumber, formatPercent } from '@/lib/format';
import {
  areCoordinatesEqual,
  geodesicDistanceKm,
  isInsideResearchCoverage,
  isWithinPrototypeGeodesicLimit,
} from '@/lib/geo';
import {
  formatIstTimestamp,
  istInputToAwareIso,
  toIstDateTimeLocalInput,
  validateAnalysisReferenceTime,
} from '@/lib/time';

function defaultReferenceIst(): string {
  const future = new Date(Date.now() + 60 * 60 * 1000);
  return toIstDateTimeLocalInput(future) ?? '2026-12-19T12:30';
}

export function SpatialWorkspacePage() {
  const [origin, setOrigin] = useState<SelectedLocation | null>(null);
  const [destination, setDestination] = useState<SelectedLocation | null>(null);
  const [referenceIst, setReferenceIst] = useState<string>(defaultReferenceIst);
  const [intervalKm, setIntervalKm] = useState<number>(PROTOTYPE_LIMITS.defaultIntervalKm);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [selectedSampleId, setSelectedSampleId] = useState<number | null>(null);

  const analysis = useAnalysis();

  const data = analysis.data;
  const activeRoute = useMemo(() => {
    if (!data || data.routes.length === 0) return null;
    return data.routes.find((r) => r.route_id === selectedRouteId) ?? data.routes[0] ?? null;
  }, [data, selectedRouteId]);

  const activeSample = useMemo(() => {
    if (!activeRoute || selectedSampleId === null) return null;
    return activeRoute.analysis.samples.find((s) => s.sample_id === selectedSampleId) ?? null;
  }, [activeRoute, selectedSampleId]);

  const handleSwap = () => {
    const prevOrigin = origin;
    setOrigin(destination);
    setDestination(prevOrigin);
  };

  const handleRunAnalysis = async () => {
    if (analysis.isAnalyzing || analysis.isBlockedByOtherRequest) return;

    const errors: string[] = [];
    if (!origin) errors.push('Select an origin location from search results or research stations.');
    if (!destination) {
      errors.push('Select a destination location from search results or research stations.');
    }
    if (origin && destination && areCoordinatesEqual(origin.coordinates, destination.coordinates)) {
      errors.push('Origin and destination coordinates must differ.');
    }
    if (origin && !isInsideResearchCoverage(origin.coordinates)) {
      errors.push(`Origin is outside the 15-station research envelope (${RESEARCH_COVERAGE_LABEL}).`);
    }
    if (destination && !isInsideResearchCoverage(destination.coordinates)) {
      errors.push(`Destination is outside the 15-station research envelope (${RESEARCH_COVERAGE_LABEL}).`);
    }
    if (
      origin &&
      destination &&
      !isWithinPrototypeGeodesicLimit(origin.coordinates, destination.coordinates)
    ) {
      errors.push(
        `Straight-line distance is ${geodesicDistanceKm(origin.coordinates, destination.coordinates).toFixed(1)} km, above the ${PROTOTYPE_LIMITS.maxDistanceKm} km pre-check limit. Choose a closer location pair.`
      );
    }

    const awareRef = istInputToAwareIso(referenceIst);
    if (!awareRef) {
      errors.push('Enter a valid reference date and time in IST.');
    } else {
      const windowCheck = validateAnalysisReferenceTime(awareRef);
      if (!windowCheck.valid) {
        errors.push(windowCheck.reason);
      }
    }

    if (
      !Number.isFinite(intervalKm) ||
      intervalKm < PROTOTYPE_LIMITS.minIntervalKm ||
      intervalKm > PROTOTYPE_LIMITS.maxIntervalKm
    ) {
      errors.push(
        `Sampling interval must be between ${PROTOTYPE_LIMITS.minIntervalKm} and ${PROTOTYPE_LIMITS.maxIntervalKm} km.`
      );
    }

    setFormErrors(errors);
    if (errors.length > 0 || !origin || !destination || !awareRef) return;

    setSelectedRouteId(null);
    setSelectedSampleId(null);

    const response = await analysis.analyze({
      origin: origin.coordinates,
      destination: destination.coordinates,
      reference_time: awareRef,
      interval_km: intervalKm,
    });

    if (response && response.routes[0]) {
      setSelectedRouteId(response.routes[0].route_id);
      setSelectedSampleId(response.routes[0].analysis.samples[0]?.sample_id ?? null);
    }
  };

  return (
    <AppShell
      title="Spatial Intelligence Workspace"
      subtitle="Explicit location search, OSRM route geometry, weather sampling, and model disagreement"
    >
      {/* Configuration */}
      <Card>
        <CardHeader className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>Analysis Configuration</CardTitle>
            <CardDescription>
              Reference time is used for simulated weather alignment along the route — it is not a
              recommended departure time. The 15-station model envelope is not uniform spatial
              validation; route samples outside it can fail. Alternative routes may not always be
              returned by OSRM.
            </CardDescription>
          </div>
          <StatusBadge tone="neutral">
            {RESEARCH_COVERAGE_LABEL} · Research envelope · Max 2 routes · ≤ 600 km · 40 samples
          </StatusBadge>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <LocationSelector
              idPrefix="workspace-origin"
              title="Origin"
              value={origin}
              onChange={setOrigin}
              compatibleWith={destination}
            />
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap origin and destination"
                className="rounded-lg border border-frost-border bg-frost-elevated p-2 text-frost-muted transition-colors hover:border-frost-accent hover:text-frost-text"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <LocationSelector
              idPrefix="workspace-destination"
              title="Destination"
              value={destination}
              onChange={setDestination}
              compatibleWith={origin}
            />
          </div>
          <RouteDistanceFeedback
            origin={origin?.coordinates ?? null}
            destination={destination?.coordinates ?? null}
          />

          <div className="grid grid-cols-1 gap-4 rounded-lg border border-frost-border bg-frost-bg/45 p-4 md:grid-cols-2">
            <ReferenceTimeInput
              id="workspace-ref-time"
              label="Reference Date & Time"
              value={referenceIst}
              onChange={setReferenceIst}
              helperText="Backend window: 5 minutes ago to 24 hours ahead."
            />
            <SamplingIntervalControl
              id="workspace-interval"
              value={intervalKm}
              onChange={setIntervalKm}
            />
          </div>

          {analysis.isBlockedByOtherRequest ? (
            <AlertBanner variant="busy" title="Another expensive analysis request is currently running">
              <p>
                An active <span className="font-mono">{analysis.activeExpensiveRequest}</span>{' '}
                request holds the shared frontend slot. Wait for it to finish before starting a
                new analysis (backend enforces a process-local single-request lock).
              </p>
            </AlertBanner>
          ) : null}

          {formErrors.length > 0 ? (
            <AlertBanner variant="error" title="Fix configuration issues before running analysis">
              <ul className="list-inside list-disc space-y-0.5">
                {formErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </AlertBanner>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleRunAnalysis()}
              disabled={analysis.isAnalyzing || analysis.isBlockedByOtherRequest}
              className="inline-flex items-center gap-2 rounded-lg bg-frost-accent px-4 py-2 text-xs font-semibold text-frost-bg transition-colors hover:bg-frost-accent-alt disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              {analysis.isAnalyzing ? 'Running Spatial Analysis…' : 'Run Spatial Analysis'}
            </button>

            {analysis.isAnalyzing ? (
              <>
                <button
                  type="button"
                  onClick={analysis.cancel}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-frost-border-strong bg-frost-elevated px-3 py-2 text-xs font-medium text-frost-text hover:border-frost-warn"
                >
                  <Square className="h-3 w-3" aria-hidden="true" />
                  Cancel Request
                </button>
                <LoadingSpinner
                  size="sm"
                  label="Fetching OSRM routes, Open-Meteo forecasts & ML estimates (no progress % exposed by backend)…"
                />
              </>
            ) : null}
          </div>

          {analysis.isAnalyzing ? (
            <p className="text-[11px] text-frost-subtle">
              Cancelling stops waiting in the browser only; backend upstream processing may continue.
            </p>
          ) : null}

          {analysis.error ? (
            <AnalysisErrorState error={analysis.error} contextLabel="Spatial analysis" />
          ) : null}
        </CardContent>
      </Card>

      {/* Results */}
      {!data && !analysis.isAnalyzing ? (
        <EmptyState
          icon={<MapIcon className="h-5 w-5" />}
          title="No spatial analysis run yet"
          description="Select locations inside the research station-coordinate envelope and within the straight-line pre-check limit, choose an IST reference time and sampling interval, then run the analysis. OSRM road routes are checked separately against the 600 km cap; intermediate estimates remain experimental and may have partial coverage."
        />
      ) : null}

      {data && activeRoute ? (
        <div className="space-y-6">
          {/* Top metadata summary */}
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
              <div className="space-y-0.5">
                <p className="font-semibold text-frost-text">
                  Analysis {data.status === 'partial' ? 'Completed (Partial Coverage)' : 'Completed'} ·{' '}
                  <span className="font-mono text-frost-accent-alt">{data.analysis_version}</span>
                </p>
                <p className="text-frost-muted">
                  Ref: {formatIstTimestamp(data.reference_time)} · Available routes:{' '}
                  {formatNumber(data.available_routes)} · Analyzed: {formatNumber(data.analyzed_routes)}{' '}
                  · Total samples: {formatNumber(data.successful_samples)}/
                  {formatNumber(data.total_samples)} ({formatPercent(data.coverage_pct, 2)})
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge tone={data.status === 'partial' ? 'warning' : 'healthy'}>
                  {data.status}
                </StatusBadge>
                <StatusBadge tone="neutral">
                  traffic_validated: {String(data.traffic_validated)}
                </StatusBadge>
              </div>
            </CardContent>
          </Card>

          {/* Route candidates (preserving backend order; no safety ranking) */}
          <section aria-labelledby="candidates-heading" className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="candidates-heading" className="text-sm font-semibold tracking-wide text-frost-text">
                Returned Route Candidates (Backend Order — Not Safety-Ranked)
              </h2>
              <p className="text-[11px] text-frost-subtle">
                *Duration estimates are not live-traffic validated. Sample means are unweighted sample summaries.
              </p>
            </div>
            <div className={`grid grid-cols-1 gap-4 ${data.routes.length > 1 ? 'lg:grid-cols-2' : ''}`}>
              {data.routes.map((route) => (
                <RouteCandidateCard
                  key={route.route_id}
                  route={route}
                  selected={route.route_id === activeRoute.route_id}
                  onSelect={() => {
                    setSelectedRouteId(route.route_id);
                    setSelectedSampleId(route.analysis.samples[0]?.sample_id ?? null);
                  }}
                />
              ))}
            </div>
          </section>

          <CoverageSummary
            totalSamples={activeRoute.analysis.summary.total_samples}
            successfulSamples={activeRoute.analysis.summary.successful_samples}
            failedSamples={activeRoute.analysis.summary.failed_samples}
            coveragePct={activeRoute.analysis.summary.coverage_pct}
            failures={activeRoute.analysis.failures}
            skippedRoutes={data.skipped_routes}
          />

          {/* Interactive Map */}
          <Card>
            <CardHeader>
              <CardTitle>Route Geometry & Sample Map ({activeRoute.route_id})</CardTitle>
              <CardDescription>
                Actual OSRM GeoJSON geometry converted to Leaflet coordinates. Failed samples are
                excluded from the map because the backend returns no coordinates for them.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RouteMap
                routes={data.routes.map((route) => ({
                  routeId: route.route_id,
                  geometry: route.geometry,
                  selected: route.route_id === activeRoute.route_id,
                  onSelect: () => {
                    setSelectedRouteId(route.route_id);
                    setSelectedSampleId(route.analysis.samples[0]?.sample_id ?? null);
                  },
                }))}
                samples={activeRoute.analysis.samples}
                selectedSampleId={selectedSampleId}
                onSelectSample={setSelectedSampleId}
                origin={origin?.coordinates}
                destination={destination?.coordinates}
              />
            </CardContent>
          </Card>

          {/* Visibility Profile & Disagreement Charts */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Visibility Profile Along Route</CardTitle>
                <CardDescription>
                  Open-Meteo provider visibility and experimental ML visibility plotted separately.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VisibilityProfileChart
                  samples={activeRoute.analysis.samples}
                  totalSamples={activeRoute.analysis.summary.total_samples}
                  selectedSampleId={selectedSampleId}
                  onSelectSample={setSelectedSampleId}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Provider vs ML Disagreement (m)</CardTitle>
                <CardDescription>
                  Absolute difference in meters per sample. Not a risk or confidence index.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DisagreementChart
                  samples={activeRoute.analysis.samples}
                  selectedSampleId={selectedSampleId}
                  onSelectSample={setSelectedSampleId}
                />
              </CardContent>
            </Card>
          </div>

          <SampleDetailsPanel sample={activeSample} />

          {/* Sample Table */}
          <Card>
            <CardHeader>
              <CardTitle>Returned Weather & ML Samples ({activeRoute.route_id})</CardTitle>
              <CardDescription>
                Click or press Enter on any row to highlight it on the map and detail panel.
                *Experimental classifier score (not a calibrated probability).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SampleTable
                samples={activeRoute.analysis.samples}
                selectedSampleId={selectedSampleId}
                onSelectSample={setSelectedSampleId}
              />
            </CardContent>
          </Card>

          <p className="text-[11px] text-frost-subtle">
            Attribution: {data.attribution.maps} · {data.attribution.routing} ·{' '}
            {data.attribution.weather} · {data.attribution.historical_data}. {data.disclaimer}
          </p>
        </div>
      ) : null}

      {/* Scientific integrity */}
      <Card className="border-frost-warn/35">
        <CardHeader>
          <CardTitle>
            <span className="inline-flex items-center gap-2 text-amber-200">
              <ShieldAlert className="h-4 w-4 text-frost-warn" aria-hidden="true" />
              Spatial Workspace Scientific Notice
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 gap-1.5 text-xs text-frost-muted sm:grid-cols-2">
            <li>• Experimental weather analytics only — not turn-by-turn navigation.</li>
            <li>• Forecast inputs and road-level visibility are not validated.</li>
            <li>• No live traffic validation; durations are static OSRM estimates.</li>
            <li>• Missing samples or zero experimental flags never imply safe travel.</li>
          </ul>
        </CardContent>
      </Card>
    </AppShell>
  );
}
