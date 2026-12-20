import { AlertTriangle, Database, Image as ImageIcon, Layers } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StationCountsChart } from '@/components/charts/StationCountsChart';
import {
  TemporalSplitsChart,
  type YearSplitDatum,
} from '@/components/charts/TemporalSplitsChart';
import { FigureGallery } from '@/components/data/FigureGallery';
import { AlertBanner } from '@/components/ui/AlertBanner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { TableScrollArea } from '@/components/ui/TableScrollArea';
import { MetricCard } from '@/components/ui/MetricCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CLEANED_DATASET_METADATA } from '@/data/cleanedMetadata.generated';
import {
  EDA_FIGURES,
  MODEL_FEATURES,
  PREPROCESSING_STEPS,
  WINTER_EDA_FIGURES,
  type ModelFeatureSpec,
} from '@/data/methodology';
import { WINTER_EXPANSION } from '@/data/winterExpansion.generated';
import {
  REPORT_SNAPSHOT,
  type QualityFlagAggregateRow,
} from '@/data/reportSnapshot.generated';
import {
  formatCoordinate,
  formatMetric,
  formatNumber,
  formatVisibilityMeters,
} from '@/lib/format';

interface PilotStationTableRow {
  city: string;
  station: string;
  latitude: number | null;
  longitude: number | null;
  raw_rows: number;
  cleaned_rows: number | null;
  below_1000m_raw: number;
  period: string;
}

interface ResearchStationTableRow {
  city: string;
  state: string;
  station: string;
  latitude: number;
  longitude: number;
  raw_rows: number;
  cleaned_rows: number;
  below_1000m: number;
  period: string;
}

interface ResearchQualityFieldRow {
  field: string;
  raw_measurements: number;
  valid_flag_1: number;
  missing_sentinel: number;
  accepted_pct: number;
}

