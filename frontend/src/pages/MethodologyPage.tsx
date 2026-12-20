import { BookOpen, Clock, FlaskConical, Map as MapIcon, ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ArchitectureDiagram } from '@/components/methodology/ArchitectureDiagram';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { TableScrollArea } from '@/components/ui/TableScrollArea';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { RESEARCH_COVERAGE_LABEL } from '@/config/env';
import { WINTER_EXPANSION } from '@/data/winterExpansion.generated';
import { WINTER_REGRESSORS } from '@/data/winterRegressors.generated';

const LIMITATIONS = [
  {
    title: 'Historical airport-station data',
    detail:
      'Models are trained exclusively on NOAA Global Hourly surface stations (primarily airports), not highway roadside sensors.',
  },
  {
    title: 'Forecast-input domain shift',
    detail:
      'At inference time, live Open-Meteo numerical weather forecasts are passed to models trained on station observations. The pipeline has not been validated on forecast inputs.',
  },
  {
    title: 'Absent road-level validation',
    detail:
      'No ground-truth corridor or road-visibility observations were collected to validate route-level estimates.',
  },
  {
    title: 'Unequal station coverage',
    detail:
      'Reporting frequency differs substantially among the 15 stations. Higher observation counts increase a station’s contribution to pooled model fitting and metrics; this does not establish greater local visibility severity.',
  },
  {
    title: 'Partial-year independent test set',
    detail:
      'Independent evaluation covers January 1–August 24, 2025 only, omitting the post-monsoon and late-year winter months of 2025.',
  },
  {
    title: 'Uncalibrated classifier scores',
    detail:
      'The low-visibility classifier outputs experimental ranking scores (0–1) evaluated at a 0.10 threshold, not calibrated event or accident probabilities.',
  },
  {
    title: 'Provider vs ML visibility disagreement',
    detail:
      'Live provider forecasts and experimental ML visibility estimates can diverge substantially. Differences in historical visibility distribution and reporting caps are possible contributing factors, not a proven single cause.',
  },
  {
    title: 'No live traffic validation',
    detail:
      'OSRM route durations reflect static road-network estimates without live traffic congestion, incidents, or closures.',
  },
  {
    title: 'Process-local concurrency lock',
    detail:
      'The backend protects /api/v1/analysis and /api/v1/scenarios/compare with a process-local threading.Lock (concurrency = 1). It is not a distributed concurrency control.',
  },
  {
    title: 'Browser cancellation caveat',
    detail:
      'Aborting a fetch request in the browser stops the UI from waiting, but does not guarantee that backend upstream requests or processing stop immediately.',
  },
  {
    title: 'External service availability',
    detail:
      'Live queries rely on public third-party endpoints (Open-Meteo, OSRM, OpenStreetMap Nominatim), which may rate-limit, lag, or return partial/unavailable responses.',
  },
];

const ATTRIBUTIONS = [
  {
    name: 'NOAA Global Hourly',
    role: 'Historical meteorological observations (2021–2025)',
    detail: 'Source dataset used to train and evaluate the experimental visibility models.',
  },
  {
    name: 'Open-Meteo',
    role: 'Live hourly weather forecast provider',
    detail: 'Supplies temperature, dew point, relative humidity, wind speed, and provider visibility.',
  },
  {
    name: 'OSRM (Open Source Routing Machine)',
    role: 'Driving route geometry and duration estimates',
    detail: 'Returns GeoJSON LineString routes without live traffic data.',
  },
  {
    name: 'OpenStreetMap contributors',
    role: 'Underlying map, road, and geographic data',
    detail: 'Data used by OSRM and Nominatim, subject to OpenStreetMap attribution terms.',
  },
  {
    name: 'Nominatim',
    role: 'Location search & geocoding',
    detail: 'Constrained to India (countrycodes=in) with serialized request throttling.',
  },
  {
    name: 'OpenStreetMap Standard Tiles',
    role: 'Dark-filtered basemap tiles for local prototype map views',
    detail:
      'Used for low-volume local prototype viewing under the OSMF Tile Usage Policy with required attribution; overridable via VITE_MAP_TILE_URL for production deployments.',
  },
];

