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
import { formatNumber } from '@/lib/format';

export interface YearSplitDatum {
  year: string;
  rows: number;
  split: 'Training' | 'Validation' | 'Test (partial year)';
}

const SPLIT_COLORS: Record<YearSplitDatum['split'], string> = {
  Training: '#38BDF8',
  Validation: '#67E8F9',
  'Test (partial year)': '#C084FC',
};

interface TemporalSplitsChartProps {
  data: YearSplitDatum[];
  metricLabel: string;
}

export function TemporalSplitsChart({ data, metricLabel }: TemporalSplitsChartProps) {
  return (
    <div className="space-y-3">
      <div
        className="h-64 w-full"
        role="img"
        aria-label={`Bar chart showing ${metricLabel} across chronological training, validation, and test years`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid stroke="#263854" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="year"
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              axisLine={{ stroke: '#334A6E' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
            />
            <Tooltip
              cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
              contentStyle={{
                backgroundColor: '#172338',
                borderColor: '#334A6E',
                borderRadius: 8,
                color: '#F1F5F9',
                fontSize: 12,
              }}
              formatter={(value: number | string, _name: string, item: { payload?: YearSplitDatum }) => [
                formatNumber(typeof value === 'number' ? value : undefined),
                `${metricLabel} · ${item.payload?.split ?? ''}`,
              ]}
            />
            <Bar dataKey="rows" radius={[4, 4, 0, 0]} maxBarSize={56}>
              {data.map((entry) => (
                <Cell key={entry.year} fill={SPLIT_COLORS[entry.split]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-frost-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8]" aria-hidden="true" />
          Training (2021–2023)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#67E8F9]" aria-hidden="true" />
          Validation (2024)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#C084FC]" aria-hidden="true" />
          Independent Test (Jan 1–Aug 24, 2025 · partial year)
        </span>
      </div>
    </div>
  );
}
