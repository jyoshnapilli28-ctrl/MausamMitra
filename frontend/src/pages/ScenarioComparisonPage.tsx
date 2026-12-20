import { useMemo, useState } from 'react';
import { ArrowLeftRight, Clock, Play, Plus, ShieldAlert, Square, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ScenarioComparisonChart } from '@/components/charts/ScenarioComparisonChart';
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
import { MetricCard } from '@/components/ui/MetricCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PROTOTYPE_LIMITS, RESEARCH_COVERAGE_LABEL } from '@/config/env';
import { useScenarioCompare } from '@/hooks/useScenarioCompare';
import {
  formatDistanceKm,
  formatDurationMinutes,
  formatNumber,
  formatPercent,
  formatVisibilityMeters,
} from '@/lib/format';
import {
  areCoordinatesEqual,
  geodesicDistanceKm,
  isInsideResearchCoverage,
  isWithinPrototypeGeodesicLimit,
} from '@/lib/geo';
import {
  formatIstTimestamp,
  hasDuplicateTimestamps,
  istInputToAwareIso,
  toIstDateTimeLocalInput,
  validateScenarioReferenceTime,
} from '@/lib/time';

function defaultScenarioTimes(): string[] {
  const now = Date.now();
  return [
    toIstDateTimeLocalInput(new Date(now + 60 * 60 * 1000)) ?? '2026-12-19T13:00',
    toIstDateTimeLocalInput(new Date(now + 4 * 60 * 60 * 1000)) ?? '2026-12-19T16:00',
  ];
}

