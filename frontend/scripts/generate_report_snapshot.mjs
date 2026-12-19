import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_REPORTS_DIR = path.resolve(__dirname, '..', '..', 'reports', 'metrics');
const DEFAULT_OUTPUT_FILE = path.resolve(
  __dirname,
  '..',
  'src',
  'data',
  'reportSnapshot.generated.ts'
);

const REQUIRED_FILES = [
  'backend_audit.json',
  'final_test_metrics.json',
  'validation_metrics.csv',
  'classifier_threshold_metrics.csv',
  'test_metrics_by_city.csv',
  'test_calibration.csv',
  'data_quality_summary.csv',
  'download_manifest.csv',
  'feature_correlations.csv',
  'quality_flag_distribution.csv',
];

function readRequiredFile(reportsDir, filename) {
  const fullPath = path.join(reportsDir, filename);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing required report file: ${filename} (expected at ${fullPath})`);
  }
  return fs.readFileSync(fullPath, 'utf8');
}

function parseJsonStrict(content, filename) {
  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (err) {
    throw new Error(`Malformed JSON in ${filename}: ${err.message}`);
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error(`Expected top-level JSON object in ${filename}`);
  }
  return parsed;
}

function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }

  if (inQuotes) {
    throw new Error(`Unclosed quoted field in CSV line: ${line}`);
  }
  fields.push(current);
  return fields;
}

function parseCsv(content, filename, requiredHeaders) {
  const lines = content
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error(`CSV file ${filename} must contain a header row and at least one data row`);
  }

  const headers = parseCsvLine(lines[0]);
  for (const header of requiredHeaders) {
    if (!headers.includes(header)) {
      throw new Error(`Missing required column "${header}" in ${filename}`);
    }
  }

  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i]);
    if (values.length !== headers.length) {
      throw new Error(
        `Column count mismatch in ${filename} line ${i + 1}: expected ${headers.length}, got ${values.length}`
      );
    }
    const row = {};
    for (let j = 0; j < headers.length; j += 1) {
      row[headers[j]] = values[j];
    }
    rows.push(row);
  }
  return { headers, rows };
}

function toFiniteNumber(raw, label) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) {
      throw new Error(`Non-finite numeric value for ${label}`);
    }
    return raw;
  }
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new Error(`Missing numeric value for ${label}`);
  }
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    throw new Error(`Invalid numeric value "${raw}" for ${label}`);
  }
  return num;
}

function requireString(value, label) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Missing or invalid string value for ${label}`);
  }
  return value;
}

function requireBoolean(value, label) {
  if (typeof value !== 'boolean') {
    throw new Error(`Missing or invalid boolean value for ${label}`);
  }
  return value;
}

function validateEvaluationMetrics(obj, label) {
  const numericFields = [
    'samples',
    'positive_cases',
    'mae',
    'rmse',
    'r2',
    'low_visibility_mae',
    'precision',
    'recall',
    'f1',
    'roc_auc',
    'average_precision',
    'brier_score',
    'true_positives',
    'true_negatives',
    'false_positives',
    'false_negatives',
  ];
  const out = {};
  for (const field of numericFields) {
    out[field] = toFiniteNumber(obj[field], `${label}.${field}`);
  }
  return out;
}

