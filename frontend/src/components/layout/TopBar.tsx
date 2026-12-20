import { Clock, Menu } from 'lucide-react';
import { RESEARCH_COVERAGE } from '@/config/env';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface TopBarProps {
  title: string;
  subtitle?: string;
  onOpenMobileMenu: () => void;
}

export function TopBar({ title, subtitle, onOpenMobileMenu }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-frost-border bg-frost-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-lg border border-frost-border bg-frost-surface p-2 text-frost-muted hover:border-frost-border-strong hover:text-frost-text lg:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight text-frost-text sm:text-lg">
              {title}
            </h1>
            {subtitle ? (
              <p className="truncate text-xs text-frost-muted">{subtitle}</p>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <StatusBadge
            tone="neutral"
            icon={<Clock className="h-3 w-3" />}
            className="hidden sm:inline-flex"
          >
            {RESEARCH_COVERAGE.timezoneLabel}
          </StatusBadge>
          <StatusBadge tone="experimental">v1.0.0-experimental</StatusBadge>
        </div>
      </div>
    </header>
  );
}
