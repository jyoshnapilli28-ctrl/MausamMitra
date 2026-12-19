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
import { MetricCard } from '@/components/ui/MetricCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CLEANED_DATASET_METADATA } from '@/data/cleanedMetadata.generated';
import { EDA_FIGURES, MODEL_FEATURES, PREPROCESSING_STEPS, type ModelFeatureSpec } from '@/data/methodology';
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
      subtitle="NOAA Global Hourly provenance, cleaned metadata, station balance, features, and EDA figures"
    >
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
          <div className="overflow-x-auto rounded-lg border border-frost-border bg-frost-bg/40">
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
          </div>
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
    </AppShell>
  );
}