export function buildReportSnapshot(reportsDir = DEFAULT_REPORTS_DIR) {
  const rawFiles = {};
  for (const filename of REQUIRED_FILES) {
    rawFiles[filename] = readRequiredFile(reportsDir, filename);
  }

  // 1. backend_audit.json
  const auditRaw = parseJsonStrict(rawFiles['backend_audit.json'], 'backend_audit.json');
  const backendAudit = {
    source_file: 'reports/metrics/backend_audit.json',
    generated_at: requireString(auditRaw.generated_at, 'backend_audit.generated_at'),
    total_python_files: toFiniteNumber(
      auditRaw.total_python_files,
      'backend_audit.total_python_files'
    ),
    total_source_lines: toFiniteNumber(
      auditRaw.total_source_lines,
      'backend_audit.total_source_lines'
    ),
    endpoint_count: toFiniteNumber(auditRaw.endpoint_count, 'backend_audit.endpoint_count'),
    endpoints: Array.isArray(auditRaw.endpoints)
      ? auditRaw.endpoints.map((ep, idx) => ({
          method: requireString(ep.method, `backend_audit.endpoints[${idx}].method`),
          path: requireString(ep.path, `backend_audit.endpoints[${idx}].path`),
        }))
      : (() => {
          throw new Error('backend_audit.endpoints must be an array');
        })(),
    models: Array.isArray(auditRaw.models)
      ? [...auditRaw.models]
          .map((m, idx) => ({
            file: requireString(m.file, `backend_audit.models[${idx}].file`),
            size_bytes: toFiniteNumber(m.size_bytes, `backend_audit.models[${idx}].size_bytes`),
          }))
          .sort((a, b) => a.file.localeCompare(b.file))
      : (() => {
          throw new Error('backend_audit.models must be an array');
        })(),
    required_files: toFiniteNumber(auditRaw.required_files, 'backend_audit.required_files'),
    missing_files_count: Array.isArray(auditRaw.missing_files)
      ? auditRaw.missing_files.length
      : (() => {
          throw new Error('backend_audit.missing_files must be an array');
        })(),
    forecast_validated: requireBoolean(
      auditRaw.forecast_validated,
      'backend_audit.forecast_validated'
    ),
    road_level_validated: requireBoolean(
      auditRaw.road_level_validated,
      'backend_audit.road_level_validated'
    ),
    production_ready: requireBoolean(auditRaw.production_ready, 'backend_audit.production_ready'),
  };

  // 2. final_test_metrics.json
  const testRaw = parseJsonStrict(rawFiles['final_test_metrics.json'], 'final_test_metrics.json');
  const finalTestMetrics = {
    source_file: 'reports/metrics/final_test_metrics.json',
    evaluation_period: '2025-01-01 to 2025-08-24 (partial year)',
    winter_subset_period: '2025-01-01 to 2025-02-28 (Jan–Feb 2025)',
    test_year: toFiniteNumber(testRaw.test_year, 'final_test_metrics.test_year'),
    threshold: toFiniteNumber(testRaw.threshold, 'final_test_metrics.threshold'),
    overall: validateEvaluationMetrics(testRaw.overall ?? {}, 'final_test_metrics.overall'),
    winter_subset: validateEvaluationMetrics(
      testRaw.winter_subset ?? {},
      'final_test_metrics.winter_subset'
    ),
  };

  // 3. validation_metrics.csv
  const valCsv = parseCsv(rawFiles['validation_metrics.csv'], 'validation_metrics.csv', [
    'model',
    'mae',
    'rmse',
    'r2',
    'low_visibility_mae',
    'low_visibility_precision',
    'low_visibility_recall',
    'low_visibility_f1',
    'training_seconds',
  ]);
  const validationMetrics = valCsv.rows
    .map((row, idx) => ({
      model: requireString(row.model, `validation_metrics[${idx}].model`),
      mae: toFiniteNumber(row.mae, `validation_metrics[${idx}].mae`),
      rmse: toFiniteNumber(row.rmse, `validation_metrics[${idx}].rmse`),
      r2: toFiniteNumber(row.r2, `validation_metrics[${idx}].r2`),
      low_visibility_mae: toFiniteNumber(
        row.low_visibility_mae,
        `validation_metrics[${idx}].low_visibility_mae`
      ),
      low_visibility_precision: toFiniteNumber(
        row.low_visibility_precision,
        `validation_metrics[${idx}].low_visibility_precision`
      ),
      low_visibility_recall: toFiniteNumber(
        row.low_visibility_recall,
        `validation_metrics[${idx}].low_visibility_recall`
      ),
      low_visibility_f1: toFiniteNumber(
        row.low_visibility_f1,
        `validation_metrics[${idx}].low_visibility_f1`
      ),
      training_seconds: toFiniteNumber(
        row.training_seconds,
        `validation_metrics[${idx}].training_seconds`
      ),
    }))
    .sort((a, b) => a.mae - b.mae || a.model.localeCompare(b.model));

  // 4. classifier_threshold_metrics.csv
  const thresholdCsv = parseCsv(
    rawFiles['classifier_threshold_metrics.csv'],
    'classifier_threshold_metrics.csv',
    [
      'threshold',
      'precision',
      'recall',
      'f1',
      'false_negatives',
      'false_positives',
      'true_positives',
      'true_negatives',
    ]
  );
  const classifierThresholdMetrics = thresholdCsv.rows
    .map((row, idx) => ({
      threshold: toFiniteNumber(row.threshold, `classifier_threshold_metrics[${idx}].threshold`),
      precision: toFiniteNumber(row.precision, `classifier_threshold_metrics[${idx}].precision`),
      recall: toFiniteNumber(row.recall, `classifier_threshold_metrics[${idx}].recall`),
      f1: toFiniteNumber(row.f1, `classifier_threshold_metrics[${idx}].f1`),
      false_negatives: toFiniteNumber(
        row.false_negatives,
        `classifier_threshold_metrics[${idx}].false_negatives`
      ),
      false_positives: toFiniteNumber(
        row.false_positives,
        `classifier_threshold_metrics[${idx}].false_positives`
      ),
      true_positives: toFiniteNumber(
        row.true_positives,
        `classifier_threshold_metrics[${idx}].true_positives`
      ),
      true_negatives: toFiniteNumber(
        row.true_negatives,
        `classifier_threshold_metrics[${idx}].true_negatives`
      ),
    }))
    .sort((a, b) => a.threshold - b.threshold);

  // 5. test_metrics_by_city.csv
  const cityCsv = parseCsv(rawFiles['test_metrics_by_city.csv'], 'test_metrics_by_city.csv', [
    'city',
    'samples',
    'positive_cases',
    'mae',
    'rmse',
    'r2',
    'low_visibility_mae',
    'precision',
    'recall',
    'f1',
    'roc_auc',
    'average_precision',
    'brier_score',
    'true_positives',
    'true_negatives',
    'false_positives',
    'false_negatives',
  ]);
  const testMetricsByCity = cityCsv.rows
    .map((row, idx) => ({
      city: requireString(row.city, `test_metrics_by_city[${idx}].city`),
      ...validateEvaluationMetrics(row, `test_metrics_by_city[${idx}]`),
    }))
    .sort((a, b) => a.city.localeCompare(b.city));

  // 6. test_calibration.csv
  const calibrationCsv = parseCsv(rawFiles['test_calibration.csv'], 'test_calibration.csv', [
    'mean_predicted_score',
    'observed_positive_fraction',
  ]);
  const testCalibration = calibrationCsv.rows
    .map((row, idx) => ({
      mean_predicted_score: toFiniteNumber(
        row.mean_predicted_score,
        `test_calibration[${idx}].mean_predicted_score`
      ),
      observed_positive_fraction: toFiniteNumber(
        row.observed_positive_fraction,
        `test_calibration[${idx}].observed_positive_fraction`
      ),
    }))
    .sort((a, b) => a.mean_predicted_score - b.mean_predicted_score);

  // 7. data_quality_summary.csv
  const dqCsv = parseCsv(rawFiles['data_quality_summary.csv'], 'data_quality_summary.csv', [
    'city',
    'station',
    'year',
    'rows',
    'first_date',
    'last_date',
    'invalid_dates',
    'unique_timestamps',
    'duplicate_timestamps',
    'exact_duplicate_rows',
    'temperature_missing',
    'dew_point_missing',
    'wind_speed_missing',
    'visibility_missing',
    'numeric_visibility',
    'visibility_below_200m',
    'visibility_below_500m',
    'visibility_below_1000m',
    'visibility_min',
    'visibility_max',
  ]);
  const dataQualitySummary = dqCsv.rows
    .map((row, idx) => ({
      city: requireString(row.city, `data_quality_summary[${idx}].city`),
      station: requireString(row.station, `data_quality_summary[${idx}].station`),
      year: toFiniteNumber(row.year, `data_quality_summary[${idx}].year`),
      rows: toFiniteNumber(row.rows, `data_quality_summary[${idx}].rows`),
      first_date: requireString(row.first_date, `data_quality_summary[${idx}].first_date`),
      last_date: requireString(row.last_date, `data_quality_summary[${idx}].last_date`),
      invalid_dates: toFiniteNumber(
        row.invalid_dates,
        `data_quality_summary[${idx}].invalid_dates`
      ),
      unique_timestamps: toFiniteNumber(
        row.unique_timestamps,
        `data_quality_summary[${idx}].unique_timestamps`
      ),
      duplicate_timestamps: toFiniteNumber(
        row.duplicate_timestamps,
        `data_quality_summary[${idx}].duplicate_timestamps`
      ),
      exact_duplicate_rows: toFiniteNumber(
        row.exact_duplicate_rows,
        `data_quality_summary[${idx}].exact_duplicate_rows`
      ),
      temperature_missing: toFiniteNumber(
        row.temperature_missing,
        `data_quality_summary[${idx}].temperature_missing`
      ),
      dew_point_missing: toFiniteNumber(
        row.dew_point_missing,
        `data_quality_summary[${idx}].dew_point_missing`
      ),
      wind_speed_missing: toFiniteNumber(
        row.wind_speed_missing,
        `data_quality_summary[${idx}].wind_speed_missing`
      ),
      visibility_missing: toFiniteNumber(
        row.visibility_missing,
        `data_quality_summary[${idx}].visibility_missing`
      ),
      numeric_visibility: toFiniteNumber(
        row.numeric_visibility,
        `data_quality_summary[${idx}].numeric_visibility`
      ),
      visibility_below_200m: toFiniteNumber(
        row.visibility_below_200m,
        `data_quality_summary[${idx}].visibility_below_200m`
      ),
      visibility_below_500m: toFiniteNumber(
        row.visibility_below_500m,
        `data_quality_summary[${idx}].visibility_below_500m`
      ),
      visibility_below_1000m: toFiniteNumber(
        row.visibility_below_1000m,
        `data_quality_summary[${idx}].visibility_below_1000m`
      ),
      visibility_min: toFiniteNumber(
        row.visibility_min,
        `data_quality_summary[${idx}].visibility_min`
      ),
      visibility_max: toFiniteNumber(
        row.visibility_max,
        `data_quality_summary[${idx}].visibility_max`
      ),
    }))
    .sort((a, b) => a.city.localeCompare(b.city) || a.year - b.year);

  const rawObservationsTotal = dataQualitySummary.reduce((acc, row) => acc + row.rows, 0);
  const rawByCityMap = new Map();
  const rawByYearMap = new Map();

  for (const row of dataQualitySummary) {
    const existingCity = rawByCityMap.get(row.city) ?? {
      city: row.city,
      station: row.station,
      raw_rows: 0,
      first_date: row.first_date,
      last_date: row.last_date,
      visibility_below_200m: 0,
      visibility_below_500m: 0,
      visibility_below_1000m: 0,
      visibility_min: row.visibility_min,
      visibility_max: row.visibility_max,
    };
    existingCity.raw_rows += row.rows;
    existingCity.visibility_below_200m += row.visibility_below_200m;
    existingCity.visibility_below_500m += row.visibility_below_500m;
    existingCity.visibility_below_1000m += row.visibility_below_1000m;
    if (row.first_date < existingCity.first_date) existingCity.first_date = row.first_date;
    if (row.last_date > existingCity.last_date) existingCity.last_date = row.last_date;
    if (row.visibility_min < existingCity.visibility_min) {
      existingCity.visibility_min = row.visibility_min;
    }
    if (row.visibility_max > existingCity.visibility_max) {
      existingCity.visibility_max = row.visibility_max;
    }
    rawByCityMap.set(row.city, existingCity);

    rawByYearMap.set(row.year, (rawByYearMap.get(row.year) ?? 0) + row.rows);
  }

  // 8. download_manifest.csv
  const manifestCsv = parseCsv(rawFiles['download_manifest.csv'], 'download_manifest.csv', [
    'city',
    'station',
    'year',
    'status',
    'rows',
    'first_date',
    'last_date',
  ]);
  const downloadManifest = manifestCsv.rows
    .map((row, idx) => ({
      city: requireString(row.city, `download_manifest[${idx}].city`),
      station: requireString(row.station, `download_manifest[${idx}].station`),
      year: toFiniteNumber(row.year, `download_manifest[${idx}].year`),
      status: requireString(row.status, `download_manifest[${idx}].status`),
      rows: toFiniteNumber(row.rows, `download_manifest[${idx}].rows`),
      first_date: requireString(row.first_date, `download_manifest[${idx}].first_date`),
      last_date: requireString(row.last_date, `download_manifest[${idx}].last_date`),
    }))
    .sort((a, b) => a.city.localeCompare(b.city) || a.year - b.year);

  // 9. feature_correlations.csv
  const corrLines = rawFiles['feature_correlations.csv']
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => line.length > 0);
  if (corrLines.length < 2) {
    throw new Error('feature_correlations.csv must contain header and matrix rows');
  }
  const corrHeader = parseCsvLine(corrLines[0]);
  const correlationFeatures = corrHeader.slice(1);
  if (correlationFeatures.length === 0) {
    throw new Error('feature_correlations.csv has no feature columns');
  }
  const correlationMatrix = [];
  for (let i = 1; i < corrLines.length; i += 1) {
    const parts = parseCsvLine(corrLines[i]);
    if (parts.length !== corrHeader.length) {
      throw new Error(`Column count mismatch in feature_correlations.csv line ${i + 1}`);
    }
    const rowFeature = requireString(parts[0], `feature_correlations.row[${i}]`);
    const values = parts
      .slice(1)
      .map((val, colIdx) =>
        toFiniteNumber(val, `feature_correlations[${rowFeature}][${correlationFeatures[colIdx]}]`)
      );
    correlationMatrix.push({ feature: rowFeature, values });
  }

  // 10. quality_flag_distribution.csv (aggregate deterministically by feature + quality_flag)
  const qfCsv = parseCsv(
    rawFiles['quality_flag_distribution.csv'],
    'quality_flag_distribution.csv',
    ['city', 'year', 'feature', 'quality_flag', 'count']
  );
  const qfAggMap = new Map();
  for (let i = 0; i < qfCsv.rows.length; i += 1) {
    const row = qfCsv.rows[i];
    const feature = requireString(row.feature, `quality_flag_distribution[${i}].feature`);
    const flag = requireString(row.quality_flag, `quality_flag_distribution[${i}].quality_flag`);
    const count = toFiniteNumber(row.count, `quality_flag_distribution[${i}].count`);
    const key = `${feature}::${flag}`;
    const existing = qfAggMap.get(key) ?? { feature, quality_flag: flag, count: 0 };
    existing.count += count;
    qfAggMap.set(key, existing);
  }
  const qualityFlagAggregates = [...qfAggMap.values()].sort(
    (a, b) =>
      a.feature.localeCompare(b.feature) ||
      a.quality_flag.localeCompare(b.quality_flag)
  );

  return {
    provenance: {
      generator_script: 'frontend/scripts/generate_report_snapshot.mjs',
      source_directory: 'reports/metrics',
      source_files: REQUIRED_FILES.map((name) => `reports/metrics/${name}`),
      raw_period: '2021-01-01 to 2025-08-24',
      training_years: [2021, 2022, 2023],
      validation_year: 2024,
      test_period: '2025-01-01 to 2025-08-24 (partial year)',
      winter_subset_period: '2025-01-01 to 2025-02-28 (Jan–Feb 2025)',
      unavailable_in_committed_reports: [
        'Cleaned dataset row total and per-split train/validation cleaned row counts reside in gitignored data/processed/weather_clean.csv and are omitted from automated report aggregation.',
        'Automated test pass count (40 collected tests in tests/) is not recorded inside reports/metrics/ and is omitted from this snapshot.',
      ],
    },
    backend_audit: backendAudit,
    dataset_raw_summary: {
      source_file: 'reports/metrics/data_quality_summary.csv',
      total_raw_rows: rawObservationsTotal,
      station_count: rawByCityMap.size,
      by_city: [...rawByCityMap.values()].sort((a, b) => a.city.localeCompare(b.city)),
      by_year: [...rawByYearMap.entries()]
        .map(([year, raw_rows]) => ({ year, raw_rows }))
        .sort((a, b) => a.year - b.year),
    },
    download_manifest: downloadManifest,
    quality_flag_aggregates: qualityFlagAggregates,
    feature_correlations: {
      source_file: 'reports/metrics/feature_correlations.csv',
      features: correlationFeatures,
      rows: correlationMatrix,
    },
    validation_metrics: {
      source_file: 'reports/metrics/validation_metrics.csv',
      evaluation_period: '2024 (validation year)',
      models: validationMetrics,
    },
    classifier_threshold_metrics: {
      source_file: 'reports/metrics/classifier_threshold_metrics.csv',
      evaluation_period: '2024 (validation year)',
      rows: classifierThresholdMetrics,
    },
    final_test_metrics: finalTestMetrics,
    test_metrics_by_city: {
      source_file: 'reports/metrics/test_metrics_by_city.csv',
      evaluation_period: '2025-01-01 to 2025-08-24 (partial year)',
      rows: testMetricsByCity,
    },
    test_calibration: {
      source_file: 'reports/metrics/test_calibration.csv',
      evaluation_period: '2025-01-01 to 2025-08-24 (partial year)',
      note: 'Experimental classifier scores are not calibrated probabilities.',
      bins: testCalibration,
    },
  };
}

