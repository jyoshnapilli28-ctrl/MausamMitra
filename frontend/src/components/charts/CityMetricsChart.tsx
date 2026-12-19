import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CityTestMetricRow } from '@/data/reportSnapshot.generated';
import { formatMetric, formatVisibilityMeters } from '@/lib/format';

interface CityMetricsChartProps {
  rows: CityTestMetricRow[];
  mode: 'mae' | 'classification';
}

export function CityMetricsChart({ rows, mode }: CityMetricsChartProps) {
  return (
    <div
      className="h-72 w-full"
      role="img"
      aria-label={
        mode === 'mae'
          ? 'Bar chart of 2025 independent test regression MAE by pilot station city'
          : 'Grouped bar chart of 2025 independent test precision, recall, and F1 by pilot station city'
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        {mode === 'mae' ? (
          <BarChart data={rows} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid stroke="#263854" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="city"
              tick={{ fill: '#94A3B8', fontSize: 12 }}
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
              cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
              contentStyle={{
                backgroundColor: '#172338',
                borderColor: '#334A6E',
                borderRadius: 8,
                color: '#F1F5F9',
                fontSize: 12,
              }}
              formatter={(value: number | string, name: string) => [
                typeof value === 'number' ? formatVisibilityMeters(value, 1) : value,
                name,
              ]}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: '#94A3B8', paddingTop: 8 }} />
            <Bar dataKey="mae" name="MAE (m)" fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={42} />
            <Bar
              dataKey="low_visibility_mae"
              name="Low-Visibility MAE (m)"
              fill="#C084FC"
              radius={[4, 4, 0, 0]}
              maxBarSize={42}
            />
          </BarChart>
        ) : (
          <BarChart data={rows} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid stroke="#263854" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="city"
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              axisLine={{ stroke: '#334A6E' }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 1]}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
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
              formatter={(value: number | string, name: string) => [
                typeof value === 'number' ? formatMetric(value, 4) : value,
                name,
              ]}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: '#94A3B8', paddingTop: 8 }} />
            <Bar dataKey="precision" name="Precision" fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="recall" name="Recall" fill="#34D399" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="f1" name="F1 Score" fill="#C084FC" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
