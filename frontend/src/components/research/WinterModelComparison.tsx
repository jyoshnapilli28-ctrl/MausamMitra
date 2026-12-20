import { useState } from 'react';

import { WINTER_EXPANSION } from
  '@/data/winterExpansion.generated';
import { TableScrollArea } from '@/components/ui/TableScrollArea';

const number = (value: number) =>
  value.toLocaleString('en-IN');

const decimal = (value: number | null, digits = 3) =>
  value == null ? '—' : value.toFixed(digits);

export function WinterModelComparison() {

  const [scope, setScope] = useState('all_15');
  const [season, setSeason] = useState('all_2025');

  const baseline = WINTER_EXPANSION.comparisons.find(
    row =>
      row.model === 'baseline_5' &&
      row.scope === scope &&
      row.season === season
  );

  const expanded = WINTER_EXPANSION.comparisons.find(
    row =>
      row.model === 'expanded_15' &&
      row.scope === scope &&
      row.season === season
  );

  if (!baseline || !expanded) {
    return null;
  }

  const maeReduction =
    (baseline.mae - expanded.mae) /
    baseline.mae * 100;

  const f1Change =
    (expanded.f1 - baseline.f1) * 100;

  const recallChange =
    (expanded.recall - baseline.recall) * 100;

  const metrics = [
    {
      label: 'MAE (m)',
      baseline: decimal(baseline.mae, 2),
      expanded: decimal(expanded.mae, 2),
    },
    {
      label: 'RMSE (m)',
      baseline: decimal(baseline.rmse, 2),
      expanded: decimal(expanded.rmse, 2),
    },
    {
      label: 'R²',
      baseline: decimal(baseline.r2),
      expanded: decimal(expanded.r2),
    },
    {
      label: 'Classification precision',
      baseline: decimal(baseline.precision),
      expanded: decimal(expanded.precision),
    },
    {
      label: 'Classification recall',
      baseline: decimal(baseline.recall),
      expanded: decimal(expanded.recall),
    },
    {
      label: 'Classification F1',
      baseline: decimal(baseline.f1),
      expanded: decimal(expanded.f1),
    },
    {
      label: 'ROC-AUC',
      baseline: decimal(baseline.rocAuc),
      expanded: decimal(expanded.rocAuc),
    },
    {
      label: 'Brier score',
      baseline: decimal(baseline.brierScore, 4),
      expanded: decimal(expanded.brierScore, 4),
    },
  ];

  return (
    <section
      aria-label="Model comparison"
      className="rounded-xl border border-frost-border bg-frost-surface p-5"
    >
      <h2 className="text-xl font-semibold">
        Comparative research results
      </h2>

      <p className="mt-2 text-sm text-frost-muted">
        Compare the original five-city model with the
        expanded fifteen-city model on identical
        historical test observations.
      </p>

      <div className="my-5 flex flex-wrap gap-3">

        <select
          aria-label="Comparison cohort"
          value={scope}
          onChange={event => setScope(event.target.value)}
          className="rounded-lg border border-frost-border bg-frost-bg p-2"
        >
          <option value="all_15">All 15 cities</option>
          <option value="original_5">Original 5 cities</option>
          <option value="additional_10">Additional 10 cities</option>
        </select>

        <select
          aria-label="Comparison period"
          value={season}
          onChange={event => setSeason(event.target.value)}
          className="rounded-lg border border-frost-border bg-frost-bg p-2"
        >
          <option value="all_2025">2025 through August 24</option>
          <option value="jan_feb">January–February 2025</option>
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Test observations', number(expanded.samples)],
          ['MAE reduction', `${maeReduction.toFixed(2)}%`],
          ['F1 change', `${f1Change.toFixed(2)} pp`],
          ['Recall change', `${recallChange.toFixed(2)} pp`],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-frost-border p-4"
          >
            <p className="text-xs text-frost-muted">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-frost-accent">
              {value}
            </p>
          </div>
        ))}
      </div>

      <TableScrollArea label="Comparative model metrics" className="mt-5">
        <table
          aria-label="Comparative model metrics"
          className="w-full whitespace-nowrap text-left text-sm"
        >
          <thead className="border-b border-frost-border text-frost-muted">
            <tr>
              <th scope="col" className="p-3">Metric</th>
              <th scope="col" className="p-3">Original model</th>
              <th scope="col" className="p-3">Expanded model</th>
            </tr>
          </thead>

          <tbody>
            {metrics.map(metric => (
              <tr
                key={metric.label}
                className="border-b border-frost-border"
              >
                <td className="p-3">{metric.label}</td>
                <td className="p-3">{metric.baseline}</td>
                <td className="p-3 font-medium">{metric.expanded}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScrollArea>

      <p className="mt-4 text-xs text-frost-muted">
        Training: 2021–2023 · Validation: 2024 ·
        Classification threshold: 0.10.
        Changes in F1 and recall are percentage-point differences.
        These experimental results do not establish road-level
        forecast accuracy.
      </p>

    </section>
  );
}
