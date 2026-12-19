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
import type { CalibrationBinRow } from '@/data/reportSnapshot.generated';
import { formatMetric } from '@/lib/format';

interface CalibrationChartProps {
  bins: CalibrationBinRow[];
}

export function CalibrationChart({ bins }: CalibrationChartProps) {
  const maxVal = Math.max(
    0.6,
    ...bins.map((b) => Math.max(b.mean_predicted_score, b.observed_positive_fraction))
  );
  const domainMax = Math.min(1, Number((Math.ceil(maxVal * 10) / 10).toFixed(1)));

  const diagonalData = [
    { mean_predicted_score: 0, ideal: 0 },
    { mean_predicted_score: domainMax, ideal: domainMax },
  ];

  const merged = [
    ...bins.map((bin) => ({
      mean_predicted_score: bin.mean_predicted_score,
      observed_positive_fraction: bin.observed_positive_fraction,
      ideal: bin.mean_predicted_score,
    })),
  ];

  void diagonalData;

  return (
    <div
      className="h-72 w-full"
      role="img"
      aria-label="Reliability diagram comparing mean predicted experimental score to observed positive fraction in 2025 historical test bins"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={merged} margin={{ top: 14, right: 20, left: 4, bottom: 12 }}>
          <CartesianGrid stroke="#263854" strokeDasharray="3 3" />
          <XAxis
            dataKey="mean_predicted_score"
            type="number"
            domain={[0, domainMax]}
            tick={{ fill: '#94A3B8', fontSize: 11 }}
            axisLine={{ stroke: '#334A6E' }}
            tickFormatter={(v: number) => v.toFixed(2)}
            label={{
              value: 'Mean Predicted Experimental Score',
              position: 'insideBottom',
              offset: -6,
              fill: '#94A3B8',
              fontSize: 11,
            }}
          />
          <YAxis
            domain={[0, domainMax]}
            tick={{ fill: '#94A3B8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => v.toFixed(2)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#172338',
              borderColor: '#334A6E',
              borderRadius: 8,
              color: '#F1F5F9',
              fontSize: 12,
            }}
            labelFormatter={(label: number) => `Mean Score: ${formatMetric(Number(label), 5)}`}
            formatter={(value: number | string, name: string) => [
              typeof value === 'number' ? formatMetric(value, 5) : value,
              name,
            ]}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94A3B8', paddingTop: 12 }} />
          <Line
            type="linear"
            dataKey="ideal"
            name="Ideal Calibration (y = x)"
            stroke="#64748B"
            strokeDasharray="5 5"
            strokeWidth={1.5}
            dot={false}
            activeDot={false}
          />
          <Line
            type="monotone"
            dataKey="observed_positive_fraction"
            name="Observed Positive Fraction"
            stroke="#C084FC"
            strokeWidth={2}
            dot={{ r: 4, fill: '#C084FC' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
