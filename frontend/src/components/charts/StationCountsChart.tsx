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
import { formatNumber } from '@/lib/format';

export interface StationChartDatum {
  city: string;
  raw_rows: number;
  cleaned_rows?: number | null;
}

interface StationCountsChartProps {
  data: StationChartDatum[];
  hasCleaned: boolean;
}

export function StationCountsChart({ data, hasCleaned }: StationCountsChartProps) {
  return (
    <div
      className="h-72 w-full"
      role="img"
      aria-label="Bar chart of historical observation counts by pilot weather station"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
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
            formatter={(value: number | string, name: string) => [
              typeof value === 'number' ? formatNumber(value) : value,
              name,
            ]}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94A3B8', paddingTop: 8 }} />
          <Bar
            dataKey="raw_rows"
            name="Raw NOAA Rows"
            fill="#38BDF8"
            radius={[4, 4, 0, 0]}
            maxBarSize={42}
          />
          {hasCleaned ? (
            <Bar
              dataKey="cleaned_rows"
              name="Cleaned Rows"
              fill="#67E8F9"
              radius={[4, 4, 0, 0]}
              maxBarSize={42}
            />
          ) : null}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
