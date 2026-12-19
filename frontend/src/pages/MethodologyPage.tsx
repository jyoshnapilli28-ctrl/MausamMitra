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
import { StatusBadge } from '@/components/ui/StatusBadge';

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
      'Chandigarh has substantially fewer historical records (~6× lower) than Delhi, Amritsar, Lucknow, and Varanasi, creating uneven regional representation.',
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
  return (
    <AppShell
      title="Methodology & Transparency"
      subtitle="System architecture, modeling approach, spatial sampling, known limitations, and data attribution"
    >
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
