import { useState } from 'react';
import { Link } from 'react-router-dom';

import { AppShell } from '@/components/layout/AppShell';

import { RESEARCH_ROUTES } from '@/config/brand';

import {
  WINTER_REGIONS,
  WINTER_RESEARCH_SOURCE,
} from '@/config/winterResearch';

import {
  WINTER_BASELINE,
} from '@/data/winterResearch.generated';

type Metrics = (typeof WINTER_BASELINE)[number];

const baseline = new Map<string, Metrics>(
  WINTER_BASELINE.map(item => [item.city, item])
);

const cities = WINTER_REGIONS.flatMap(region =>
  region.cities.map(city => ({
    city,
    region: region.name,
    metrics: baseline.get(city),
  }))
);

const number = (value: number) =>
  value.toLocaleString('en-IN');

const panel =
  'rounded-xl border border-frost-border bg-frost-surface p-5';

export function WinterIntelligencePage() {

  const [region, setRegion] = useState('All regions');

  const [status, setStatus] = useState('All locations');

  const evaluated = cities.filter(city => city.metrics);

  const candidates = cities.filter(city => !city.metrics);

  const samples = WINTER_BASELINE.reduce(
    (sum, item) => sum + item.samples, 0
  );

  const selectedRegion = WINTER_REGIONS.find(
    item => item.name === region
  );

  const filtered = cities.filter(item => {

    const matchesRegion =
      region === 'All regions' || item.region === region;

    const matchesStatus =
      status === 'All locations' ||
      (status === 'Evaluated' && Boolean(item.metrics)) ||
      (status === 'Candidates' && !item.metrics);

    return matchesRegion && matchesStatus;
  });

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
          and proposed geographical research expansion.
          Our focus is low visibility associated with winter
          atmospheric conditions.
        </p>
      </section>

      <section
        aria-label="Research coverage"
        className="grid grid-cols-2 gap-4 xl:grid-cols-4"
      >
        {[
          ['Evaluated cities', evaluated.length],
          ['Candidate cities', candidates.length],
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
          Pilot-city research register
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

          <select
            aria-label="Filter by evaluation status"
            value={status}
            onChange={event => setStatus(event.target.value)}
            className="rounded-lg border border-frost-border bg-frost-bg p-2"
          >
            <option>All locations</option>
            <option>Evaluated</option>
            <option>Candidates</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="border-b border-frost-border text-frost-muted">
              <tr>
                {[
                  'City', 'Region', 'Status',
                  'Test samples', 'MAE (m)', 'F1', 'Recall',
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

                  <td className="p-3">
                    <span className={
                      item.metrics
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }>
                      {item.metrics ? 'Evaluated' : 'Candidate'}
                    </span>
                  </td>

                  <td className="p-3">
                    {item.metrics
                      ? number(item.metrics.samples)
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
        </div>

        {!filtered.length && (
          <p className="py-5 text-sm text-frost-muted">
            No locations match the selected filters.
          </p>
        )}

        <p className="mt-4 text-xs leading-relaxed text-frost-muted">
          Metrics are derived from existing historical test reports.
          Candidate cities have not yet been evaluated.
          These results do not establish road-level forecast accuracy.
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

    </AppShell>
  );
}
