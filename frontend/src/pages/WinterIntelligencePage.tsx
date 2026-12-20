import { useState } from 'react';
import { Link } from 'react-router-dom';

import { AppShell } from '@/components/layout/AppShell';

import { RESEARCH_ROUTES } from '@/config/brand';

import {
  WINTER_REGIONS,
  WINTER_RESEARCH_SOURCE,
} from '@/config/winterResearch';

import { WINTER_EXPANSION } from
  '@/data/winterExpansion.generated';

import { WinterModelComparison } from
  '@/components/research/WinterModelComparison';
import { TableScrollArea } from '@/components/ui/TableScrollArea';

type CityResult =
  (typeof WINTER_EXPANSION.cities)[number];

const evaluatedByCity = new Map<string, CityResult>(
  WINTER_EXPANSION.cities.map(item => [item.city, item])
);
const stationByCity = new Map(
  WINTER_EXPANSION.stations.map(item => [item.city, item])
);

const cities = WINTER_REGIONS.flatMap(region =>
  region.cities.map(city => ({
    city,
    region: region.name,
    result: evaluatedByCity.get(city),
    station: stationByCity.get(city),
  }))
);

const number = (value: number) =>
  value.toLocaleString('en-IN');

const panel =
  'rounded-xl border border-frost-border bg-frost-surface p-5';