export function MethodologyPage() {
  const expandedClassifierTest = WINTER_REGRESSORS.classifier.test.find(
    (row) =>
      row.model === 'expanded_15' &&
      row.scope === 'all_15' &&
      row.season === 'all_2025'
  );

  return (
    <AppShell
      title="Methodology & Transparency"
      subtitle="System architecture, modeling approach, spatial sampling, known limitations, and data attribution"
    >
      <h2 className="text-lg font-semibold text-frost-muted">
        Expanded 15-station research methodology and experimental limitations
      </h2>

      <Card>
        <CardHeader>
          <CardTitle>Research Design, Coverage, and Data Processing</CardTitle>
          <CardDescription>
            Primary experiment: NOAA Global Hourly records from 15 selected Indian station cities.
            Station measurements are not city-wide samples and do not establish causal weather
            mechanisms.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-xs leading-relaxed text-frost-muted">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-frost-border bg-frost-bg/45 p-4">
              <h3 className="font-semibold text-frost-text">Selection and geographic scope</h3>
              <p className="mt-1">
                Research locations: {WINTER_EXPANSION.stations.map((station) => station.city).join(', ')}.
                Metadata uses station IDs and coordinates from NOAA ISD history; geographic
                inference is limited to the rectangular envelope {RESEARCH_COVERAGE_LABEL}, not
                nationwide validation.
              </p>
            </div>
            <div className="rounded-lg border border-frost-border bg-frost-bg/45 p-4">
              <h3 className="font-semibold text-frost-text">Observed dataset</h3>
              <p className="mt-1">
                {WINTER_EXPANSION.dataset.rawRows.toLocaleString('en-IN')} raw observations were
                acquired from 75 station-year files. The combined cleaned dataset contains{' '}
                {WINTER_EXPANSION.dataset.combinedRows.toLocaleString('en-IN')} rows and{' '}
                {WINTER_EXPANSION.dataset.lowVisibilityRows.toLocaleString('en-IN')} observations
                below 1,000 m, from {WINTER_EXPANSION.dataset.firstObservation.slice(0, 10)} through{' '}
                {WINTER_EXPANSION.dataset.lastObservation.slice(0, 10)}.
              </p>
            </div>
            <div className="rounded-lg border border-frost-border bg-frost-bg/45 p-4">
              <h3 className="font-semibold text-frost-text">Quality and preprocessing</h3>
              <p className="mt-1">
                NOAA encoded values and field-specific missing sentinels are interpreted according
                to the ISD format. Retain observations with quality flag 1 for selected model
                measurements, enforce documented physical bounds, prefer FM-15 over competing
                valid reports for a duplicate station timestamp, and derive features only after
                retaining complete valid records. No synthetic observations are used.
              </p>
            </div>
            <div className="rounded-lg border border-frost-border bg-frost-bg/45 p-4">
              <h3 className="font-semibold text-frost-text">Eleven model inputs</h3>
              <p className="mt-1 font-mono text-[11px] text-frost-accent-alt">
                {WINTER_EXPANSION.features.join(', ')}
              </p>
              <p className="mt-1">
                Relative humidity is derived from temperature and dew point; dew-point depression
                is temperature minus dew point; local hour and month use sine/cosine encodings.
              </p>
            </div>
          </div>

          <TableScrollArea label="Chronological experiment data partitions">
            <table className="min-w-full text-left text-xs">
              <caption className="sr-only">Chronological experiment data partitions</caption>
              <thead className="bg-frost-elevated text-frost-muted">
                <tr>
                  <th scope="col" className="p-3">Partition</th>
                  <th scope="col" className="p-3">Period</th>
                  <th scope="col" className="p-3 text-right">Cleaned observations</th>
                </tr>
              </thead>
              <tbody>
                {WINTER_EXPANSION.dataset.byYear.map((year) => (
                  <tr key={year.year} className="border-t border-frost-border">
                    <th scope="row" className="p-3 font-medium">
                      {year.split === 'training'
                        ? 'Training'
                        : year.split === 'validation'
                          ? 'Validation'
                          : 'Independent test (partial)'}
                    </th>
                    <td className="p-3">
                      {year.year}{year.year === 2025 ? ' through August 24' : ''}
                    </td>
                    <td className="p-3 text-right">
                      {year.cleaned_observations.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScrollArea>

          <div className="rounded-lg border border-frost-accent/35 bg-frost-accent/10 p-4">
            <h3 className="font-semibold text-frost-text">Model selection and evaluation</h3>
            <p className="mt-1">
              Dummy, Linear Regression, Random Forest, and HistGradientBoosting regressors were
              trained on 2021–2023 and compared on 2024 validation data.{' '}
              {WINTER_REGRESSORS.selection.selected_model} was selected using minimum validation
              MAE ({WINTER_REGRESSORS.selection.validation_mae.toFixed(2)} m); the selected model
              was not changed based on independent test results. A separate low-visibility
              classifier uses the recorded 0.10 threshold and is evaluated independently from
              regression-derived threshold metrics.
            </p>
            <p className="mt-1">
              The 2025 independent test includes{' '}
              {WINTER_EXPANSION.dataset.testRows.toLocaleString('en-IN')} observations through
              August 24 only; January–February contributes{' '}
              {WINTER_EXPANSION.dataset.winterTestRows.toLocaleString('en-IN')} rows. These
              retrospective station metrics do not validate forecast inputs, road-level
              conditions, or safe travel recommendations.
            </p>
            {expandedClassifierTest ? (
              <p className="mt-1">
                The separately trained classifier’s partial-2025 test metrics at threshold{' '}
                {WINTER_REGRESSORS.classifier.threshold.toFixed(2)} are precision{' '}
                {expandedClassifierTest.precision.toFixed(3)}, recall{' '}
                {expandedClassifierTest.recall.toFixed(3)}, F1{' '}
                {expandedClassifierTest.f1.toFixed(3)}, ROC-AUC{' '}
                {expandedClassifierTest.roc_auc.toFixed(3)}, and Brier score{' '}
                {expandedClassifierTest.brier_score.toFixed(3)}. These are historical classifier
                results, not calibrated risk probabilities.
              </p>
            ) : (
              <p className="mt-1">
                Dedicated classifier test metrics are unavailable in the generated snapshot.
                Regression-derived classification metrics are not substituted.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Architecture */}
      <Card>
        <CardHeader>
          <CardTitle>
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-frost-accent" aria-hidden="true" />
              Implemented System Architecture
            </span>
          </CardTitle>
          <CardDescription>
            End-to-end local prototype data flow across the browser client, FastAPI backend,
            external weather/routing providers, and local ML artifacts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ArchitectureDiagram />
        </CardContent>
      </Card>

      {/* ML Methodology */}
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>
              <span className="inline-flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-frost-ml" aria-hidden="true" />
                Machine Learning Methodology
              </span>
            </CardTitle>
            <CardDescription>
              Historical visibility estimation and experimental low-visibility flagging trained on
              NOAA Global Hourly surface records.
            </CardDescription>
          </div>
          <StatusBadge tone="experimental">Threshold: 0.10 (experimental)</StatusBadge>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 text-xs leading-relaxed text-frost-muted md:grid-cols-2">
          <div className="space-y-2 rounded-lg border border-frost-border bg-frost-bg/40 p-4">
            <h3 className="font-semibold text-frost-text">Regression & Classification Pair</h3>
            <p>
              Four candidate regressors (Dummy, Linear Regression, Random Forest, and
              HistGradientBoostingRegressor) were evaluated on the 2024 validation year.
              HistGradientBoostingRegressor achieved the lowest validation MAE and is wired into
              live inference alongside HistGradientBoostingClassifier (target: visibility &lt;
              1,000 m).
            </p>
            <p>
              All models share the same 11 meteorological, spatial, and cyclical IST time features.
            </p>
          </div>

          <div className="space-y-2 rounded-lg border border-frost-border bg-frost-bg/40 p-4">
            <h3 className="font-semibold text-frost-text">Threshold & Evaluation Interpretation</h3>
            <p>
              A low experimental operating threshold (<span className="font-mono text-frost-text">0.10</span>)
              was selected from 2024 validation sweeps to prioritize recall of low-visibility cases at
              the expense of additional false positives.
            </p>
            <p>
              <strong className="text-frost-text">ROC-AUC is not accuracy:</strong> it measures
              pairwise ranking separation across all thresholds rather than correctness at one
              cutoff. Classifier scores are experimental scores, not calibrated probabilities.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Spatial & Scenario Methodology */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              <span className="inline-flex items-center gap-2">
                <MapIcon className="h-4 w-4 text-frost-accent" aria-hidden="true" />
                Spatial Analysis Methodology
              </span>
            </CardTitle>
            <CardDescription>
              How <span className="font-mono">POST /api/v1/analysis</span> samples weather along a
              route geometry (not a navigation or safety engine).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs leading-relaxed text-frost-muted">
              <li>• Retrieves driving route GeoJSON LineString geometry from OSRM (max 2 routes, ≤ 600 km, total sample budget 40).</li>
              <li>• Computes cumulative Haversine distance and linearly interpolates points at the chosen interval (20–100 km, default 30 km).</li>
              <li>• Simulates elapsed time proportionally to route fraction: <span className="font-mono text-frost-text">duration × fraction</span>.</li>
              <li>• Aligns each sample to the nearest hourly Open-Meteo UTC forecast within ±30 minutes.</li>
              <li>• Reports provider visibility, experimental ML visibility, and absolute disagreement separately without averaging into a safety score.</li>
              <li>• Tracks coverage percentage and failed sample IDs explicitly; failed samples carry no coordinates and are never treated as favorable conditions.</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-frost-accent-alt" aria-hidden="true" />
                Scenario Comparison Methodology
              </span>
            </CardTitle>
            <CardDescription>
              How <span className="font-mono">POST /api/v1/scenarios/compare</span> compares
              multiple reference times.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs leading-relaxed text-frost-muted">
              <li>• Accepts 2 or 3 distinct timezone-aware reference times strictly within [now, now + 24 h].</li>
              <li>• Evaluates the first returned OSRM route (<span className="font-mono text-frost-text">routes[0]</span>) only, with a 32-sample limit.</li>
              <li>• Reuses a single per-request forecast cache across scenarios to avoid duplicate Open-Meteo fetches for identical coordinates.</li>
              <li>• Presents scenario summaries and metrics side by side neutrally.</li>
              <li>• Performs no automatic ranking and makes no safest-departure recommendation.</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Limitations & Transparency */}
      <Card className="border-frost-warn/35">
        <CardHeader>
          <CardTitle>
            <span className="inline-flex items-center gap-2 text-amber-200">
              <ShieldAlert className="h-4 w-4 text-frost-warn" aria-hidden="true" />
              Known Limitations & Transparency Disclosures
            </span>
          </CardTitle>
          <CardDescription>
            Verified engineering and scientific constraints of the current experimental prototype.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {LIMITATIONS.map((item) => (
              <div
                key={item.title}
                className="rounded-lg border border-frost-border bg-frost-bg/45 p-3.5 text-xs"
              >
                <p className="font-semibold text-frost-text">{item.title}</p>
                <p className="mt-1 leading-relaxed text-frost-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Attribution */}
      <Card>
        <CardHeader>
          <CardTitle>Data & Service Attribution</CardTitle>
          <CardDescription>
            External datasets, weather forecasts, routing, and mapping services referenced by
            FrostRoute.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ATTRIBUTIONS.map((item) => (
              <div
                key={item.name}
                className="rounded-lg border border-frost-border bg-frost-bg/45 p-3.5 text-xs"
              >
                <p className="font-semibold text-frost-text">{item.name}</p>
                <p className="mt-0.5 text-[11px] font-medium text-frost-accent">{item.role}</p>
                <p className="mt-1.5 leading-relaxed text-frost-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