export function renderSnapshotTypeScript(snapshot) {
  const json = JSON.stringify(snapshot, null, 2);
  return `/* eslint-disable */
// AUTO-GENERATED by frontend/scripts/generate_report_snapshot.mjs
// Source of truth: committed files inside reports/metrics/
// Do not edit manually. Regenerate via: npm --prefix frontend run generate:reports

export interface ReportEndpointAudit {
  method: string;
  path: string;
}

export interface ReportModelAudit {
  file: string;
  size_bytes: number;
}

export interface EvaluationMetricsBlock {
  samples: number;
  positive_cases: number;
  mae: number;
  rmse: number;
  r2: number;
  low_visibility_mae: number;
  precision: number;
  recall: number;
  f1: number;
  roc_auc: number;
  average_precision: number;
  brier_score: number;
  true_positives: number;
  true_negatives: number;
  false_positives: number;
  false_negatives: number;
}

export interface ValidationModelRow {
  model: string;
  mae: number;
  rmse: number;
  r2: number;
  low_visibility_mae: number;
  low_visibility_precision: number;
  low_visibility_recall: number;
  low_visibility_f1: number;
  training_seconds: number;
}

export interface ThresholdMetricRow {
  threshold: number;
  precision: number;
  recall: number;
  f1: number;
  false_negatives: number;
  false_positives: number;
  true_positives: number;
  true_negatives: number;
}

export interface CityTestMetricRow extends EvaluationMetricsBlock {
  city: string;
}

export interface CalibrationBinRow {
  mean_predicted_score: number;
  observed_positive_fraction: number;
}

export interface RawCitySummaryRow {
  city: string;
  station: string;
  raw_rows: number;
  first_date: string;
  last_date: string;
  visibility_below_200m: number;
  visibility_below_500m: number;
  visibility_below_1000m: number;
  visibility_min: number;
  visibility_max: number;
}

export interface RawYearSummaryRow {
  year: number;
  raw_rows: number;
}

export interface DownloadManifestRow {
  city: string;
  station: string;
  year: number;
  status: string;
  rows: number;
  first_date: string;
  last_date: string;
}

export interface QualityFlagAggregateRow {
  feature: string;
  quality_flag: string;
  count: number;
}

export interface CorrelationMatrixRow {
  feature: string;
  values: number[];
}

export interface ReportSnapshot {
  provenance: {
    generator_script: string;
    source_directory: string;
    source_files: string[];
    raw_period: string;
    training_years: number[];
    validation_year: number;
    test_period: string;
    winter_subset_period: string;
    unavailable_in_committed_reports: string[];
  };
  backend_audit: {
    source_file: string;
    generated_at: string;
    total_python_files: number;
    total_source_lines: number;
    endpoint_count: number;
    endpoints: ReportEndpointAudit[];
    models: ReportModelAudit[];
    required_files: number;
    missing_files_count: number;
    forecast_validated: boolean;
    road_level_validated: boolean;
    production_ready: boolean;
  };
  dataset_raw_summary: {
    source_file: string;
    total_raw_rows: number;
    station_count: number;
    by_city: RawCitySummaryRow[];
    by_year: RawYearSummaryRow[];
  };
  download_manifest: DownloadManifestRow[];
  quality_flag_aggregates: QualityFlagAggregateRow[];
  feature_correlations: {
    source_file: string;
    features: string[];
    rows: CorrelationMatrixRow[];
  };
  validation_metrics: {
    source_file: string;
    evaluation_period: string;
    models: ValidationModelRow[];
  };
  classifier_threshold_metrics: {
    source_file: string;
    evaluation_period: string;
    rows: ThresholdMetricRow[];
  };
  final_test_metrics: {
    source_file: string;
    evaluation_period: string;
    winter_subset_period: string;
    test_year: number;
    threshold: number;
    overall: EvaluationMetricsBlock;
    winter_subset: EvaluationMetricsBlock;
  };
  test_metrics_by_city: {
    source_file: string;
    evaluation_period: string;
    rows: CityTestMetricRow[];
  };
  test_calibration: {
    source_file: string;
    evaluation_period: string;
    note: string;
    bins: CalibrationBinRow[];
  };
}

export const REPORT_SNAPSHOT: ReportSnapshot = ${json};
`;
}

export function writeReportSnapshot(
  reportsDir = DEFAULT_REPORTS_DIR,
  outputFile = DEFAULT_OUTPUT_FILE
) {
  const snapshot = buildReportSnapshot(reportsDir);
  const content = renderSnapshotTypeScript(snapshot);
  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, content, 'utf8');
  return { snapshot, outputFile };
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  try {
    const { snapshot, outputFile } = writeReportSnapshot();
    console.log(
      `Generated deterministic report snapshot at ${outputFile} (${snapshot.dataset_raw_summary.total_raw_rows.toLocaleString('en-US')} raw rows, ${snapshot.final_test_metrics.overall.samples.toLocaleString('en-US')} test samples).`
    );
  } catch (error) {
    console.error(`Report snapshot generation failed: ${error.message}`);
    process.exit(1);
  }
}