export function WinterIntelligencePage() {

  const [region, setRegion] = useState('All regions');





  const evaluated = cities.filter(city => city.result);
  const stationFrequencies = WINTER_EXPANSION.stations.map(station => {
    const location = cities.find(item => item.city === station.city);
    return {
      ...station,
      region: location?.region ?? '—',
      observedRate:
        station.cleaned_observations > 0
          ? station.low_visibility_observations_below_1000m / station.cleaned_observations
          : null,
    };
  });
  const all2025 = WINTER_EXPANSION.comparisons.find(
    item => item.scope === 'all_15' && item.season === 'all_2025'
  );
  const janFeb2025 = WINTER_EXPANSION.comparisons.find(
    item => item.scope === 'all_15' && item.season === 'jan_feb'
  );



  const samples = WINTER_EXPANSION.cities.reduce(
    (sum, item) => sum + item.expanded.samples, 0
  );

  const selectedRegion = WINTER_REGIONS.find(
    item => item.name === region
  );

  const filtered = cities.filter(item => {

    const matchesRegion =
      region === 'All regions' || item.region === region;

    return matchesRegion;
  }).map(item => ({
    ...item,
    metrics: item.result?.expanded,
  }));

  return (
    <AppShell
      title="Winter Intelligence"
      subtitle="Indian winter visibility research"
    >

      <section className={panel}>
        <h2 className="text-2xl font-semibold">
          India's winter visibility landscape
        </h2>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-frost-muted">
          Explore FrostRoute's historical evaluation coverage
          and completed geographical expansion experiments.
          Our focus is low visibility associated with winter
          atmospheric conditions.
        </p>
      </section>

      <section
        aria-label="Research coverage"
        className="grid grid-cols-2 gap-4 xl:grid-cols-4"
      >
        {[
          ['Station cities evaluated', evaluated.length],
          ['Cleaned observations', WINTER_EXPANSION.dataset.combinedRows],
          ['Research regions', WINTER_REGIONS.length],
          ['Historical test samples', samples],
        ].map(([label, value]) => (
          <div key={label} className={panel}>
            <p className="text-sm text-frost-muted">
              {label}
            </p>

            <p className="mt-3 text-3xl font-semibold text-frost-accent">
              {number(Number(value))}
            </p>
          </div>
        ))}
      </section>

      <section className={panel}>
        <h2 className="text-lg font-semibold">Observed low-visibility frequency</h2>
        <p className="mt-2 text-xs leading-relaxed text-frost-muted">
          Frequency is the count of quality-screened station observations below 1,000 m divided
          by cleaned observations. These are station-record rates, not city-wide fog prevalence;
          reporting frequency and record counts differ by station.
        </p>
        {all2025 && janFeb2025 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[janFeb2025, all2025].map(item => (
              <div key={item.season} className="rounded-lg border border-frost-border p-4">
                <p className="text-xs text-frost-muted">
                  {item.season === 'jan_feb' ? 'Jan–Feb 2025 winter subset' : 'Partial 2025 test period'}
                </p>
                <p className="mt-1 text-lg font-semibold text-frost-accent">
                  {((item.positiveCases / item.samples) * 100).toFixed(1)}%
                </p>
                <p className="text-[11px] text-frost-subtle">
                  {number(item.positiveCases)} below 1,000 m / {number(item.samples)} evaluated
                  observations
                </p>
              </div>
            ))}
          </div>
        ) : null}
        <TableScrollArea label="Observed low-visibility frequency by research station" className="mt-4">
          <table className="w-full min-w-[36rem] text-left text-xs">
            <caption className="sr-only">
              Observed low-visibility frequency by research station
            </caption>
            <thead className="border-b border-frost-border text-frost-muted">
              <tr>
                <th scope="col" className="p-2">Station</th>
                <th scope="col" className="p-2">Region</th>
                <th scope="col" className="p-2 text-right">Below 1,000 m</th>
                <th scope="col" className="p-2 text-right">Cleaned observations</th>
                <th scope="col" className="p-2 text-right">Observed rate</th>
              </tr>
            </thead>
            <tbody>
              {stationFrequencies.map(station => (
                <tr key={station.station} className="border-b border-frost-border/70">
                  <th scope="row" className="p-2 font-medium">{station.city}</th>
                  <td className="p-2 text-frost-muted">{station.region}</td>
                  <td className="p-2 text-right tabular-nums">
                    {number(station.low_visibility_observations_below_1000m)}
                  </td>
                  <td className="p-2 text-right tabular-nums">
                    {number(station.cleaned_observations)}
                  </td>
                  <td className="p-2 text-right tabular-nums">
                    {station.observedRate === null ? '—' : `${(station.observedRate * 100).toFixed(1)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScrollArea>
        <p className="mt-3 text-[11px] text-frost-subtle">
          2025 covers January 1–August 24 and overlaps the Jan–Feb subset. Rates describe the
          analyzed station observations only; they do not imply causal or city-level prevalence.
        </p>
      </section>


      <section className={panel}>

        <h2 className="text-lg font-semibold">
          Regional research coverage
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

          {WINTER_REGIONS.map(item => (

            <button
              key={item.name}
              type="button"
              aria-pressed={region === item.name}
              onClick={() => setRegion(item.name)}
              className={[
                'rounded-lg border p-4 text-left transition-colors',
                region === item.name
                  ? 'border-frost-accent bg-frost-accent/15'
                  : 'border-frost-border hover:bg-frost-elevated',
              ].join(' ')}
            >
              <p className="font-semibold">
                {item.name}
              </p>

              <p className="mt-2 text-xs text-frost-muted">
                {item.cities.length} research locations
              </p>
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-lg border border-frost-border p-4">
          <p className="font-semibold text-frost-accent">
            {selectedRegion?.name ?? 'Regional research focus'}
          </p>

          <p className="mt-2 text-sm text-frost-muted">
            {selectedRegion?.description ??
              'Select a region to explore its research locations and context.'}
          </p>
        </div>

        <a
          className="mt-4 inline-block text-sm text-frost-accent underline"
          href={WINTER_RESEARCH_SOURCE}
          target="_blank"
          rel="noreferrer"
        >
          Source: IMD fog forecasting methodology
        </a>

      </section>

      <section className={panel}>
        <h2 className="text-lg font-semibold">
          Station-city research register
        </h2>

        <div className="my-5 flex flex-wrap gap-3">

          <select
            aria-label="Filter by region"
            value={region}
            onChange={event => setRegion(event.target.value)}
            className="rounded-lg border border-frost-border bg-frost-bg p-2"
          >
            <option>All regions</option>

            {WINTER_REGIONS.map(item => (
              <option key={item.name}>{item.name}</option>
            ))}
          </select>




        </div>

        <TableScrollArea label="City-wise evaluation">
          <table
            aria-label="City-wise evaluation"
            className="w-full whitespace-nowrap text-left text-sm"
          >
            <thead className="border-b border-frost-border text-frost-muted">
              <tr>
                {[
                  'Station city', 'Region', 'Station ID',
                  'Cleaned observations', 'Cleaned <1,000 m',
                  '2025 test samples', 'Test positives', 'MAE (m)', 'F1', 'Recall',
                ].map(label => (
                  <th key={label} scope="col" className="p-3">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.map(item => (
                <tr
                  key={item.city}
                  className="border-b border-frost-border hover:bg-frost-elevated/60"
                >
                  <td className="p-3 font-medium">{item.city}</td>
                  <td className="p-3">{item.region}</td>
                  <td className="p-3 font-mono">{item.station?.station ?? '—'}</td>
                  <td className="p-3">
                    {item.station ? number(item.station.cleaned_observations) : '—'}
                  </td>
                  <td className="p-3">
                    {item.station
                      ? number(item.station.low_visibility_observations_below_1000m)
                      : '—'}
                  </td>

                  <td className="p-3">
                    {item.metrics
                      ? number(item.metrics.samples)
                      : '—'}
                  </td>

                  <td className="p-3">
                    {item.metrics
                      ? number(item.metrics.positiveCases)
                      : '—'}
                  </td>

                  <td className="p-3">
                    {item.metrics?.mae.toFixed(1) ?? '—'}
                  </td>

                  <td className="p-3">
                    {item.metrics?.f1.toFixed(3) ?? '—'}
                  </td>

                  <td className="p-3">
                    {item.metrics?.recall.toFixed(3) ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScrollArea>

        {!filtered.length && (
          <p className="py-5 text-sm text-frost-muted">
            No locations match the selected filters.
          </p>
        )}

        <p className="mt-4 text-xs leading-relaxed text-frost-muted">
          Station metrics are derived from the combined dataset and 2025 independent historical
          test reports. A single NOAA station is not a city-wide sample; station frequency is
          unequal. These findings do not establish road-level forecast accuracy or causal effects.
        </p>

      </section>

      <section className={panel}>
        <h2 className="text-lg font-semibold">
          Continue exploring the research
        </h2>

        <div className="mt-4 flex flex-wrap gap-4">

          <Link
            to={RESEARCH_ROUTES.mlLab}
            className="text-sm text-frost-accent underline"
          >
            ML Laboratory
          </Link>

          <Link
            to={RESEARCH_ROUTES.data}
            className="text-sm text-frost-accent underline"
          >
            Historical data
          </Link>

          <Link
            to={RESEARCH_ROUTES.methodology}
            className="text-sm text-frost-accent underline"
          >
            Research methodology
          </Link>

        </div>
      </section>

      <details className="rounded-xl border border-frost-border p-4">
        <summary className="cursor-pointer font-semibold text-frost-accent">
          Historical model comparison
        </summary>

        <div className="mt-4">
          <WinterModelComparison />
        </div>
      </details>

    </AppShell>
  );
}
