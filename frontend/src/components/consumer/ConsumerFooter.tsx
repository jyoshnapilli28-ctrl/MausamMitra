import { Link } from 'react-router-dom';
import { BRAND, CONSUMER_ROUTES, RESEARCH_ROUTES } from '@/config/brand';

export function ConsumerFooter() {
  return (
    <footer className="bg-[#142D4E] text-white">
      <div className="mm-container py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

          <section>
            <h2 className="text-xl font-bold">
              {BRAND.name}
            </h2>
            <p className="mt-1 text-sm text-amber-300">
              {BRAND.nativeName}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {BRAND.tagline}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              An India-first weather-aware mobility
              intelligence project.
            </p>
          </section>

          <section>
            <h2 className="font-semibold">Explore</h2>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-300">
              <Link to={CONSUMER_ROUTES.home}>Home</Link>
              <Link to={CONSUMER_ROUTES.journeyPlanner}>
                Journey Planner
              </Link>
              <Link to={CONSUMER_ROUTES.weatherExplorer}>
                Weather Explorer
              </Link>
              <Link to={CONSUMER_ROUTES.research}>
                Research
              </Link>
            </div>
          </section>

          <section>
            <h2 className="font-semibold">Data providers</h2>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-300">
              <a href="https://open-meteo.com/">
                Open-Meteo
              </a>
              <a href="https://www.weatherapi.com/">WeatherAPI.com (fallback)</a>
              <a href="https://www.openstreetmap.org/copyright">
                OpenStreetMap contributors
              </a>
              <a href="https://project-osrm.org/">
                OSRM
              </a>
              <a href="https://www.ncei.noaa.gov/">
                NOAA
              </a>
            </div>
          </section>

          <section>
            <h2 className="font-semibold">Transparency</h2>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-300">
              <Link to={RESEARCH_ROUTES.methodology}>
                Methodology and limitations
              </Link>
              <Link to={RESEARCH_ROUTES.data}>
                Historical data
              </Link>
              <Link to={RESEARCH_ROUTES.mlLab}>
                Model evaluation
              </Link>
            </div>
          </section>

        </div>

        <div className="mt-8 border-t border-white/20 pt-6">
          <p className="text-sm leading-relaxed text-slate-300">
            Weather forecasts and route estimates may be
            incomplete or inaccurate. Experimental ML
            estimates are not travel safety assessments.
            Follow official weather advisories and local
            travel restrictions.
          </p>

          <p className="mt-4 text-xs text-slate-400">
            © {new Date().getFullYear()} {BRAND.name}.
            Educational research and engineering prototype.
          </p>
        </div>
      </div>
    </footer>
  );
}
