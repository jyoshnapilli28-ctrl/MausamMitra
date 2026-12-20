import { useState } from 'react';

import { WINTER_REGRESSORS } from
  '@/data/winterRegressors.generated';
import { TableScrollArea } from '@/components/ui/TableScrollArea';

const LABELS: Record<string, string> = {
  dummy: 'Dummy Regressor',
  linear_regression: 'Linear Regression',
  random_forest: 'Random Forest Regressor',
  hist_gradient_boosting: 'HistGradientBoosting Regressor',
};

const format = (value: number | null, digits = 2) =>
  value == null ? '—' : value.toFixed(digits);

export function WinterRegressionBenchmark() {

  const [split, setSplit] = useState('validation');
  const [scope, setScope] = useState('all_15');
  const [season, setSeason] = useState('all_2025');

  const validation = split === 'validation';

  const selectedModel =
    WINTER_REGRESSORS.selection.selected_model;

  const rows = WINTER_REGRESSORS.validation.map(row => {

    const baseline = WINTER_REGRESSORS.test.find(
      item =>
        item.model === row.model &&
        item.experiment === 'baseline_5' &&
        item.scope === scope &&
        item.season === season
    );

    const expanded = WINTER_REGRESSORS.test.find(
      item =>
        item.model === row.model &&
        item.experiment === 'expanded_15' &&
        item.scope === scope &&
        item.season === season
    );

    return { row, baseline, expanded };

  });

  const samples = validation
    ? WINTER_REGRESSORS.validation[0].validation_samples
    : rows[0]?.expanded?.samples;

  return (
    <section
      aria-label="Expanded regression benchmark"
      className="rounded-xl border border-frost-border bg-frost-surface p-5"
    >
      <h2 className="text-xl font-semibold">
        Expanded 15-city Regression Benchmark
      </h2>

      <p className="mt-2 text-sm text-frost-muted">
        Compare all four regression algorithms using the
        expanded historical dataset. Original model results
        remain available for comparative analysis.
      </p>

      <div className="my-5 flex flex-wrap gap-3">

        <select
          aria-label="Benchmark dataset"
          value={split}
          onChange={event => setSplit(event.target.value)}
          className="rounded-lg border border-frost-border bg-frost-bg p-2"
        >
          <option value="validation">2024 Validation</option>
          <option value="test">2025 Test</option>
        </select>

        {!validation && (
          <>
            <select
              aria-label="Benchmark cohort"
              value={scope}
              onChange={event => setScope(event.target.value)}
              className="rounded-lg border border-frost-border bg-frost-bg p-2"
            >
              <option value="all_15">All 15 cities</option>
              <option value="original_5">Original 5 cities</option>
              <option value="additional_10">Additional 10 cities</option>
            </select>

            <select
              aria-label="Benchmark season"
              value={season}
              onChange={event => setSeason(event.target.value)}
              className="rounded-lg border border-frost-border bg-frost-bg p-2"
            >
              <option value="all_2025">2025 through August 24</option>
              <option value="jan_feb">January–February 2025</option>
            </select>
          </>
        )}

      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-frost-border p-4">
          <p className="text-xs text-frost-muted">
            Selected observations
          </p>
          <p className="mt-2 text-2xl font-semibold text-frost-accent">
            {samples?.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-lg border border-frost-border p-4">
          <p className="text-xs text-frost-muted">
            Validation-selected model
          </p>
          <p className="mt-2 font-semibold text-frost-accent">
            {LABELS[selectedModel]}
          </p>
          <p className="mt-1 text-xs text-frost-muted">
            Selection criterion: minimum 2024 validation MAE
          </p>
        </div>
      </div>

      <TableScrollArea label="Expanded regression metrics" className="mt-5">
        <table
          aria-label="Expanded regression metrics"
          className="w-full whitespace-nowrap text-left text-sm"
        >
          <thead className="border-b border-frost-border text-frost-muted">
            <tr>
              <th scope="col" className="p-3">Model</th>

              {!validation && (
                <th scope="col" className="p-3">Original MAE (m)</th>
              )}

              <th scope="col" className="p-3">Expanded MAE (m)</th>
              <th scope="col" className="p-3">RMSE (m)</th>
              <th scope="col" className="p-3">R²</th>
              <th scope="col" className="p-3">Low-visibility MAE (m)</th>
              <th scope="col" className="p-3">Regression-derived F1</th>

              {validation && (
                <th scope="col" className="p-3">Training seconds</th>
              )}
            </tr>
          </thead>

          <tbody>
            {rows.map(({ row, baseline, expanded }) => {

              const metrics = validation ? row : expanded;

              if (!metrics) return null;

              return (
                <tr
                  key={row.model}
                  className="border-b border-frost-border"
                >
                  <td className="p-3 font-medium">
                    {LABELS[row.model]}
                  </td>

                  {!validation && (
                    <td className="p-3">
                      {format(baseline?.mae ?? null)}
                    </td>
                  )}

                  <td className="p-3">
                    {format(metrics.mae)}
                  </td>

                  <td className="p-3">{format(metrics.rmse)}</td>

                  <td className="p-3">
                    {format(metrics.r2, 3)}
                  </td>

                  <td className="p-3">
                    {format(metrics.low_visibility_mae)}
                  </td>

                  <td className="p-3">
                    {format(metrics.low_visibility_f1, 3)}
                  </td>

                  {validation && (
                    <td className="p-3">
                      {format(row.training_seconds)}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableScrollArea>

      <p className="mt-4 text-xs leading-relaxed text-frost-muted">
        RMSE, R² and low-visibility metrics refer to the expanded
        regressors. Regression-derived F1 uses predicted visibility
        below 1,000 m and is distinct from the dedicated classifier.
        Training times are measurements from the development machine.
        Test results were not used to change the model selection.
      </p>
    </section>
  );
}
