import { Link } from 'react-router-dom';

import { WINTER_EXPANSION } from
  '@/data/winterExpansion.generated';
import { WINTER_REGRESSORS } from
  '@/data/winterRegressors.generated';

const MODEL_LABELS: Record<string, string> = {
  dummy: 'Dummy Regressor',
  linear_regression: 'Linear Regression',
  random_forest: 'Random Forest Regressor',
  hist_gradient_boosting: 'HistGradientBoosting Regressor',
};

export function UnifiedResearchSummary() {

  const data = WINTER_EXPANSION.dataset;
  const selectedModel = WINTER_REGRESSORS.selection.selected_model;
  const selectedValidation = WINTER_REGRESSORS.validation.find(
    row => row.model === selectedModel
  );
  const selectedTest = WINTER_REGRESSORS.test.find(
    row =>
      row.experiment === 'expanded_15' &&
      row.model === selectedModel &&
      row.scope === 'all_15' &&
      row.season === 'all_2025'
  );

  return (
    <section
      aria-label="Combined research coverage"
      className="rounded-xl border border-frost-border bg-frost-surface p-5"
    >
      <h2 className="text-xl font-semibold">
        FrostRoute — Unified 15-Station Winter Visibility Experiment
      </h2>

      <p className="mt-2 text-sm text-frost-muted">
        NOAA Global Hourly station observations from 2021 through August 24, 2025.
        Chronological split: 2021–2023 training, 2024 validation, and partial-2025
        independent historical test.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          ['Research station cities', data.stations],
          ['Raw observations', data.rawRows],
          ['Cleaned observations', data.combinedRows],
          ['Below 1,000 m', data.lowVisibilityRows],
          ['Training (2021–2023)', data.trainingRows],
          ['Validation (2024)', data.validationRows],
          ['Independent test (partial 2025)', data.testRows],
          ['Jan–Feb 2025 test', data.winterTestRows],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-frost-border p-4"
          >
            <p className="text-sm text-frost-muted">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-frost-accent">
              {Number(value).toLocaleString('en-IN')}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-frost-border bg-frost-bg/45 p-4 text-sm">
        <p className="font-semibold text-frost-text">
          Selected expanded regressor: {MODEL_LABELS[selectedModel] ?? selectedModel}
        </p>
        <p className="mt-1 text-frost-muted">
          Selected by minimum 2024 validation MAE
          {selectedValidation ? ` (${selectedValidation.mae.toFixed(2)} m)` : ''}.
          {selectedTest ? ` Independent partial-2025 test MAE: ${selectedTest.mae.toFixed(2)} m.` : ''}
        </p>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-frost-subtle">
        These are historical station observations, not city-wide exposure measurements. The 2025
        record is incomplete; the model has not been validated against future forecasts or road
        conditions. Reporting volume varies by station.
      </p>

      <Link
        to="/research/winter-intelligence"
        className="mt-4 inline-block text-sm font-medium text-frost-accent underline"
      >
        Explore the combined research findings
      </Link>
    </section>
  );
}