export function DataExplorerPage() {
  const cleanedAvailable = CLEANED_DATASET_METADATA.available;
  const cleanedByCity = new Map(
    CLEANED_DATASET_METADATA.by_station.map((row) => [row.city, row])
  );
  const cleanedByYear = new Map(
    CLEANED_DATASET_METADATA.by_year.map((row) => [row.year, row])
  );

  const stationRows: PilotStationTableRow[] = REPORT_SNAPSHOT.dataset_raw_summary.by_city.map(
    (raw) => {
      const clean = cleanedByCity.get(raw.city);
      return {
        city: raw.city,
        station: raw.station,
        latitude: clean?.latitude ?? null,
        longitude: clean?.longitude ?? null,
        raw_rows: raw.raw_rows,
        cleaned_rows: clean?.rows ?? null,
        below_1000m_raw: raw.visibility_below_1000m,
        period: `${raw.first_date.slice(0, 10)} → ${raw.last_date.slice(0, 10)}`,
      };
    }
  );

  const stationChartData = stationRows.map((row) => ({
    city: row.city,
    raw_rows: row.raw_rows,
    cleaned_rows: row.cleaned_rows,
  }));

  const splitChartData: YearSplitDatum[] = REPORT_SNAPSHOT.dataset_raw_summary.by_year.map(
    (rawYear) => {
      const cleanedYear = cleanedByYear.get(rawYear.year);
      const split: YearSplitDatum['split'] =
        rawYear.year <= 2023
          ? 'Training'
          : rawYear.year === 2024
            ? 'Validation'
            : 'Test (partial year)';
      return {
        year: rawYear.year === 2025 ? '2025*' : String(rawYear.year),
        rows: cleanedAvailable && cleanedYear ? cleanedYear.rows : rawYear.raw_rows,
        split,
      };
    }
  );

  const researchStationRows: ResearchStationTableRow[] = WINTER_EXPANSION.stations.map(
    (station) => ({
      city: station.city,
      state: station.state_or_union_territory,
      station: station.station,
      latitude: station.latitude,
      longitude: station.longitude,
      raw_rows: station.raw_observations,
      cleaned_rows: station.cleaned_observations,
      below_1000m: station.low_visibility_observations_below_1000m,
      period: `${station.first_observation.slice(0, 10)} → ${station.last_observation.slice(0, 10)}`,
    })
  );
  const researchStationChartData = researchStationRows.map((row) => ({
    city: row.city,
    raw_rows: row.raw_rows,
    cleaned_rows: row.cleaned_rows,
  }));
  const researchSplitChartData: YearSplitDatum[] = WINTER_EXPANSION.dataset.byYear.map(
    (row) => ({
      year: row.year === 2025 ? '2025*' : String(row.year),
      rows: row.cleaned_observations,
      split: row.split === 'training'
        ? 'Training'
        : row.split === 'validation'
          ? 'Validation'
          : 'Test (partial year)',
    })
  );
  const researchQualityFlags = WINTER_EXPANSION.quality.quality_flags.map((row) => ({
    feature: row.field,
    quality_flag: row.quality_flag,
    count: row.count,
  }));
  const qualityFieldTotals = new Map<string, ResearchQualityFieldRow>();
  for (const stationYear of WINTER_EXPANSION.quality.station_years) {
    for (const field of [
      'temperature',
      'dew_point',
      'wind_speed',
      'pressure',
      'visibility',
    ] as const) {
      const values = stationYear.field_availability[field];
      const current = qualityFieldTotals.get(field) ?? {
        field,
        raw_measurements: 0,
        valid_flag_1: 0,
        missing_sentinel: 0,
        accepted_pct: 0,
      };
      const rawCount = Object.values(values.quality_flags).reduce(
        (sum, count) => sum + count,
        0
      );
      current.raw_measurements += rawCount;
      current.valid_flag_1 += values.valid_flag_1;
      current.missing_sentinel += values.missing_sentinel;
      qualityFieldTotals.set(field, current);
    }
  }
  const researchQualityFields = [...qualityFieldTotals.values()].map((row) => ({
    ...row,
    accepted_pct: row.raw_measurements
      ? (100 * row.valid_flag_1) / row.raw_measurements
      : 0,
  }));

  const stationColumns: DataTableColumn<PilotStationTableRow>[] = [
    { key: 'city', header: 'City', render: (r) => <span className="font-medium">{r.city}</span> },
    { key: 'station', header: 'NOAA Station ID', numeric: true, render: (r) => r.station },
    {
      key: 'coords',
      header: 'Coordinates (Lat, Lon)',
      numeric: true,
      render: (r) =>
        r.latitude !== null && r.longitude !== null
          ? `${formatCoordinate(r.latitude, 4)}, ${formatCoordinate(r.longitude, 4)}`
          : '—',
    },
    {
      key: 'raw_rows',
      header: 'Raw Rows',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.raw_rows),
    },
    {
      key: 'cleaned_rows',
      header: 'Cleaned Rows',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.cleaned_rows),
    },
    {
      key: 'below_1000m',
      header: 'Raw <1,000 m',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.below_1000m_raw),
    },
    { key: 'period', header: 'Coverage Period', render: (r) => r.period },
  ];

  const researchStationColumns: DataTableColumn<ResearchStationTableRow>[] = [
    { key: 'city', header: 'Station City', render: (r) => <span className="font-medium">{r.city}</span> },
    { key: 'state', header: 'State / UT', render: (r) => r.state },
    { key: 'station', header: 'NOAA Station ID', numeric: true, render: (r) => r.station },
    {
      key: 'coordinates',
      header: 'Coordinates (Lat, Lon)',
      numeric: true,
      render: (r) => `${formatCoordinate(r.latitude, 4)}, ${formatCoordinate(r.longitude, 4)}`,
    },
    {
      key: 'raw_rows',
      header: 'Raw',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.raw_rows),
    },
    {
      key: 'cleaned_rows',
      header: 'Cleaned',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.cleaned_rows),
    },
    {
      key: 'below_1000m',
      header: 'Cleaned <1,000 m',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.below_1000m),
    },
    { key: 'period', header: 'Observation Period', render: (r) => r.period },
  ];

  const researchQualityColumns: DataTableColumn<ResearchQualityFieldRow>[] = [
    { key: 'field', header: 'NOAA Field', render: (r) => <span className="font-mono">{r.field}</span> },
    {
      key: 'raw_measurements',
      header: 'Raw Measurements',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.raw_measurements),
    },
    {
      key: 'valid_flag_1',
      header: 'Flag 1 Accepted',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.valid_flag_1),
    },
    {
      key: 'accepted_pct',
      header: 'Accepted (%)',
      align: 'right',
      numeric: true,
      render: (r) => `${r.accepted_pct.toFixed(2)}%`,
    },
    {
      key: 'missing_sentinel',
      header: 'NOAA Missing Sentinel',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.missing_sentinel),
    },
  ];

  const researchQualityFlagColumns: DataTableColumn<
    (typeof researchQualityFlags)[number]
  >[] = [
    { key: 'feature', header: 'Field', render: (r) => <span className="font-mono">{r.feature}</span> },
    { key: 'quality_flag', header: 'Encoded Quality Flag', render: (r) => r.quality_flag },
    {
      key: 'count',
      header: 'Raw Reports',
      align: 'right',
      numeric: true,
      render: (r) => formatNumber(r.count),
    },
  ];

  const featureColumns: DataTableColumn<ModelFeatureSpec>[] = [
    {
      key: 'name',
      header: 'Feature Name',
      render: (f) => <span className="font-mono text-frost-accent-alt">{f.name}</span>,
    },
    { key: 'unit', header: 'Unit', render: (f) => f.unit },
    {
      key: 'source',
      header: 'Source',
      render: (f) => (
        <StatusBadge
          tone={
            f.source === 'Derived'
              ? 'info'
              : f.source === 'Cyclical IST Encoding'
                ? 'experimental'
                : 'neutral'
          }
        >
          {f.source}
        </StatusBadge>
      ),
    },
    {
      key: 'description',
      header: 'Interpretation',
      className: 'whitespace-normal max-w-md',
      render: (f) => <span className="text-frost-muted">{f.description}</span>,
    },
  ];

  const qfColumns: DataTableColumn<QualityFlagAggregateRow>[] = [
    { key: 'feature', header: 'Field', render: (q) => <span className="font-mono">{q.feature}</span> },
    { key: 'flag', header: 'NOAA QC Flag', numeric: true, render: (q) => q.quality_flag },
    {
      key: 'count',
      header: 'Aggregate Count',
      align: 'right',
      numeric: true,
      render: (q) => formatNumber(q.count),
    },
  ];

  return (
    <AppShell
      title="Data Explorer"
      subtitle="Combined 15-station NOAA dataset, data quality, chronological splits, and exploratory analysis"
    >
      <section aria-label="Combined 15-station dataset" className="space-y-5">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <MetricCard
            label="Raw Observations"
            value={formatNumber(WINTER_EXPANSION.dataset.rawRows)}
            unit="rows"
            detail="75 station-year files"
            provenance="historical"
          />
          <MetricCard
            label="Cleaned Observations"
            value={formatNumber(WINTER_EXPANSION.dataset.combinedRows)}
            unit="rows"
            detail="SHA-256 verified combined dataset"
            provenance="historical"
          />
          <MetricCard
            label="Research Stations"
            value={formatNumber(WINTER_EXPANSION.dataset.stations)}
            unit="cities"
            detail="Station observations are not city-wide samples"
            provenance="historical"
          />
          <MetricCard
            label="Below 1,000 m"
            value={formatNumber(WINTER_EXPANSION.dataset.lowVisibilityRows)}
            unit="cleaned observations"
            detail="Full available 2021–2025* period"
            provenance="historical"
          />
          <MetricCard
            label="Training"
            value={formatNumber(WINTER_EXPANSION.dataset.trainingRows)}
            unit="2021–2023 observations"
            provenance="historical"
          />
          <MetricCard
            label="Validation"
            value={formatNumber(WINTER_EXPANSION.dataset.validationRows)}
            unit="2024 observations"
            provenance="historical"
          />
          <MetricCard
            label="Independent Test"
            value={formatNumber(WINTER_EXPANSION.dataset.testRows)}
            unit="2025* observations"
            detail="January 1–August 24 only"
            provenance="historical"
          />
          <MetricCard
            label="Post-preprocessing Missing Values"
            value={formatNumber(WINTER_EXPANSION.dataset.missingValuesAfterPreprocessing)}
            unit="in combined rows"
            detail={`Duplicate station timestamps: ${formatNumber(WINTER_EXPANSION.dataset.duplicateStationTimestampsAfterPreprocessing)}`}
            provenance="historical"
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All 15 Research Stations and Unequal Representation</CardTitle>
            <CardDescription>
              Station reporting rates range from sparse hourly coverage to frequent half-hourly
              reports. Observation volume is not geographical coverage or visibility severity.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <StationCountsChart data={researchStationChartData} hasCleaned />
            <DataTable
              caption="All research station metadata and observation counts"
              columns={researchStationColumns}
              rows={researchStationRows}
              rowKey={(row) => row.station}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Chronological Train, Validation, and Test Coverage</CardTitle>
            <CardDescription>
              The 2025 independent test period ends August 24; it is an incomplete calendar year.
              Year-based splits avoid training on later observations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TemporalSplitsChart
              data={researchSplitChartData}
              metricLabel="Cleaned observations"
            />
          </CardContent>
        </Card>

        <div className="grid gap-5 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Measurement Availability and NOAA Sentinels</CardTitle>
              <CardDescription>
                Raw counts use the official NOAA field-specific missing indicators and retain the
                encoded quality flag separately. Only quality flag 1 entered the cleaned model
                dataset.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                caption="Raw NOAA field availability and accepted quality-flag counts"
                columns={researchQualityColumns}
                rows={researchQualityFields}
                rowKey={(row) => row.field}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Quality-Control Flags</CardTitle>
              <CardDescription>
                Raw quality flag counts across all 75 source files; non-1 flags are excluded during
                model preprocessing.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                caption="NOAA quality flag counts by measurement field"
                columns={researchQualityFlagColumns}
                rows={researchQualityFlags}
                rowKey={(row) => `${row.feature}-${row.quality_flag}`}
                maxHeightClassName="max-h-[460px]"
              />
            </CardContent>
          </Card>
        </div>

        <section aria-labelledby="expanded-eda-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="expanded-eda-heading"
              className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-frost-text"
            >
              <ImageIcon className="h-4 w-4 text-frost-accent" aria-hidden="true" />
              Reproducible Exploratory Analysis — Combined Dataset
            </h2>
            <p className="text-xs text-frost-subtle">
              All cleaned records · associations are descriptive, not causal
            </p>
          </div>
          <FigureGallery figures={WINTER_EDA_FIGURES} />
        </section>
      </section>

      <details className="rounded-xl border border-frost-border p-4">
        <summary className="cursor-pointer font-semibold text-frost-accent">
          Historical five-station dataset and exploratory analysis
        </summary>
        <div className="mt-4 space-y-5">
      <h2 className="text-lg font-semibold text-frost-muted">Original five-station historical benchmark</h2>
      {/* Dataset Provenance */}
      <section aria-labelledby="provenance-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="provenance-heading" className="text-sm font-semibold tracking-wide text-frost-text">
            Dataset Provenance & Coverage
          </h2>
          <p className="text-xs text-frost-subtle">
            Source: NOAA Global Hourly · {REPORT_SNAPSHOT.provenance.raw_period}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Raw Observations"
            value={formatNumber(REPORT_SNAPSHOT.dataset_raw_summary.total_raw_rows)}
            unit="rows"
            detail="25 yearly CSV files (5 stations × 5 yrs)"
            provenance="historical"
          />
          <MetricCard
            label="Cleaned Observations"
            value={formatNumber(CLEANED_DATASET_METADATA.total_rows)}
            unit={cleanedAvailable ? 'rows' : undefined}
            detail={
              cleanedAvailable
                ? `${formatNumber(CLEANED_DATASET_METADATA.column_count)} columns · local metadata`
                : 'Local metadata unavailable'
            }
            provenance="historical"
          />
          <MetricCard
            label="Visibility Below 1,000 m"
            value={
              cleanedAvailable
                ? formatNumber(CLEANED_DATASET_METADATA.low_visibility_counts?.below_1000m)
                : '—'
            }
            unit={cleanedAvailable ? 'cleaned' : undefined}
            detail={
              cleanedAvailable
                ? `<500 m: ${formatNumber(CLEANED_DATASET_METADATA.low_visibility_counts?.below_500m)} · <200 m: ${formatNumber(CLEANED_DATASET_METADATA.low_visibility_counts?.below_200m)}`
                : 'Requires optional local metadata'
            }
            provenance="historical"
          />
          <MetricCard
            label="Report Types (Cleaned)"
            value={
              cleanedAvailable
                ? formatNumber(CLEANED_DATASET_METADATA.report_types[0]?.count)
                : '—'
            }
            unit={cleanedAvailable ? CLEANED_DATASET_METADATA.report_types[0]?.report_type : undefined}
            detail={
              cleanedAvailable && CLEANED_DATASET_METADATA.report_types[1]
                ? `${CLEANED_DATASET_METADATA.report_types[1].report_type}: ${formatNumber(CLEANED_DATASET_METADATA.report_types[1].count)}`
                : 'Unavailable without local CSV'
            }
            provenance="historical"
          />
        </div>
      </section>

      {/* Optional Cleaned Dataset Metadata Status */}
      {cleanedAvailable ? (
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>
                <span className="inline-flex items-center gap-2">
                  <Database className="h-4 w-4 text-frost-accent" aria-hidden="true" />
                  Cleaned Dataset Metadata Snapshot
                </span>
              </CardTitle>
              <CardDescription>
                Optional compact summary derived locally from{' '}
                <span className="font-mono">{CLEANED_DATASET_METADATA.source_file}</span> without
                bundling the dataset.
              </CardDescription>
            </div>
            <StatusBadge tone="healthy">Local Metadata Verified</StatusBadge>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-frost-subtle">Observation Period (UTC)</p>
              <p className="frost-num mt-1 font-mono text-frost-text">
                {CLEANED_DATASET_METADATA.observation_period?.start.slice(0, 10) ?? '—'} →{' '}
                {CLEANED_DATASET_METADATA.observation_period?.end.slice(0, 10) ?? '—'}
              </p>
            </div>
            <div>
              <p className="text-frost-subtle">Visibility Min / Median / Max</p>
              <p className="frost-num mt-1 font-mono text-frost-text">
                {formatVisibilityMeters(CLEANED_DATASET_METADATA.visibility_summary?.min)} /{' '}
                {formatVisibilityMeters(CLEANED_DATASET_METADATA.visibility_summary?.median)} /{' '}
                {formatVisibilityMeters(CLEANED_DATASET_METADATA.visibility_summary?.max)}
              </p>
            </div>
            <div>
              <p className="text-frost-subtle">Visibility Mean ± Std</p>
              <p className="frost-num mt-1 font-mono text-frost-text">
                {formatVisibilityMeters(CLEANED_DATASET_METADATA.visibility_summary?.mean, 1)} ±{' '}
                {formatVisibilityMeters(CLEANED_DATASET_METADATA.visibility_summary?.std, 1)}
              </p>
            </div>
            <div>
              <p className="text-frost-subtle">Source SHA-256 (prefix)</p>
              <p className="frost-num mt-1 truncate font-mono text-frost-text" title={CLEANED_DATASET_METADATA.source_sha256 ?? undefined}>
                {CLEANED_DATASET_METADATA.source_sha256?.slice(0, 16) ?? '—'}…
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <AlertBanner variant="info" title="Cleaned dataset metadata unavailable">
          <p>{CLEANED_DATASET_METADATA.reason ?? 'Optional metadata file not generated.'}</p>
        </AlertBanner>
      )}

      {/* Pilot Station Analysis */}
      <section aria-labelledby="stations-heading">
        <Card>
          <CardHeader>
            <CardTitle>
              <span id="stations-heading">Pilot Weather Stations & Unequal Representation</span>
            </CardTitle>
            <CardDescription>
              Observations are concentrated at four high-frequency airport stations (Delhi,
              Amritsar, Lucknow, Varanasi). Chandigarh has roughly six times fewer observations,
              reflecting sparser synoptic reporting rather than equal geographic sampling.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <StationCountsChart data={stationChartData} hasCleaned={cleanedAvailable} />
            <DataTable
              caption="Pilot weather station inventory"
              columns={stationColumns}
              rows={stationRows}
              rowKey={(r) => r.station}
            />
            <div className="flex items-start gap-2 rounded-lg border border-frost-warn/35 bg-frost-warn/10 px-3.5 py-2.5 text-xs text-amber-100">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-frost-warn" aria-hidden="true" />
              <p>
                Chandigarh (station <span className="font-mono">42105099999</span>) represents a
                substantially smaller share of both training and evaluation samples; model behavior
                is not equally supported across all parts of the pilot bounding box.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Chronological Dataset Splits */}
      <section aria-labelledby="splits-heading">
        <Card>
          <CardHeader>
            <CardTitle>
              <span id="splits-heading">Chronological Temporal Splits</span>
            </CardTitle>
            <CardDescription>
              Strict year-based partitioning prevents future leakage. Year 2025 (*) covers
              January 1 through August 24, 2025 only (partial year).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TemporalSplitsChart
              data={splitChartData}
              metricLabel={cleanedAvailable ? 'Cleaned Rows' : 'Raw NOAA Rows'}
            />
          </CardContent>
        </Card>
      </section>

      {/* Preprocessing Pipeline & Quality Flags */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              <span className="inline-flex items-center gap-2">
                <Layers className="h-4 w-4 text-frost-accent" aria-hidden="true" />
                Data Preprocessing Pipeline
              </span>
            </CardTitle>
            <CardDescription>
              Verified against <span className="font-mono">scripts/preprocess_weather.py</span>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3 text-xs">
              {PREPROCESSING_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="flex gap-3 rounded-lg border border-frost-border/80 bg-frost-bg/40 p-3"
                >
                  <span className="frost-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-frost-accent/40 bg-frost-accent/15 font-mono text-[11px] font-semibold text-frost-accent-alt">
                    {item.step}
                  </span>
                  <div>
                    <p className="font-semibold text-frost-text">{item.title}</p>
                    <p className="mt-1 leading-relaxed text-frost-muted">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>NOAA Quality Flag Distribution</CardTitle>
            <CardDescription>
              Aggregated from <span className="font-mono">reports/metrics/quality_flag_distribution.csv</span>.
              Only flag <span className="font-mono">1</span> observations are retained during preprocessing.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              caption="NOAA quality flag counts aggregated by field and flag"
              columns={qfColumns}
              rows={REPORT_SNAPSHOT.quality_flag_aggregates}
              rowKey={(q) => `${q.feature}-${q.quality_flag}`}
              maxHeightClassName="max-h-[460px]"
            />
          </CardContent>
        </Card>
      </div>

      {/* Feature Engineering */}
      <section aria-labelledby="features-heading">
        <Card>
          <CardHeader>
            <CardTitle>
              <span id="features-heading">Model Features (11 Inputs)</span>
            </CardTitle>
            <CardDescription>
              Verified against <span className="font-mono">ml/inference/predictor.py</span>. Relative
              humidity is derived via Magnus-Tetens approximation, dew-point depression measures
              T − Td spread, and cyclical sine/cosine terms encode IST hour and month continuously.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              caption="Eleven input features used by regression and classification models"
              columns={featureColumns}
              rows={MODEL_FEATURES}
              rowKey={(f) => f.name}
            />
          </CardContent>
        </Card>
      </section>

      {/* Correlation Matrix Table */}
      <Card>
        <CardHeader>
          <CardTitle>Historical Feature Correlations (Pearson r)</CardTitle>
          <CardDescription>
            Source: <span className="font-mono">reports/metrics/feature_correlations.csv</span>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TableScrollArea label="Historical feature correlation matrix">
            <table className="min-w-full border-collapse text-xs">
              <caption className="sr-only">Pearson correlation matrix of weather variables</caption>
              <thead className="bg-frost-elevated text-frost-muted">
                <tr>
                  <th scope="col" className="border-b border-frost-border px-3 py-2 text-left font-semibold">
                    Feature
                  </th>
                  {REPORT_SNAPSHOT.feature_correlations.features.map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className="whitespace-nowrap border-b border-frost-border px-3 py-2 text-right font-mono text-[11px] font-semibold"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-frost-border/60">
                {REPORT_SNAPSHOT.feature_correlations.rows.map((row) => (
                  <tr key={row.feature} className="hover:bg-frost-elevated/40">
                    <th
                      scope="row"
                      className="whitespace-nowrap px-3 py-2 text-left font-mono text-[11px] font-medium text-frost-accent-alt"
                    >
                      {row.feature}
                    </th>
                    {row.values.map((val, idx) => (
                      <td
                        key={`${row.feature}-${idx}`}
                        className="frost-num whitespace-nowrap px-3 py-2 text-right font-mono text-frost-text"
                      >
                        {formatMetric(val, 3)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScrollArea>
        </CardContent>
      </Card>

      {/* EDA Figure Gallery */}
      <section aria-labelledby="eda-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="eda-heading" className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-frost-text">
            <ImageIcon className="h-4 w-4 text-frost-accent" aria-hidden="true" />
            Verified Exploratory Data Analysis Figures
          </h2>
          <p className="text-xs text-frost-subtle">
            Unaltered PNG copies from reports/figures/ (select any figure to enlarge)
          </p>
        </div>
        <FigureGallery figures={EDA_FIGURES} />
      </section>
        </div>
      </details>
    </AppShell>
  );
}
