import { ArrowDown, ArrowRight } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface ArchNodeProps {
  title: string;
  subtitle: string;
  badge?: { label: string; tone: 'healthy' | 'info' | 'warning' | 'experimental' | 'neutral' };
  accent?: boolean;
}

function ArchNode({ title, subtitle, badge, accent = false }: ArchNodeProps) {
  return (
    <div
      className={`rounded-lg border p-3.5 ${
        accent
          ? 'border-frost-accent/50 bg-frost-accent/10'
          : 'border-frost-border bg-frost-bg/60'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-1.5">
        <p className="text-xs font-semibold text-frost-text">{title}</p>
        {badge ? <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge> : null}
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-frost-muted">{subtitle}</p>
    </div>
  );
}

export function ArchitectureDiagram() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1.35fr]">
        {/* Layer 1: Frontend */}
        <div className="flex flex-col gap-2.5 rounded-xl border border-frost-border bg-frost-elevated/40 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-frost-accent">
            1. Browser Client
          </p>
          <ArchNode
            title="React + TypeScript SPA"
            subtitle="Vite on 127.0.0.1:5173 · TanStack Query, strict runtime response validators."
            accent
            badge={{ label: 'Implemented', tone: 'healthy' }}
          />
          <ArchNode
            title="Implemented Pages"
            subtitle="Overview, Spatial Workspace, Scenario Comparison, ML Laboratory, Data Explorer, Methodology."
            badge={{ label: 'Active', tone: 'healthy' }}
          />
          <ArchNode
            title="Prototype Verification"
            subtitle="Local automated tests, CSS regression checks, and production build verified. Not deployed for production use."
            badge={{ label: 'Prototype', tone: 'info' }}
          />
        </div>

        <div className="flex items-center justify-center text-frost-accent" aria-hidden="true">
          <ArrowRight className="hidden h-5 w-5 lg:block" />
          <ArrowDown className="h-5 w-5 lg:hidden" />
        </div>

        {/* Layer 2: FastAPI Backend */}
        <div className="flex flex-col gap-2.5 rounded-xl border border-frost-border bg-frost-elevated/40 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-frost-accent-alt">
            2. FastAPI Backend (Local)
          </p>
          <ArchNode
            title="REST API (8 Endpoints)"
            subtitle="Python 3.12 · Pydantic validation · CORS restricted to localhost/127.0.0.1:5173."
            accent
            badge={{ label: 'Implemented', tone: 'healthy' }}
          />
          <ArchNode
            title="Spatial Sampling Engine"
            subtitle="Haversine distance interpolation along OSRM LineString (20–100 km intervals)."
            badge={{ label: 'Backend Ready', tone: 'info' }}
          />
          <ArchNode
            title="Scenario Comparison Engine"
            subtitle="Evaluates 2–3 distinct reference times on route 1 with per-request forecast cache."
            badge={{ label: 'Backend Ready', tone: 'info' }}
          />
          <ArchNode
            title="Process-Local Lock"
            subtitle="threading.Lock (concurrency = 1) for /analysis and /scenarios/compare. Not distributed."
            badge={{ label: 'Local Only', tone: 'warning' }}
          />
        </div>

        <div className="flex items-center justify-center text-frost-accent" aria-hidden="true">
          <ArrowRight className="hidden h-5 w-5 lg:block" />
          <ArrowDown className="h-5 w-5 lg:hidden" />
        </div>

        {/* Layer 3: External Providers & ML */}
        <div className="flex flex-col gap-2.5 rounded-xl border border-frost-border bg-frost-elevated/40 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-frost-ml">
            3. Providers & Local ML Artifacts
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <ArchNode
              title="Open-Meteo Forecast API"
              subtitle="Hourly temp, dew point, RH, wind, and provider visibility (UTC)."
              badge={{ label: 'External', tone: 'neutral' }}
            />
            <ArchNode
              title="OSRM Public Routing"
              subtitle="Driving route GeoJSON geometry (no live traffic validation)."
              badge={{ label: 'External', tone: 'neutral' }}
            />
            <ArchNode
              title="OpenStreetMap Nominatim"
              subtitle="Geocoding constrained to India (countrycodes=in) with 1.1s serialized lock."
              badge={{ label: 'External', tone: 'neutral' }}
            />
            <ArchNode
              title="ML Inference (joblib)"
              subtitle="HistGradientBoostingRegressor & HistGradientBoostingClassifier trained on NOAA Global Hourly (2021–2023)."
              badge={{ label: 'Experimental', tone: 'experimental' }}
            />
          </div>
        </div>
      </div>

      <p className="text-xs text-frost-subtle">
        All backend and ML components run locally in this prototype. No cloud or AWS resources are
        deployed or required.
      </p>
    </div>
  );
}
