import {
  Activity,
  BookOpen,
  Clock,
  Database,
  FlaskConical,
  Map as MapIcon,
  Snowflake,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { RESEARCH_ROUTES } from '@/config/brand';
import { RESEARCH_COVERAGE_LABEL, RESEARCH_STATIONS } from '@/config/env';

export interface NavItem {
  to: string;
  label: string;
  description: string;
  Icon: typeof Activity;
}

export const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Research',
    items: [
      {
        to: RESEARCH_ROUTES.overview,
        label: 'Overview',
        description: 'Objective, findings & system status',
        Icon: Activity,
      },
      {
        to: RESEARCH_ROUTES.winter,
        label: 'Winter Intelligence',
        description: 'Regional station evidence',
        Icon: Snowflake,
      },
      {
        to: RESEARCH_ROUTES.data,
        label: 'Data Explorer',
        description: 'NOAA data & exploratory analysis',
        Icon: Database,
      },
      {
        to: RESEARCH_ROUTES.mlLab,
        label: 'ML Laboratory',
        description: 'Benchmarks & model evaluation',
        Icon: FlaskConical,
      },
      {
        to: RESEARCH_ROUTES.methodology,
        label: 'Methodology',
        description: 'Workflow, limitations & attribution',
        Icon: BookOpen,
      },
    ],
  },
  {
    label: 'Experimental Workspace',
    items: [
      {
        to: RESEARCH_ROUTES.spatial,
        label: 'Spatial Workspace',
        description: 'Route weather sampling',
        Icon: MapIcon,
      },
      {
        to: RESEARCH_ROUTES.scenarios,
        label: 'Scenario Comparison',
        description: 'Compare reference times',
        Icon: Clock,
      },
    ],
  },
];

interface SidebarNavProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-frost-border px-5 py-4">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-frost-accent/40 bg-frost-accent/15 text-frost-accent"
        >
          <Snowflake className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-tight text-frost-text">FrostRoute</p>
          <p className="text-[11px] text-frost-muted">Winter Weather Intelligence</p>
        </div>
      </div>

      <div className="border-b border-frost-border px-5 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-frost-subtle">
          Research coverage
        </p>
        <p className="mt-1 text-xs text-frost-text">
          {RESEARCH_STATIONS.length} station locations
        </p>
        <p className="mt-0.5 text-[10px] leading-snug text-frost-subtle">
          {RESEARCH_COVERAGE_LABEL} · station-coordinate envelope
        </p>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map(({ label: groupLabel, items }) => (
          <div key={groupLabel} className="space-y-1">
            <h2 className="px-3 text-[10px] font-semibold uppercase tracking-wider text-frost-subtle">
              {groupLabel}
            </h2>
            {items.map(({ to, label, description, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === RESEARCH_ROUTES.overview}
                onClick={onNavigate}
                className={({ isActive }) =>
                  [
                    'group flex items-start gap-3 rounded-lg border px-3 py-2 transition-colors duration-150',
                    isActive
                      ? 'border-frost-accent/40 bg-frost-accent/15 text-frost-accent-alt'
                      : 'border-transparent text-frost-muted hover:border-frost-border hover:bg-frost-elevated/60 hover:text-frost-text',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      aria-hidden="true"
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isActive ? 'text-frost-accent' : 'text-frost-subtle group-hover:text-frost-text'
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-tight">{label}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-frost-subtle">
                        {description}
                      </span>
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </div>
  );
}

export function SidebarNav({ mobileOpen, onCloseMobile }: SidebarNavProps) {
  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-frost-border bg-frost-surface lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-frost-border bg-frost-surface shadow-2xl">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close menu"
              className="absolute right-3 top-3 rounded-md p-1.5 text-frost-muted hover:bg-frost-elevated hover:text-frost-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <SidebarContent onNavigate={onCloseMobile} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
