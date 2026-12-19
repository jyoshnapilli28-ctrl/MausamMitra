import {
  ArrowRight,
  CloudSun,
  FlaskConical,
  MapPin,
  Route,
  ShieldCheck,
} from 'lucide-react';

import { Link } from 'react-router-dom';
import { ConsumerShell } from '@/components/consumer/ConsumerShell';
import { BRAND, CONSUMER_ROUTES } from '@/config/brand';

const FEATURES = [
  {
    title: 'Journey Planner',
    description:
      'Explore route geometry and weather conditions along your journey.',
    Icon: Route,
    to: CONSUMER_ROUTES.journeyPlanner,
  },
  {
    title: 'Weather Explorer',
    description:
      'Explore weather forecasts for locations across India.',
    Icon: CloudSun,
    to: CONSUMER_ROUTES.weatherExplorer,
  },
  {
    title: 'Research Intelligence',
    description:
      'Discover our machine learning experiments, datasets and spatial analysis.',
    Icon: FlaskConical,
    to: CONSUMER_ROUTES.research,
  },
];

const CITIES = [
  { name: 'New Delhi', region: 'Northern India' },
  { name: 'Mumbai', region: 'Western India' },
  { name: 'Chennai', region: 'Southern India' },
  { name: 'Kolkata', region: 'Eastern India' },
  { name: 'Guwahati', region: 'Northeast India' },
  { name: 'Hyderabad', region: 'Deccan Plateau' },
  { name: 'Visakhapatnam', region: 'Eastern Coast' },
  { name: 'Bengaluru', region: 'Southern Plateau' },
];

export function HomePage() {
  return (
    <ConsumerShell>

      {/* Hero section */}
      <section className="overflow-hidden bg-[#142D4E] text-white">
        <div className="mm-container grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              Weather intelligence for Bharat
            </p>

            <h1 className="mt-5 text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
              Every journey.
              <br />
              Every season.
              <br />
              <span className="text-amber-300">Bharat.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-200">
              {BRAND.description} Discover weather forecasts,
              explore journey conditions and understand
              the science behind weather intelligence.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={CONSUMER_ROUTES.journeyPlanner}
                className="mm-button mm-button-primary"
              >
                <Route size={19} aria-hidden="true" />
                Plan your journey
              </Link>

              <Link
                to={CONSUMER_ROUTES.weatherExplorer}
                className="mm-button mm-button-secondary"
              >
                <CloudSun size={19} aria-hidden="true" />
                Explore weather
              </Link>
            </div>
          </div>

          <div
            className="flex min-h-[280px] items-center justify-center rounded-3xl border border-white/15 bg-white/5"
            aria-hidden="true"
          >
            <div className="flex flex-col items-center gap-5">
              <CloudSun
                size={130}
                strokeWidth={1.2}
                className="text-amber-300"
              />
              <Route
                size={100}
                strokeWidth={1.2}
                className="text-emerald-300"
              />
            </div>
          </div>

        </div>
      </section>

      {/* Product features */}
      <section className="mm-section">
        <div className="mm-container">

          <h2 className="text-3xl font-bold">
            One platform. Every season.
          </h2>

          <p className="mm-muted mt-2">
            Weather information, journey exploration
            and scientific research in one place.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {FEATURES.map(({ title, description, Icon, to }) => (
              <Link
                key={to}
                to={to}
                className="mm-card group block p-6 transition-shadow hover:shadow-lg"
              >
                <div className="inline-flex rounded-xl bg-emerald-50 p-4 text-emerald-800">
                  <Icon size={28} aria-hidden="true" />
                </div>

                <h3 className="mt-5 text-xl font-bold">
                  {title}
                </h3>

                <p className="mm-muted mt-2 text-sm">
                  {description}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
                  Explore
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* City discovery */}
      <section className="mm-section border-y border-slate-200 bg-white">
        <div className="mm-container">

          <h2 className="text-3xl font-bold">
            Explore India's diverse weather
          </h2>

          <p className="mm-muted mt-2">
            Discover locations across different regions.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {CITIES.map((city) => (
              <Link
                key={city.name}
                to={`${CONSUMER_ROUTES.weatherExplorer}?city=${encodeURIComponent(city.name)}`}
                className="mm-card p-5 transition-shadow hover:shadow-lg"
              >
                <MapPin
                  size={22}
                  className="text-emerald-700"
                  aria-hidden="true"
                />

                <h3 className="mt-3 font-bold">
                  {city.name}
                </h3>

                <p className="mm-muted text-sm">
                  {city.region}
                </p>
              </Link>
            ))}
          </div>

          <p className="mm-muted mt-5 text-sm">
            City shortcuts only. No live weather
            readings are displayed in this section yet.
          </p>

        </div>
      </section>

      {/* Research introduction */}
      <section className="mm-section">
        <div className="mm-container">

          <div className="rounded-3xl bg-[#E8F3ED] p-8 md:p-12">

            <FlaskConical
              size={38}
              className="text-emerald-800"
              aria-hidden="true"
            />

            <h2 className="mt-5 text-3xl font-bold">
              Powered by research
            </h2>

            <p className="mm-muted mt-3 max-w-2xl">
              Explore historical weather observations,
              experimental machine learning models,
              spatial analysis and model evaluation.
              Our current research models are based on
              five Northern India weather stations.
            </p>

            <Link
              to={CONSUMER_ROUTES.research}
              className="mm-button mm-button-primary mt-6"
            >
              Explore Research
              <ArrowRight size={18} aria-hidden="true" />
            </Link>

          </div>

        </div>
      </section>

      {/* Responsible use */}
      <section className="mm-container pb-12">
        <div className="mm-card flex items-start gap-4 p-6">

          <ShieldCheck
            size={26}
            className="shrink-0 text-emerald-800"
            aria-hidden="true"
          />

          <div>
            <h2 className="font-bold">
              Transparent weather intelligence
            </h2>

            <p className="mm-muted mt-1 text-sm">
              Forecasts and experimental model estimates
              are informational, not guarantees of travel
              safety. Always follow official advisories
              and local restrictions.
            </p>
          </div>

        </div>
      </section>

    </ConsumerShell>
  );
}
