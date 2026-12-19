import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_INPUT = path.resolve(
  __dirname,
  '..',
  '..',
  'data',
  'processed',
  'weather_clean.csv'
);
const DEFAULT_OUTPUT = path.resolve(
  __dirname,
  '..',
  'src',
  'data',
  'cleanedMetadata.generated.ts'
);

const STATION_CITY_MAP = {
  '42071099999': 'Amritsar',
  '42105099999': 'Chandigarh',
  '42181099999': 'Delhi',
  '42369099999': 'Lucknow',
  '42479099999': 'Varanasi',
};

function computePercentile(sorted, p) {
  if (sorted.length === 0) return null;
  const idx = (sorted.length - 1) * p;
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  if (lower === upper) return sorted[lower];
  const weight = idx - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

export function renderUnavailableMetadata(reason) {
  const payload = {
    available: false,
    reason,
    source_file: 'data/processed/weather_clean.csv',
    source_sha256: null,
    total_rows: null,
    column_count: null,
    observation_period: null,
    by_year: [],
    by_station: [],
    report_types: [],
    visibility_summary: null,
    low_visibility_counts: null,
  };
  return renderTypeScript(payload);
}

export async function generateCleanedMetadata(inputFile = DEFAULT_INPUT) {
  if (!fs.existsSync(inputFile)) {
    return {
      available: false,
      reason:
        'Local gitignored file data/processed/weather_clean.csv is not present in this environment. Normal frontend builds do not require it.',
      source_file: 'data/processed/weather_clean.csv',
      source_sha256: null,
      total_rows: null,
      column_count: null,
      observation_period: null,
      by_year: [],
      by_station: [],
      report_types: [],
      visibility_summary: null,
      low_visibility_counts: null,
    };
  }

  const sha256 = await sha256File(inputFile);

  const rl = readline.createInterface({
    input: fs.createReadStream(inputFile, { encoding: 'utf8' }),
    crlfDelay: Infinity,
  });

  let headers = null;
  let colIdx = {};
  let totalRows = 0;
  let minTimestamp = null;
  let maxTimestamp = null;

  const yearMap = new Map();
  const stationMap = new Map();
  const reportTypeMap = new Map();

  let visSum = 0;
  let visSumSq = 0;
  let below200 = 0;
  let below500 = 0;
  let below1000 = 0;
  const visValues = [];

  for await (const line of rl) {
    if (!line) continue;
    const parts = line.split(',');

    if (!headers) {
      headers = parts;
      const required = [
        'station',
        'timestamp',
        'latitude',
        'longitude',
        'visibility_m',
        'report_type',
        'year',
      ];
      for (const name of required) {
        const index = headers.indexOf(name);
        if (index === -1) {
          throw new Error(`Missing required column "${name}" in weather_clean.csv`);
        }
        colIdx[name] = index;
      }
      continue;
    }

    if (parts.length !== headers.length) {
      throw new Error(
        `Column count mismatch at data row ${totalRows + 1}: expected ${headers.length}, got ${parts.length}`
      );
    }

    const station = parts[colIdx.station];
    const timestamp = parts[colIdx.timestamp];
    const latitude = Number(parts[colIdx.latitude]);
    const longitude = Number(parts[colIdx.longitude]);
    const visibility = Number(parts[colIdx.visibility_m]);
    const reportType = parts[colIdx.report_type];
    const year = Number(parts[colIdx.year]);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(visibility) ||
      !Number.isFinite(year)
    ) {
      throw new Error(`Invalid numeric field at data row ${totalRows + 1}`);
    }

    totalRows += 1;
    if (minTimestamp === null || timestamp < minTimestamp) minTimestamp = timestamp;
    if (maxTimestamp === null || timestamp > maxTimestamp) maxTimestamp = timestamp;

    const isLow1000 = visibility < 1000;
    if (visibility < 200) below200 += 1;
    if (visibility < 500) below500 += 1;
    if (isLow1000) below1000 += 1;

    visSum += visibility;
    visSumSq += visibility * visibility;
    visValues.push(visibility);

    const yearEntry = yearMap.get(year) ?? { year, rows: 0, positive_below_1000m: 0 };
    yearEntry.rows += 1;
    if (isLow1000) yearEntry.positive_below_1000m += 1;
    yearMap.set(year, yearEntry);

    const stationEntry = stationMap.get(station) ?? {
      station,
      city: STATION_CITY_MAP[station] ?? station,
      latitude,
      longitude,
      rows: 0,
      positive_below_1000m: 0,
    };
    stationEntry.rows += 1;
    if (isLow1000) stationEntry.positive_below_1000m += 1;
    stationMap.set(station, stationEntry);

    reportTypeMap.set(reportType, (reportTypeMap.get(reportType) ?? 0) + 1);
  }

  if (!headers || totalRows === 0) {
    throw new Error('weather_clean.csv contains no data rows');
  }

  visValues.sort((a, b) => a - b);
  const mean = visSum / totalRows;
  const variance = Math.max(0, visSumSq / totalRows - mean * mean);
  const std = Math.sqrt(variance);

  return {
    available: true,
    reason: null,
    source_file: 'data/processed/weather_clean.csv',
    source_sha256: sha256,
    total_rows: totalRows,
    column_count: headers.length,
    observation_period: {
      start: minTimestamp,
      end: maxTimestamp,
    },
    by_year: [...yearMap.values()].sort((a, b) => a.year - b.year),
    by_station: [...stationMap.values()].sort((a, b) => a.city.localeCompare(b.city)),
    report_types: [...reportTypeMap.entries()]
      .map(([report_type, count]) => ({ report_type, count }))
      .sort((a, b) => b.count - a.count || a.report_type.localeCompare(b.report_type)),
    visibility_summary: {
      min: visValues[0],
      q1: computePercentile(visValues, 0.25),
      median: computePercentile(visValues, 0.5),
      mean: Number(mean.toFixed(2)),
      q3: computePercentile(visValues, 0.75),
      max: visValues[visValues.length - 1],
      std: Number(std.toFixed(2)),
    },
    low_visibility_counts: {
      below_200m: below200,
      below_500m: below500,
      below_1000m: below1000,
    },
  };
}

