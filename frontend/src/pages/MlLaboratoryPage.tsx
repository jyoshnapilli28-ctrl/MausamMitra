import { useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { WinterRegressionBenchmark } from '@/components/research/WinterRegressionBenchmark';
import { CalibrationChart } from '@/components/charts/CalibrationChart';
import { CityMetricsChart } from '@/components/charts/CityMetricsChart';
import { ConfusionMatrix } from '@/components/charts/ConfusionMatrix';
import {
  formatModelName,
  ModelComparisonChart,
} from '@/components/charts/ModelComparisonChart';
import { ThresholdCurveChart } from '@/components/charts/ThresholdCurveChart';
import { PredictionPlayground } from '@/components/ml/PredictionPlayground';
import { AlertBanner } from '@/components/ui/AlertBanner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { MetricCard } from '@/components/ui/MetricCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  REPORT_SNAPSHOT,
  type CalibrationBinRow,
  type CityTestMetricRow,
  type ValidationModelRow,
} from '@/data/reportSnapshot.generated';
import { WINTER_EXPANSION } from '@/data/winterExpansion.generated';
import { WINTER_REGRESSORS } from '@/data/winterRegressors.generated';
import { useBackendStatus } from '@/hooks/useBackendStatus';
import { formatMetric, formatNumber, formatVisibilityMeters } from '@/lib/format';

type EvaluationSubset = 'overall' | 'winter';

