import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { CONSUMER_ROUTES } from '@/config/brand';

const NAVIGATION = [
  { label: 'Home', to: CONSUMER_ROUTES.home },
  { label: 'Journey Planner', to: CONSUMER_ROUTES.journeyPlanner },
  { label: 'Weather Explorer', to: CONSUMER_ROUTES.weatherExplorer },
  { label: 'Research', to: CONSUMER_ROUTES.research },
];

export function ConsumerHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () =>
      window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mm-container flex min-h-[76px] items-center justify-between gap-4">
        <BrandLogo />

        <nav
          aria-label="Consumer navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAVIGATION.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileOpen}
          aria-controls="consumer-mobile-nav"
          onClick={() => setMobileOpen((value) => !value)}
          className="rounded-lg border border-slate-200 p-3 text-slate-700 lg:hidden"
        >
          {mobileOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="consumer-mobile-nav"
          aria-label="Mobile consumer navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden"
        >
          {NAVIGATION.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 font-medium ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
