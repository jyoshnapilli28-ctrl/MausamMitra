import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ExposureSample } from '@/api/types';
import { formatDistanceKm, formatVisibilityMeters } from '@/lib/format';

interface ProfileDatum {
  label: string;
  distance_km: number | null;
  sample_id: number | null;
  provider_visibility_m: number | null;
  ml_visibility_m: number | null;
  isGap?: boolean;
}

interface VisibilityProfileChartProps {
  samples: ExposureSample[];
  totalSamples?: number;
  selectedSampleId?: number | null;
  onSelectSample?: (sampleId: number) => void;
}

/**
 * Inserts explicit null gap points wherever sample IDs reveal missing/failed
 * samples so lines never silently bridge gaps as if coverage were complete.
 */
function buildProfileSeries(samples: ExposureSample[], totalSamples?: number): ProfileDatum[] {
  const sorted = [...samples].sort((a, b) => a.sample_id - b.sample_id);
  if (sorted.length === 0) return [];

  const series: ProfileDatum[] = [];
  let expectedId = 1;

  for (const sample of sorted) {
    if (sample.sample_id > expectedId) {
      series.push({
        label: `Gap (#${expectedId}${sample.sample_id - 1 > expectedId ? `–#${sample.sample_id - 1}` : ''})`,
        distance_km: null,
        sample_id: null,
        provider_visibility_m: null,
        ml_visibility_m: null,
        isGap: true,
      });
    }

    series.push({
      label: `#${sample.sample_id} · ${sample.distance_from_origin_km.toFixed(0)} km`,
      distance_km: sample.distance_from_origin_km,
      sample_id: sample.sample_id,
      provider_visibility_m: sample.provider_visibility_m,
      ml_visibility_m: sample.ml_visibility_m,
    });
    expectedId = sample.sample_id + 1;
  }

  if (totalSamples !== undefined && expectedId <= totalSamples) {
    series.push({
      label: `Gap (#${expectedId}${totalSamples > expectedId ? `–#${totalSamples}` : ''})`,
      distance_km: null,
      sample_id: null,
      provider_visibility_m: null,
      ml_visibility_m: null,
      isGap: true,
    });
  }

  return series;
}

export function VisibilityProfileChart({
  samples,
  totalSamples,
  selectedSampleId,
  onSelectSample,
}: VisibilityProfileChartProps) {
  const data = buildProfileSeries(samples, totalSamples);
  const hasGaps = data.some((point) => point.isGap);

  return (
    <div className="space-y-2">
      <div
        className="h-72 w-full"
        role="img"
        aria-label="Line chart plotting Open-Meteo provider visibility and experimental ML visibility separately along route distance"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 20, left: 8, bottom: 10 }}
            onClick={(state) => {
              const payload = (state as { activePayload?: Array<{ payload?: ProfileDatum }> })
                ?.activePayload?.[0]?.payload;
              if (payload?.sample_id && onSelectSample) {
                onSelectSample(payload.sample_id);
              }
            }}
          >
            <CartesianGrid stroke="#263854" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fill: '#94A3B8', fontSize: 10 }}
              axisLine={{ stroke: '#334A6E' }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit=" m"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#172338',
                borderColor: '#334A6E',
                borderRadius: 8,
                color: '#F1F5F9',
                fontSize: 12,
              }}
              labelFormatter={(_label, payload) => {
                const datum = payload?.[0]?.payload as ProfileDatum | undefined;
                if (!datum || datum.isGap) return 'Missing / failed sample gap';
                return `Sample #${datum.sample_id} · ${formatDistanceKm(datum.distance_km, 1)}`;
              }}
              formatter={(value: number | string, name: string) => [
                typeof value === 'number' ? formatVisibilityMeters(value, 1) : 'Missing',
                name,
              ]}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: '#94A3B8', paddingTop: 8 }} />
            <Line
              type="monotone"
              dataKey="provider_visibility_m"
              name="Open-Meteo Provider Visibility (m)"
              stroke="#38BDF8"
              strokeWidth={2}
              connectNulls={false}
              dot={(props: { cx?: number; cy?: number; payload?: ProfileDatum }) => {
                if (props.payload?.isGap || props.cx === undefined || props.cy === undefined) {
                  return <g key={`empty-p-${props.payload?.label ?? ''}`} />;
                }
                const isSelected = props.payload?.sample_id === selectedSampleId;
                return (
                  <circle
                    key={`p-${props.payload?.sample_id}`}
                    cx={props.cx}
                    cy={props.cy}
                    r={isSelected ? 6 : 3.5}
                    fill="#38BDF8"
                    stroke={isSelected ? '#F1F5F9' : '#0B1120'}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                );
              }}
            />
            <Line
              type="monotone"
              dataKey="ml_visibility_m"
              name="Experimental ML Visibility (m)"
              stroke="#C084FC"
              strokeWidth={2}
              strokeDasharray="5 3"
              connectNulls={false}
              dot={(props: { cx?: number; cy?: number; payload?: ProfileDatum }) => {
                if (props.payload?.isGap || props.cx === undefined || props.cy === undefined) {
                  return <g key={`empty-m-${props.payload?.label ?? ''}`} />;
                }
                const isSelected = props.payload?.sample_id === selectedSampleId;
                return (
                  <circle
                    key={`m-${props.payload?.sample_id}`}
                    cx={props.cx}
                    cy={props.cy}
                    r={isSelected ? 6 : 3.5}
                    fill="#C084FC"
                    stroke={isSelected ? '#F1F5F9' : '#0B1120'}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                );
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-[11px] text-frost-subtle">
        Provider forecasts and experimental ML estimates are plotted separately and never averaged.
        {hasGaps ? ' Line breaks mark missing or failed sample IDs explicitly.' : ''}
      </p>
    </div>
  );
}
