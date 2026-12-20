import { useState, type ReactNode } from 'react';
import { DisclaimerBanner } from './DisclaimerBanner';
import { SidebarNav } from './SidebarNav';
import { TopBar } from './TopBar';

interface AppShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AppShell({ title, subtitle, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-frost-bg text-frost-text">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <SidebarNav
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          title={title}
          subtitle={subtitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <DisclaimerBanner />

        <main id="main-content" className="min-w-0 flex-1 px-4 py-6 sm:px-6">
          <div className="mx-auto min-w-0 max-w-7xl space-y-6">{children}</div>
        </main>

        <footer className="border-t border-frost-border bg-frost-bg px-4 py-4 text-xs text-frost-subtle sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p>
              FrostRoute experimental prototype · Sources: NOAA Global Hourly, Open-Meteo,
              OpenStreetMap / Nominatim, OSRM.
            </p>
            <p className="sm:text-right">Not validated for forecast inputs or road-level safety.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