function renderTypeScript(metadata) {
  return `/* eslint-disable */
// AUTO-GENERATED by frontend/scripts/generate_cleaned_metadata.mjs
// Optional metadata derived from gitignored data/processed/weather_clean.csv.
// Normal frontend builds do not require the CSV file; if unavailable, available=false.

export interface CleanedYearRow {
  year: number;
  rows: number;
  positive_below_1000m: number;
}

export interface CleanedStationRow {
  station: string;
  city: string;
  latitude: number;
  longitude: number;
  rows: number;
  positive_below_1000m: number;
}

export interface CleanedReportTypeRow {
  report_type: string;
  count: number;
}

export interface CleanedVisibilitySummary {
  min: number;
  q1: number | null;
  median: number | null;
  mean: number;
  q3: number | null;
  max: number;
  std: number;
}

export interface CleanedLowVisibilityCounts {
  below_200m: number;
  below_500m: number;
  below_1000m: number;
}

export interface CleanedDatasetMetadata {
  available: boolean;
  reason: string | null;
  source_file: string;
  source_sha256: string | null;
  total_rows: number | null;
  column_count: number | null;
  observation_period: { start: string; end: string } | null;
  by_year: CleanedYearRow[];
  by_station: CleanedStationRow[];
  report_types: CleanedReportTypeRow[];
  visibility_summary: CleanedVisibilitySummary | null;
  low_visibility_counts: CleanedLowVisibilityCounts | null;
}

export const CLEANED_DATASET_METADATA: CleanedDatasetMetadata = ${JSON.stringify(metadata, null, 2)};
`;
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  generateCleanedMetadata()
    .then((metadata) => {
      fs.mkdirSync(path.dirname(DEFAULT_OUTPUT), { recursive: true });
      fs.writeFileSync(DEFAULT_OUTPUT, renderTypeScript(metadata), 'utf8');
      if (metadata.available) {
        console.log(
          `Generated cleaned dataset metadata at ${DEFAULT_OUTPUT} (${metadata.total_rows.toLocaleString('en-US')} rows, ${metadata.column_count} cols, sha256=${metadata.source_sha256.slice(0, 12)}...).`
        );
      } else {
        console.log(`Cleaned dataset unavailable; wrote unavailable metadata stub to ${DEFAULT_OUTPUT}.`);
      }
    })
    .catch((error) => {
      console.error(`Cleaned metadata generation failed: ${error.message}`);
      process.exit(1);
    });
}
