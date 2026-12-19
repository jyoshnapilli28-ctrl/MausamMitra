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
import type { ValidationModelRow } from '@/data/reportSnapshot.generated';
import { formatVisibilityMeters } from '@/lib/format';

const MODEL_LABELS: Record<string, string> = {
  dummy: 'Dummy Baseline',
  linear_regression: 'Linear Regression',
  random_forest: 'Random Forest',
  hist_gradient_boosting: 'HistGradientBoosting',
};

interface ModelComparisonChartProps {
  models: ValidationModelRow[];
}

export function formatModelName(modelKey: string): string {
  return MODEL_LABELS[modelKey] ?? modelKey;
}

export function ModelComparisonChart({ models }: ModelComparisonChartProps) {
  const chartData = models.map((row) => ({
    name: formatModelName(row.model),
    mae: Number(row.mae.toFixed(1)),
    rmse: Number(row.rmse.toFixed(1)),
    low_visibility_mae: Number(row.low_visibility_mae.toFixed(1)),
  }));

  return (
    <div
      className="h-72 w-full"
      role="img"
      aria-label="Grouped bar chart comparing 2024 validation MAE, RMSE, and low-visibility MAE across four regression models"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
          <CartesianGrid stroke="#263854" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="name"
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
          <Bar dataKey="mae" name="Validation MAE (m)" fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={32} />
          <Bar dataKey="rmse" name="Validation RMSE (m)" fill="#67E8F9" radius={[4, 4, 0, 0]} maxBarSize={32} />
          <Bar
            dataKey="low_visibility_mae"
            name="Low-Visibility MAE (<1,000 m)"
            fill="#C084FC"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