export function ScenarioComparisonPage() {
  const [origin, setOrigin] = useState<SelectedLocation | null>(null);
  const [destination, setDestination] = useState<SelectedLocation | null>(null);
  const [scenarioTimes, setScenarioTimes] = useState<string[]>(defaultScenarioTimes);
  const [intervalKm, setIntervalKm] = useState<number>(PROTOTYPE_LIMITS.defaultIntervalKm);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [selectedSampleId, setSelectedSampleId] = useState<number | null>(null);

  const scenarioHook = useScenarioCompare();
  const data = scenarioHook.data;

  const activeScenario = useMemo(() => {
    if (!data || data.scenarios.length === 0) return null;
    return (
      data.scenarios.find((s) => s.scenario_id === activeScenarioId) ??
      data.scenarios[0] ??
      null
    );
  }, [data, activeScenarioId]);

  const activeSample = useMemo(() => {
    if (!activeScenario || selectedSampleId === null) return null;
    return activeScenario.samples.find((s) => s.sample_id === selectedSampleId) ?? null;
  }, [activeScenario, selectedSampleId]);

  const handleSwap = () => {
    const prevOrigin = origin;
    setOrigin(destination);
    setDestination(prevOrigin);
  };

  const handleAddScenarioTime = () => {
    if (scenarioTimes.length >= PROTOTYPE_LIMITS.maxScenarioTimes) return;
    const next = toIstDateTimeLocalInput(new Date(Date.now() + 7 * 60 * 60 * 1000)) ?? '2026-12-19T19:00';
    setScenarioTimes((prev) => [...prev, next]);
  };

  const handleRemoveScenarioTime = (index: number) => {
    if (scenarioTimes.length <= PROTOTYPE_LIMITS.minScenarioTimes) return;
    setScenarioTimes((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateTime = (index: number, value: string) => {
    setScenarioTimes((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleCompare = async () => {
    if (scenarioHook.isComparing || scenarioHook.isBlockedByOtherRequest) return;

    const errors: string[] = [];
    if (!origin) errors.push('Select an origin location.');
    if (!destination) errors.push('Select a destination location.');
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

    const awareTimes: string[] = [];
    scenarioTimes.forEach((raw, idx) => {
      const aware = istInputToAwareIso(raw);
      if (!aware) {
        errors.push(`Scenario ${idx + 1} requires a valid IST date and time.`);
      } else {
        const windowCheck = validateScenarioReferenceTime(aware);
        if (!windowCheck.valid) {
          errors.push(`Scenario ${idx + 1}: ${windowCheck.reason}`);
        }
        awareTimes.push(aware);
      }
    });

    if (awareTimes.length >= 2 && hasDuplicateTimestamps(awareTimes)) {
      errors.push('All scenario reference times must be distinct.');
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
    if (errors.length > 0 || !origin || !destination || awareTimes.length < 2) return;

    setActiveScenarioId(null);
    setSelectedSampleId(null);

    const response = await scenarioHook.compare({
      origin: origin.coordinates,
      destination: destination.coordinates,
      reference_times: awareTimes,
      interval_km: intervalKm,
    });

    if (response && response.scenarios[0]) {
      setActiveScenarioId(response.scenarios[0].scenario_id);
      setSelectedSampleId(response.scenarios[0].samples[0]?.sample_id ?? null);
    }
  };

  return (
    <AppShell
      title="Scenario Comparison"
      subtitle="Neutral side-by-side comparison across two or three distinct IST reference times"
    >
      {/* Configuration */}
      <Card>
        <CardHeader className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>Scenario Configuration</CardTitle>
            <CardDescription>
              Compares 2 or 3 distinct future reference times on the{' '}
              <strong>first returned OSRM route only</strong> (max 32 samples, ≤ 600 km). The
              15-station research envelope is not uniform spatial validation; intermediate route
              estimates may have partial coverage. Does not recommend a departure time or safest
              option.
            </CardDescription>
          </div>
          <StatusBadge tone="neutral">Routes[0] Only · Strict [now, now + 24h]</StatusBadge>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <LocationSelector
              idPrefix="scenario-origin"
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
              idPrefix="scenario-destination"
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

          <div className="space-y-3 rounded-lg border border-frost-border bg-frost-bg/45 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-frost-text">
                Reference Times ({scenarioTimes.length} of {PROTOTYPE_LIMITS.maxScenarioTimes})
              </p>
              {scenarioTimes.length < PROTOTYPE_LIMITS.maxScenarioTimes ? (
                <button
                  type="button"
                  onClick={handleAddScenarioTime}
                  className="inline-flex items-center gap-1 rounded-md border border-frost-accent/45 bg-frost-accent/15 px-2.5 py-1 text-xs font-medium text-frost-accent-alt hover:bg-frost-accent/25"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add 3rd Scenario
                </button>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {scenarioTimes.map((timeVal, idx) => (
                <div
                  key={`slot-${idx}`}
                  className="relative rounded-lg border border-frost-border bg-frost-surface/60 p-3"
                >
                  <ReferenceTimeInput
                    id={`scenario-time-${idx}`}
                    label={`Scenario ${idx + 1} Time`}
                    value={timeVal}
                    onChange={(val) => handleUpdateTime(idx, val)}
                  />
                  {scenarioTimes.length > PROTOTYPE_LIMITS.minScenarioTimes ? (
                    <button
                      type="button"
                      onClick={() => handleRemoveScenarioTime(idx)}
                      aria-label={`Remove scenario ${idx + 1}`}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] text-frost-muted hover:text-frost-danger"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Remove
                    </button>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="pt-2">
              <SamplingIntervalControl
                id="scenario-interval"
                value={intervalKm}
                onChange={setIntervalKm}
              />
            </div>
          </div>

          {scenarioHook.isBlockedByOtherRequest ? (
            <AlertBanner variant="busy" title="Another expensive analysis request is currently running">
              <p>
                An active <span className="font-mono">{scenarioHook.activeExpensiveRequest}</span>{' '}
                request holds the shared frontend slot. Wait before starting a scenario comparison
                (backend enforces a process-local single-request lock).
              </p>
            </AlertBanner>
          ) : null}

          {formErrors.length > 0 ? (
            <AlertBanner variant="error" title="Fix configuration issues before comparing scenarios">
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
              onClick={() => void handleCompare()}
              disabled={scenarioHook.isComparing || scenarioHook.isBlockedByOtherRequest}
              className="inline-flex items-center gap-2 rounded-lg bg-frost-accent px-4 py-2 text-xs font-semibold text-frost-bg transition-colors hover:bg-frost-accent-alt disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              {scenarioHook.isComparing ? 'Comparing Scenarios…' : 'Compare Scenarios'}
            </button>

            {scenarioHook.isComparing ? (
              <>
                <button
                  type="button"
                  onClick={scenarioHook.cancel}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-frost-border-strong bg-frost-elevated px-3 py-2 text-xs font-medium text-frost-text hover:border-frost-warn"
                >
                  <Square className="h-3 w-3" aria-hidden="true" />
                  Cancel Request
                </button>
                <LoadingSpinner
                  size="sm"
                  label="Evaluating scenarios sequentially with per-request forecast cache…"
                />
              </>
            ) : null}
          </div>

          {scenarioHook.isComparing ? (
            <p className="text-[11px] text-frost-subtle">
              Cancelling stops waiting in the browser only; backend upstream processing may continue.
            </p>
          ) : null}

          {scenarioHook.error ? (
            <AnalysisErrorState error={scenarioHook.error} contextLabel="Scenario comparison" />
          ) : null}
        </CardContent>
      </Card>

      {!data && !scenarioHook.isComparing ? (
        <EmptyState
          icon={<Clock className="h-5 w-5" />}
          title="No scenario comparison run yet"
          description="Select locations inside the research station-coordinate envelope and within the straight-line pre-check limit. OSRM's road-route distance is checked separately against the 600 km cap; enter 2 or 3 distinct future IST reference times to compare weather estimates neutrally."
        />
      ) : null}

      {data && activeScenario ? (
        <div className="space-y-6">
          {/* Shared Route & Cache Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <MetricCard
              label="Shared Route"
              value={formatDistanceKm(data.route.distance_km)}
              detail={`${data.route.route_id} · ${formatDurationMinutes(data.route.duration_minutes)}*`}
              provenance="prototype"
            />
            <MetricCard
              label="Scenarios Evaluated"
              value={formatNumber(data.scenario_count)}
              detail={`${formatNumber(data.available_routes)} route(s) returned; route 1 used`}
              provenance="prototype"
            />
            <MetricCard
              label="Unique Cached Locations"
              value={formatNumber(data.unique_cached_locations)}
              detail="Reused inside this request only"
              provenance="prototype"
            />
            <MetricCard
              label="Evaluations"
              value={`${formatNumber(data.successful_evaluations)}/${formatNumber(data.total_evaluations)}`}
              detail="Successful / total sample evals"
              provenance="live"
            />
            <MetricCard
              label="Overall Coverage"
              value={formatPercent(data.coverage_pct, 2)}
              detail={`Status: ${data.status}`}
              provenance={data.status === 'partial' ? 'experimental' : 'live'}
            />
          </div>

          <p className="text-[11px] text-frost-subtle">
            Forecast data is reused across scenarios within the same comparison request. Unique
            cached locations does not equal the exact number of external API requests made.
          </p>

          {/* Side-by-Side Scenario Cards (Neutral, No Safest Ranking) */}
          <section aria-labelledby="scenario-cards-heading" className="space-y-3">
            <h2 id="scenario-cards-heading" className="text-sm font-semibold tracking-wide text-frost-text">
              Scenario Summaries (Backend Order — No Departure Recommendation)
            </h2>
            <div className={`grid grid-cols-1 gap-4 ${data.scenarios.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
              {data.scenarios.map((scenario) => {
                const isSelected = scenario.scenario_id === activeScenario.scenario_id;
                const { summary } = scenario;
                return (
                  <button
                    key={scenario.scenario_id}
                    type="button"
                    onClick={() => {
                      setActiveScenarioId(scenario.scenario_id);
                      setSelectedSampleId(scenario.samples[0]?.sample_id ?? null);
                    }}
                    aria-pressed={isSelected}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-frost-accent bg-frost-elevated/80 shadow-card'
                        : 'border-frost-border bg-frost-surface hover:border-frost-border-strong'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-frost-text">
                        {scenario.scenario_id}
                      </span>
                      <StatusBadge tone={summary.failed_samples > 0 ? 'warning' : 'neutral'}>
                        {formatNumber(summary.successful_samples)}/{formatNumber(summary.total_samples)} (
                        {formatPercent(summary.coverage_pct, 1)})
                      </StatusBadge>
                    </div>
                    <p className="mt-1 text-xs text-frost-muted">
                      {formatIstTimestamp(scenario.reference_time)}
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                      <div>
                        <p className="text-frost-subtle">Provider Mean Vis</p>
                        <p className="frost-num font-mono font-semibold text-frost-accent">
                          {formatVisibilityMeters(summary.mean_provider_visibility_m, 1)}
                        </p>
                      </div>
                      <div>
                        <p className="text-frost-subtle">ML Mean Vis (Exp.)</p>
                        <p className="frost-num font-mono font-semibold text-frost-ml">
                          {formatVisibilityMeters(summary.mean_ml_visibility_m, 1)}
                        </p>
                      </div>
                      <div>
                        <p className="text-frost-subtle">Mean Disagreement</p>
                        <p className="frost-num font-mono font-semibold text-frost-warn">
                          {formatVisibilityMeters(summary.mean_disagreement_m, 1)}
                        </p>
                      </div>
                      <div>
                        <p className="text-frost-subtle">Exp. Flag Count</p>
                        <p className="frost-num font-mono font-semibold text-frost-text">
                          {summary.experimental_flag_count !== undefined
                            ? formatNumber(summary.experimental_flag_count)
                            : '—'}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Comparative Charts */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Provider vs Experimental ML Visibility by Scenario</CardTitle>
                <CardDescription>Displayed separately — never averaged into a safety score.</CardDescription>
              </CardHeader>
              <CardContent>
                <ScenarioComparisonChart scenarios={data.scenarios} metric="visibility" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mean Disagreement by Scenario (m)</CardTitle>
                <CardDescription>Absolute difference between provider and ML visibility means.</CardDescription>
              </CardHeader>
              <CardContent>
                <ScenarioComparisonChart scenarios={data.scenarios} metric="disagreement" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Experimental Flag Counts by Scenario</CardTitle>
                <CardDescription>Zero flags do not indicate safe travel conditions.</CardDescription>
              </CardHeader>
              <CardContent>
                <ScenarioComparisonChart scenarios={data.scenarios} metric="flags" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sample Coverage by Scenario (%)</CardTitle>
                <CardDescription>Returned sample coverage, not predictive accuracy.</CardDescription>
              </CardHeader>
              <CardContent>
                <ScenarioComparisonChart scenarios={data.scenarios} metric="coverage" />
              </CardContent>
            </Card>
          </div>

          <CoverageSummary
            totalSamples={activeScenario.summary.total_samples}
            successfulSamples={activeScenario.summary.successful_samples}
            failedSamples={activeScenario.summary.failed_samples}
            coveragePct={activeScenario.summary.coverage_pct}
            failures={activeScenario.failures}
          />

          {/* Shared Route Map + Active Scenario Profile */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Shared Route Map — {activeScenario.scenario_id}</CardTitle>
                <CardDescription>
                  Same route geometry ({data.route.route_id}) used across all compared scenarios.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RouteMap
                  routes={[
                    {
                      routeId: data.route.route_id,
                      geometry: data.route.geometry,
                      selected: true,
                    },
                  ]}
                  samples={activeScenario.samples}
                  selectedSampleId={selectedSampleId}
                  onSelectSample={setSelectedSampleId}
                  origin={origin?.coordinates}
                  destination={destination?.coordinates}
                  heightClassName="h-[340px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distance Profile — {activeScenario.scenario_id}</CardTitle>
                <CardDescription>
                  Ref: {formatIstTimestamp(activeScenario.reference_time)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VisibilityProfileChart
                  samples={activeScenario.samples}
                  totalSamples={activeScenario.summary.total_samples}
                  selectedSampleId={selectedSampleId}
                  onSelectSample={setSelectedSampleId}
                />
              </CardContent>
            </Card>
          </div>

          <SampleDetailsPanel sample={activeSample} />

          <Card>
            <CardHeader>
              <CardTitle>Samples for {activeScenario.scenario_id}</CardTitle>
            </CardHeader>
            <CardContent>
              <SampleTable
                samples={activeScenario.samples}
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

      <Card className="border-frost-warn/35">
        <CardHeader>
          <CardTitle>
            <span className="inline-flex items-center gap-2 text-amber-200">
              <ShieldAlert className="h-4 w-4 text-frost-warn" aria-hidden="true" />
              Scenario Comparison Scientific Notice
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 gap-1.5 text-xs text-frost-muted sm:grid-cols-2">
            <li>• Experimental comparison of weather estimates only — not a departure recommendation.</li>
            <li>• Only the first returned OSRM route is evaluated in scenario comparison.</li>
            <li>• Forecast inputs, road-level visibility, and live traffic are not validated.</li>
            <li>• Missing samples or zero experimental flags never imply safe conditions.</li>
          </ul>
        </CardContent>
      </Card>
    </AppShell>
  );
}