export function MlLaboratoryPage() {
  const status = useBackendStatus();
  const [subset, setSubset] = useState<EvaluationSubset>('overall');
  const [cityChartMode, setCityChartMode] = useState<'mae' | 'classification'>('mae');
  const [inspectedThreshold, setInspectedThreshold] = useState<number>(
    REPORT_SNAPSHOT.final_test_metrics.threshold
  );

  const operatingThreshold = REPORT_SNAPSHOT.final_test_metrics.threshold;
  const expandedClassifierValidation = WINTER_REGRESSORS.classifier.validation;
  const expandedClassifierTest = WINTER_REGRESSORS.classifier.test.find(
    (row) =>
      row.model === 'expanded_15' &&
      row.scope === 'all_15' &&
      row.season === 'all_2025'
  );
  const activeMetrics =
    subset === 'overall'
      ? REPORT_SNAPSHOT.final_test_metrics.overall
      : REPORT_SNAPSHOT.final_test_metrics.winter_subset;
  const activeLabel =
    subset === 'overall'
      ? `Overall Independent Test (${REPORT_SNAPSHOT.final_test_metrics.evaluation_period})`
      : `Winter Subset (${REPORT_SNAPSHOT.final_test_metrics.winter_subset_period})`;

  const thresholdRows = REPORT_SNAPSHOT.classifier_threshold_metrics.rows;
  const selectedThresholdRow =
    thresholdRows.find((r) => Math.abs(r.threshold - inspectedThreshold) < 0.001) ??
    thresholdRows[0]!;

  const validationColumns: DataTableColumn<ValidationModelRow>[] = [
    {
      key: 'model',
      header: 'Model',
      render: (r) => <span className="font-medium">{formatModelName(r.model)}</span>,
    },
    {
      key: 'mae',
      header: 'MAE (m)',
      align: 'right',
      numeric: true,
      render: (r) => formatVisibilityMeters(r.mae, 1),
    },
    {
      key: 'rmse',
      header: 'RMSE (m)',
      align: 'right',
      numeric: true,
      render: (r) => formatVisibilityMeters(r.rmse, 1),
    },
    {
      key: 'r2',
      header: 'R²',
      align: 'right',
      numeric: true,
      render: (r) => formatMetric(r.r2, 4),
    },
    {
      key: 'low_vis_mae',
      header: 'Low-Vis MAE (m)',
      align: 'right',
      numeric: true,
      render: (r) => formatVisibilityMeters(r.low_visibility_mae, 1),
    },
    {
      key: 'train_sec',
      header: 'Train Time (s)',
      align: 'right',
      numeric: true,
      render: (r) => formatMetric(r.training_seconds, 2),
    },
  ];

  const calibrationColumns: DataTableColumn<CalibrationBinRow>[] = [
    {
      key: 'score',
      header: 'Mean Predicted Score',
      align: 'right',
      numeric: true,
      render: (r) => formatMetric(r.mean_predicted_score, 6),
    },
    {
      key: 'observed',
      header: 'Observed Positive Fraction',
      align: 'right',
      numeric: true,
      render: (r) => formatMetric(r.observed_positive_fraction, 6),
    },
  ];

  const cityColumns: DataTableColumn<CityTestMetricRow>[] = [
    { key: 'city', header: 'Station City', render: (r) => <span className="font-medium">{r.city}</span> },
    {
      key: 'samples',
      header: 'Samples',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.samples),
    },
    {
      key: 'positives',
      header: 'Positives (<1,000 m)',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.positive_cases),
    },
    {
      key: 'mae',
      header: 'MAE (m)',
      align: 'right',
      numeric: true,
      render: (r) => formatVisibilityMeters(r.mae, 1),
    },
    {
      key: 'r2',
      header: 'R²',
      align: 'right',
      numeric: true,
      render: (r) => formatMetric(r.r2, 4),
    },
    {
      key: 'precision',
      header: 'Precision',
      align: 'right',
      numeric: true,
      render: (r) => formatMetric(r.precision, 4),
    },
    {
      key: 'recall',
      header: 'Recall',
      align: 'right',
      numeric: true,
      render: (r) => formatMetric(r.recall, 4),
    },
    {
      key: 'f1',
      header: 'F1',
      align: 'right',
      numeric: true,
      render: (r) => formatMetric(r.f1, 4),
    },
  ];

  return (
    <AppShell
      title="ML Laboratory"
      subtitle="Historical model evaluation, threshold & calibration analysis, and experimental inference playground"
    >
      <WinterRegressionBenchmark />
      <h2 className="text-lg font-semibold text-frost-muted">Expanded experiment runtime</h2>

      {/* 1. Model Architecture & Live Metadata */}
      <Card>
        <CardHeader className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>
              <span className="inline-flex items-center gap-2">
                <Cpu className="h-4 w-4 text-frost-accent" aria-hidden="true" />
                Model Architecture & Live Metadata
              </span>
            </CardTitle>
            <CardDescription>
              Live metadata fetched from <span className="font-mono">GET /api/v1/model/info</span>.
              Historical evaluation reports below remain visible even if the backend is offline.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge
              tone={
                status.modelReadiness === 'ready'
                  ? 'healthy'
                  : status.modelReadiness === 'checking'
                    ? 'info'
                    : 'warning'
              }
            >
              {status.modelReadiness === 'ready'
                ? 'Live Metadata Available'
                : status.modelReadiness === 'checking'
                  ? 'Checking Metadata…'
                  : 'Metadata Offline'}
            </StatusBadge>
            <button
              type="button"
              onClick={() => void status.refetchAll()}
              disabled={status.isFetching}
              className="inline-flex items-center gap-1 rounded-md border border-frost-border-strong bg-frost-elevated px-2.5 py-1 text-xs font-medium text-frost-text hover:border-frost-accent disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3 w-3 ${status.isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {status.modelReadiness === 'checking' ? (
            <LoadingSpinner size="sm" label="Loading live model metadata…" />
          ) : null}

          {status.modelError ? (
            <AlertBanner
              variant="warning"
              title="Live model metadata unavailable"
              requestId={status.modelError.requestId}
            >
              <p>
                {status.modelError.message} Showing verified historical evaluation snapshots from{' '}
                <span className="font-mono">reports/metrics/</span> below.
              </p>
            </AlertBanner>
          ) : null}

          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-frost-border bg-frost-bg/50 p-3">
              <p className="text-frost-subtle">Regression Model</p>
              <p className="mt-1 font-mono font-semibold text-frost-text">
                {status.modelInfo?.regression_model ?? 'HistGradientBoostingRegressor'}
              </p>
            </div>
            <div className="rounded-lg border border-frost-border bg-frost-bg/50 p-3">
              <p className="text-frost-subtle">Classification Model</p>
              <p className="mt-1 font-mono font-semibold text-frost-text">
                {status.modelInfo?.classification_model ?? 'HistGradientBoostingClassifier'}
              </p>
            </div>
            <div className="rounded-lg border border-frost-border bg-frost-bg/50 p-3">
              <p className="text-frost-subtle">Model Version & Threshold</p>
              <p className="frost-num mt-1 font-mono font-semibold text-frost-text">
                {status.modelInfo?.model_version ?? WINTER_EXPANSION.model.experimentId} ·{' '}
                {formatMetric(
                  status.modelInfo?.classification_threshold ??
                    WINTER_EXPANSION.model.classificationThreshold,
                  2
                )}
              </p>
            </div>
            <div className="rounded-lg border border-frost-border bg-frost-bg/50 p-3">
              <p className="text-frost-subtle">Validation Flags</p>
              <p className="mt-1 font-mono text-frost-warn">
                forecast: {String(status.modelInfo?.forecast_validated ?? false)} · road:{' '}
                {String(status.modelInfo?.road_level_validated ?? false)}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-frost-border bg-frost-bg/40 p-3 text-xs text-frost-muted">
            <p>
              <strong className="text-frost-text">Periods:</strong> Train{' '}
              {(status.modelInfo?.training_years ?? WINTER_EXPANSION.trainingYears).join(', ')}{' '}
              · Validation {status.modelInfo?.validation_year ?? WINTER_EXPANSION.validationYear}{' '}
              · Independent Test 2025-01-01 through 2025-08-24 (partial year)
            </p>
            <p className="mt-1.5">
              <strong className="text-frost-text">
                Features ({status.modelInfo?.feature_count ?? 11}):
              </strong>{' '}
              <span className="font-mono text-[11px] text-frost-accent-alt">
                {(status.modelInfo?.features ?? WINTER_EXPANSION.features).join(', ')}
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dedicated Expanded Low-Visibility Classifier</CardTitle>
          <CardDescription>
            Independent binary classifier for visibility below 1,000 m, separate from the
            regression-derived threshold metrics shown in the historical benchmark.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Operating threshold"
              value={formatMetric(expandedClassifierValidation.threshold, 2)}
              detail="Selected on 2024 validation data"
              provenance="historical"
            />
            <MetricCard
              label="2024 validation ROC-AUC"
              value={formatMetric(expandedClassifierValidation.roc_auc, 4)}
              detail="Ranking metric, not accuracy"
              provenance="historical"
            />
            <MetricCard
              label="2024 validation recall"
              value={formatMetric(expandedClassifierValidation.recall, 4)}
              detail="Dedicated classifier"
              provenance="historical"
            />
            <MetricCard
              label="2024 validation F1"
              value={formatMetric(expandedClassifierValidation.f1, 4)}
              detail="At the recorded threshold"
              provenance="historical"
            />
          </div>

          {expandedClassifierTest ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MetricCard
                  label="Independent test samples"
                  value={formatNumber(expandedClassifierTest.samples)}
                  detail="2025 through August 24"
                  provenance="historical"
                />
                <MetricCard
                  label="Test positives"
                  value={formatNumber(expandedClassifierTest.positive_cases)}
                  detail="Observed visibility below 1,000 m"
                  provenance="historical"
                />
                <MetricCard
                  label="Test ROC-AUC"
                  value={formatMetric(expandedClassifierTest.roc_auc, 4)}
                  detail="Ranking metric, not accuracy"
                  provenance="historical"
                />
                <MetricCard
                  label="Test Brier score"
                  value={formatMetric(expandedClassifierTest.brier_score, 4)}
                  detail="Scores are not calibrated probabilities"
                  provenance="historical"
                />
              </div>
              <ConfusionMatrix
                truePositives={expandedClassifierTest.true_positives}
                trueNegatives={expandedClassifierTest.true_negatives}
                falsePositives={expandedClassifierTest.false_positives}
                falseNegatives={expandedClassifierTest.false_negatives}
                subsetLabel="Expanded 15-station independent test"
              />
            </>
          ) : (
            <AlertBanner variant="warning" title="Expanded classifier test metrics unavailable">
              The generated research manifest does not include all-15-station 2025 classifier
              metrics. No test results are substituted.
            </AlertBanner>
          )}

          <p className="text-xs leading-relaxed text-frost-muted">
            The independent 2025 test is partial-year station data, not forecast validation. The
            threshold is an experimental operating point and classifier scores are not event,
            accident, or travel-risk probabilities.
          </p>
        </CardContent>
      </Card>

      <details className="rounded-xl border border-frost-border p-4">
        <summary className="cursor-pointer font-semibold text-frost-accent">
          Historical five-station model diagnostics and threshold analysis
        </summary>
        <div className="mt-4 space-y-5">
      {/* 2. Regression Model Evaluation */}
      <Card>
        <CardHeader>
          <CardTitle>Historical Regression Evaluation (2024 Validation vs 2025 Test)</CardTitle>
          <CardDescription>
            All four candidate regressors were evaluated on the 2024 validation year (
            <span className="font-mono">validation_metrics.csv</span>). Only the selected{' '}
            <span className="font-mono">HistGradientBoostingRegressor</span> is reported in the
            2025 independent historical test (<span className="font-mono">final_test_metrics.json</span>).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <ModelComparisonChart models={REPORT_SNAPSHOT.validation_metrics.models} />
          <DataTable
            caption="2024 validation metrics across four candidate regression models"
            columns={validationColumns}
            rows={REPORT_SNAPSHOT.validation_metrics.models}
            rowKey={(r) => r.model}
          />
          <div className="grid grid-cols-1 gap-3 text-xs text-frost-muted md:grid-cols-3">
            <div className="rounded-lg border border-frost-border bg-frost-bg/40 p-3">
              <p className="font-semibold text-frost-text">MAE (Mean Absolute Error)</p>
              <p className="mt-1">Average magnitude of visibility prediction errors in meters.</p>
            </div>
            <div className="rounded-lg border border-frost-border bg-frost-bg/40 p-3">
              <p className="font-semibold text-frost-text">RMSE (Root Mean Squared Error)</p>
              <p className="mt-1">Penalizes larger visibility errors more strongly than MAE.</p>
            </div>
            <div className="rounded-lg border border-frost-border bg-frost-bg/40 p-3">
              <p className="font-semibold text-frost-text">R² (Coefficient of Determination)</p>
              <p className="mt-1">
                Fraction of visibility variance explained relative to predicting the mean.
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-frost-accent/35 bg-frost-accent/10 p-3.5 text-xs text-sky-100">
            <strong>2025 Independent Test (selected HistGradientBoostingRegressor only):</strong>{' '}
            MAE {formatVisibilityMeters(REPORT_SNAPSHOT.final_test_metrics.overall.mae, 1)}, RMSE{' '}
            {formatVisibilityMeters(REPORT_SNAPSHOT.final_test_metrics.overall.rmse, 1)}, R²{' '}
            {formatMetric(REPORT_SNAPSHOT.final_test_metrics.overall.r2, 4)}, Low-Visibility MAE{' '}
            {formatVisibilityMeters(
              REPORT_SNAPSHOT.final_test_metrics.overall.low_visibility_mae,
              1
            )}{' '}
            (n = {formatNumber(REPORT_SNAPSHOT.final_test_metrics.overall.samples)}).
          </div>
        </CardContent>
      </Card>

      {/* 3. Classification Evaluation & 4. Confusion Matrix */}
      <Card>
        <CardHeader className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Historical Classification Evaluation (&lt;1,000 m Target)</CardTitle>
            <CardDescription>{activeLabel} · Threshold {formatMetric(operatingThreshold, 2)}</CardDescription>
          </div>
          <div
            role="group"
            aria-label="Evaluation subset selector"
            className="inline-flex rounded-lg border border-frost-border bg-frost-bg p-1 text-xs"
          >
            <button
              type="button"
              onClick={() => setSubset('overall')}
              aria-pressed={subset === 'overall'}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                subset === 'overall'
                  ? 'bg-frost-accent text-frost-bg'
                  : 'text-frost-muted hover:text-frost-text'
              }`}
            >
              Overall 2025
            </button>
            <button
              type="button"
              onClick={() => setSubset('winter')}
              aria-pressed={subset === 'winter'}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                subset === 'winter'
                  ? 'bg-frost-accent text-frost-bg'
                  : 'text-frost-muted hover:text-frost-text'
              }`}
            >
              Winter (Jan–Feb 2025)
            </button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricCard
              label="Sample Count"
              value={formatNumber(activeMetrics.samples)}
              provenance="historical"
            />
            <MetricCard
              label="Positive Cases (<1,000 m)"
              value={formatNumber(activeMetrics.positive_cases)}
              provenance="historical"
            />
            <MetricCard
              label="Precision"
              value={formatMetric(activeMetrics.precision, 4)}
              detail="Flagged rows truly <1,000 m"
              provenance="historical"
            />
            <MetricCard
              label="Recall"
              value={formatMetric(activeMetrics.recall, 4)}
              detail="Not live forecast accuracy"
              provenance="historical"
            />
            <MetricCard
              label="F1 Score"
              value={formatMetric(activeMetrics.f1, 4)}
              provenance="historical"
            />
            <MetricCard
              label="ROC-AUC"
              value={formatMetric(activeMetrics.roc_auc, 4)}
              detail="Ranking metric (not accuracy)"
              provenance="historical"
            />
            <MetricCard
              label="Average Precision"
              value={formatMetric(activeMetrics.average_precision, 4)}
              provenance="historical"
            />
            <MetricCard
              label="Brier Score"
              value={formatMetric(activeMetrics.brier_score, 4)}
              detail="Lower is better on historical data"
              provenance="historical"
            />
          </div>

          <ConfusionMatrix
            truePositives={activeMetrics.true_positives}
            trueNegatives={activeMetrics.true_negatives}
            falsePositives={activeMetrics.false_positives}
            falseNegatives={activeMetrics.false_negatives}
            subsetLabel={subset === 'overall' ? 'Overall 2025' : 'Winter (Jan–Feb 2025)'}
          />

          <p className="text-xs leading-relaxed text-frost-muted">
            <strong className="text-frost-text">Metric distinction:</strong> Precision measures
            the share of flagged observations that were actually below 1,000 m; recall measures the
            share of actual low-visibility observations that were flagged; ROC-AUC measures ranking
            separation across all thresholds and is <strong>not</strong> classification accuracy.
          </p>
        </CardContent>
      </Card>

      {/* 5. Threshold Analysis */}
      <Card>
        <CardHeader className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-frost-accent-alt" aria-hidden="true" />
                Historical Threshold Analysis (2024 Validation Sweep)
              </span>
            </CardTitle>
            <CardDescription>
              Source: <span className="font-mono">classifier_threshold_metrics.csv</span>. The
              experimental operating threshold of <span className="font-mono">0.10</span> was chosen
              from 2024 validation results to prioritize recall — it is not a safety threshold.
            </CardDescription>
          </div>
          <StatusBadge tone="warning">Historical Inspection Only</StatusBadge>
        </CardHeader>

        <CardContent className="space-y-4">
          <ThresholdCurveChart
            rows={thresholdRows}
            operatingThreshold={operatingThreshold}
            selectedThreshold={selectedThresholdRow.threshold}
          />

          <div className="rounded-lg border border-frost-border bg-frost-bg/50 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-center gap-3 text-xs font-medium text-frost-text">
                <span>Inspect validation threshold:</span>
                <input
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  value={inspectedThreshold}
                  onChange={(e) => setInspectedThreshold(Number(e.target.value))}
                  aria-label="Inspect historical validation threshold"
                  className="w-40 accent-frost-accent"
                />
                <span className="frost-num font-mono text-frost-accent-alt">
                  {selectedThresholdRow.threshold.toFixed(2)}
                </span>
              </label>
              <span className="text-[11px] text-frost-subtle">
                Does not modify live backend threshold ({operatingThreshold.toFixed(2)}).
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 lg:grid-cols-7">
              <div>
                <p className="text-frost-subtle">Precision</p>
                <p className="frost-num font-mono font-semibold text-frost-text">
                  {formatMetric(selectedThresholdRow.precision, 4)}
                </p>
              </div>
              <div>
                <p className="text-frost-subtle">Recall</p>
                <p className="frost-num font-mono font-semibold text-frost-text">
                  {formatMetric(selectedThresholdRow.recall, 4)}
                </p>
              </div>
              <div>
                <p className="text-frost-subtle">F1</p>
                <p className="frost-num font-mono font-semibold text-frost-text">
                  {formatMetric(selectedThresholdRow.f1, 4)}
                </p>
              </div>
              <div>
                <p className="text-frost-subtle">TP</p>
                <p className="frost-num font-mono font-semibold text-frost-ok">
                  {formatNumber(selectedThresholdRow.true_positives)}
                </p>
              </div>
              <div>
                <p className="text-frost-subtle">TN</p>
                <p className="frost-num font-mono font-semibold text-frost-text">
                  {formatNumber(selectedThresholdRow.true_negatives)}
                </p>
              </div>
              <div>
                <p className="text-frost-subtle">FP</p>
                <p className="frost-num font-mono font-semibold text-frost-warn">
                  {formatNumber(selectedThresholdRow.false_positives)}
                </p>
              </div>
              <div>
                <p className="text-frost-subtle">FN</p>
                <p className="frost-num font-mono font-semibold text-frost-danger">
                  {formatNumber(selectedThresholdRow.false_negatives)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 6. Calibration Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Score Calibration / Reliability Analysis (2025 Test)</CardTitle>
          <CardDescription>
            Source: <span className="font-mono">test_calibration.csv</span>. Bin sample counts and
            confidence intervals are not present in the source report and are omitted rather than
            fabricated.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <CalibrationChart bins={REPORT_SNAPSHOT.test_calibration.bins} />
          <div className="flex items-start gap-2 rounded-lg border border-frost-warn/35 bg-frost-warn/10 px-3.5 py-2.5 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-frost-warn" aria-hidden="true" />
            <p>
              Experimental classifier scores are <strong>not calibrated probabilities</strong>. The
              highest quantile bin shows a mean predicted score of{' '}
              <span className="font-mono">0.4155</span> versus an observed positive fraction of{' '}
              <span className="font-mono">0.5109</span>.
            </p>
          </div>
          <DataTable
            caption="Quantile calibration bins from test_calibration.csv"
            columns={calibrationColumns}
            rows={REPORT_SNAPSHOT.test_calibration.bins}
            rowKey={(r) => r.mean_predicted_score}
          />
        </CardContent>
      </Card>

      {/* 7. Per-City Evaluation */}
      <Card>
        <CardHeader className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Per-City Independent Historical Test Performance (2025)</CardTitle>
            <CardDescription>
              Source: <span className="font-mono">test_metrics_by_city.csv</span>. Station-level
              results do not establish city-wide or road-level forecasting performance.
            </CardDescription>
          </div>
          <div
            role="group"
            aria-label="Per-city chart metric selector"
            className="inline-flex rounded-lg border border-frost-border bg-frost-bg p-1 text-xs"
          >
            <button
              type="button"
              onClick={() => setCityChartMode('mae')}
              aria-pressed={cityChartMode === 'mae'}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                cityChartMode === 'mae'
                  ? 'bg-frost-accent text-frost-bg'
                  : 'text-frost-muted hover:text-frost-text'
              }`}
            >
              MAE
            </button>
            <button
              type="button"
              onClick={() => setCityChartMode('classification')}
              aria-pressed={cityChartMode === 'classification'}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                cityChartMode === 'classification'
                  ? 'bg-frost-accent text-frost-bg'
                  : 'text-frost-muted hover:text-frost-text'
              }`}
            >
              Precision / Recall / F1
            </button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <CityMetricsChart rows={REPORT_SNAPSHOT.test_metrics_by_city.rows} mode={cityChartMode} />
          <DataTable
            caption="Per-city 2025 independent historical test metrics"
            columns={cityColumns}
            rows={REPORT_SNAPSHOT.test_metrics_by_city.rows}
            rowKey={(r) => r.city}
          />
          <p className="text-xs text-frost-muted">
            Note unequal sample sizes: Chandigarh contributes only{' '}
            {formatNumber(
              REPORT_SNAPSHOT.test_metrics_by_city.rows.find((c) => c.city === 'Chandigarh')
                ?.samples
            )}{' '}
            test rows versus 8,683–11,072 rows at the other four airport stations.
          </p>
        </CardContent>
      </Card>

        </div>
      </details>

      <h2 className="text-lg font-semibold text-frost-muted">Experimental inference playground</h2>
      <PredictionPlayground />

      {/* Scientific Limitations */}
      <Card className="border-frost-warn/35">
        <CardHeader>
          <CardTitle>
            <span className="inline-flex items-center gap-2 text-amber-200">
              <ShieldAlert className="h-4 w-4 text-frost-warn" aria-hidden="true" />
              ML Laboratory Scientific Limitations
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 gap-2 text-xs leading-relaxed text-frost-muted sm:grid-cols-2">
            <li>• Historical evaluation metrics reflect past NOAA station records, not live weather forecasts.</li>
            <li>• Synthetic playground inputs are exploratory only and do not represent current observations.</li>
            <li>• Classifier scores are uncalibrated experimental scores, never accident or travel-risk probabilities.</li>
            <li>• Zero experimental flags do not indicate safe travel conditions.</li>
          </ul>
        </CardContent>
      </Card>
    </AppShell>
  );
}
