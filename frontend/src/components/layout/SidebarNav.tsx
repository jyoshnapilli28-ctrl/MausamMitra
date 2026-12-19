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

export interface NavItem {
  to: string;
  label: string;
  description: string;
  Icon: typeof Activity;
}

export const NAV_ITEMS: NavItem[] = [
  {
    to: '/research',
    label: 'Overview',
    description: 'System status & verified summary',
    Icon: Activity,
  },
  {
    to: '/research/winter-intelligence',
    label: 'Winter Intelligence',
    description: 'Indian regions & pilot cities',
    Icon: Snowflake,
  },
  {
    to: '/research/spatial',
    label: 'Spatial Workspace',
    description: 'Route sampling & visibility profile',
    Icon: MapIcon,
  },
  {
    to: '/research/scenarios',
    label: 'Scenario Comparison',
    description: 'Compare 2–3 reference times',
    Icon: Clock,
  },
  {
    to: '/research/ml-lab',
    label: 'ML Laboratory',
    description: 'Evaluation metrics & playground',
    Icon: FlaskConical,
  },
  {
    to: '/research/data',
    label: 'Data Explorer',
    description: 'NOAA dataset & EDA figures',
    Icon: Database,
  },
  {
    to: '/research/methodology',
    label: 'Methodology',
    description: 'Pipeline, limits & attribution',
    Icon: BookOpen,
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

      <nav aria-label="Primary navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map(({ to, label, description, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/research'}
            onClick={onNavigate}
            className={({ isActive }) =>
              [
                'group flex items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors duration-150',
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
      </nav>

      <div className="border-t border-frost-border px-4 py-3 text-[11px] leading-relaxed text-frost-subtle">
        <p className="font-medium text-frost-muted">Pilot Region</p>
        <p className="frost-num mt-0.5 font-mono">24°–33°N, 73°–85°E</p>
        <p className="mt-0.5">Northern India · IST (UTC+05:30)</p>
      </div>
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
