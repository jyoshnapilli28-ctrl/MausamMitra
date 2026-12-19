import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ThresholdMetricRow } from '@/data/reportSnapshot.generated';
import { formatMetric } from '@/lib/format';

interface ThresholdCurveChartProps {
  rows: ThresholdMetricRow[];
  operatingThreshold: number;
  selectedThreshold: number;
}

export function ThresholdCurveChart({
  rows,
  operatingThreshold,
  selectedThreshold,
}: ThresholdCurveChartProps) {
  return (
    <div
      className="h-72 w-full"
      role="img"
      aria-label="Line chart of 2024 validation precision, recall, and F1 score across classifier thresholds from 0.10 to 0.90"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 14, right: 20, left: 4, bottom: 8 }}>
          <CartesianGrid stroke="#263854" strokeDasharray="3 3" />
          <XAxis
            dataKey="threshold"
            type="number"
            domain={[0.1, 0.9]}
            tickCount={9}
            tick={{ fill: '#94A3B8', fontSize: 11 }}
            axisLine={{ stroke: '#334A6E' }}
            tickFormatter={(v: number) => v.toFixed(2)}
          />
          <YAxis
            domain={[0, 1]}
            tick={{ fill: '#94A3B8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#172338',
              borderColor: '#334A6E',
              borderRadius: 8,
              color: '#F1F5F9',
              fontSize: 12,
            }}
            labelFormatter={(label: number) => `Threshold: ${Number(label).toFixed(2)}`}
            formatter={(value: number | string, name: string) => [
              typeof value === 'number' ? formatMetric(value, 4) : value,
              name,
            ]}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94A3B8', paddingTop: 8 }} />
          <ReferenceLine
            x={operatingThreshold}
            stroke="#F59E0B"
            strokeDasharray="4 4"
            strokeWidth={2}
            label={{
              value: `Operating ${operatingThreshold.toFixed(2)}`,
              position: 'insideTopRight',
              fill: '#FCD34D',
              fontSize: 11,
            }}
          />
          {selectedThreshold !== operatingThreshold ? (
            <ReferenceLine
              x={selectedThreshold}
              stroke="#67E8F9"
              strokeWidth={1.5}
              label={{
                value: `Inspect ${selectedThreshold.toFixed(2)}`,
                position: 'insideBottomRight',
                fill: '#67E8F9',
                fontSize: 11,
              }}
            />
          ) : null}
          <Line
            type="monotone"
            dataKey="precision"
            name="Precision"
            stroke="#38BDF8"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="recall"
            name="Recall"
            stroke="#34D399"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="f1"
            name="F1 Score"
            stroke="#C084FC"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
