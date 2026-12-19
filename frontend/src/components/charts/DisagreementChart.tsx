import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ExposureSample } from '@/api/types';
import { formatExperimentalScore, formatVisibilityMeters } from '@/lib/format';

interface DisagreementChartProps {
  samples: ExposureSample[];
  selectedSampleId?: number | null;
  onSelectSample?: (sampleId: number) => void;
}

export function DisagreementChart({
  samples,
  selectedSampleId,
  onSelectSample,
}: DisagreementChartProps) {
  const sorted = [...samples].sort((a, b) => a.sample_id - b.sample_id);

  return (
    <div
      className="h-60 w-full"
      role="img"
      aria-label="Bar chart of absolute provider versus experimental ML visibility disagreement in meters by sample"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={sorted.map((s) => ({
            ...s,
            label: `#${s.sample_id}`,
          }))}
          margin={{ top: 10, right: 16, left: 8, bottom: 8 }}
          onClick={(state) => {
            const payload = (state as { activePayload?: Array<{ payload?: ExposureSample }> })
              ?.activePayload?.[0]?.payload;
            if (payload?.sample_id && onSelectSample) {
              onSelectSample(payload.sample_id);
            }
          }}
        >
          <CartesianGrid stroke="#263854" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#94A3B8', fontSize: 11 }}
            axisLine={{ stroke: '#334A6E' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#94A3B8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            unit=" m"
          />
          <Tooltip
            cursor={{ fill: 'rgba(245, 158, 11, 0.08)' }}
            contentStyle={{
              backgroundColor: '#172338',
              borderColor: '#334A6E',
              borderRadius: 8,
              color: '#F1F5F9',
              fontSize: 12,
            }}
            formatter={(value: number | string, _name: string, item: { payload?: ExposureSample }) => {
              const s = item.payload;
              return [
                `${formatVisibilityMeters(typeof value === 'number' ? value : undefined, 1)} · Score ${formatExperimentalScore(s?.low_visibility_score, 4)} (uncalibrated)`,
                'Abs. Disagreement',
              ];
            }}
          />
          <Bar dataKey="absolute_disagreement_m" radius={[4, 4, 0, 0]} maxBarSize={36}>
            {sorted.map((sample) => (
              <Cell
                key={sample.sample_id}
                fill={
                  sample.sample_id === selectedSampleId
                    ? '#FCD34D'
                    : sample.experimental_flag
                      ? '#C084FC'
                      : '#F59E0B'
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
