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
import type { ScenarioEntry } from '@/api/types';
import { formatNumber, formatPercent, formatVisibilityMeters } from '@/lib/format';
import { formatIstTimestamp } from '@/lib/time';

interface ScenarioComparisonChartProps {
  scenarios: ScenarioEntry[];
  metric: 'visibility' | 'disagreement' | 'flags' | 'coverage';
}

export function ScenarioComparisonChart({
  scenarios,
  metric,
}: ScenarioComparisonChartProps) {
  const data = scenarios.map((scenario) => ({
    label: `${scenario.scenario_id} (${formatIstTimestamp(scenario.reference_time, { includeOffset: false }).split(',')[1]?.trim() ?? ''})`,
    mean_provider_visibility_m: scenario.summary.mean_provider_visibility_m ?? null,
    mean_ml_visibility_m: scenario.summary.mean_ml_visibility_m ?? null,
    mean_disagreement_m: scenario.summary.mean_disagreement_m ?? null,
    experimental_flag_count: scenario.summary.experimental_flag_count ?? null,
    coverage_pct: scenario.summary.coverage_pct,
  }));

  return (
    <div
      className="h-64 w-full"
      role="img"
      aria-label={`Comparative bar chart of ${metric} across scenarios`}
    >
      <ResponsiveContainer width="100%" height="100%">
        {metric === 'visibility' ? (
          <BarChart data={data} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid stroke="#263854" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={{ stroke: '#334A6E' }} />
            <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} unit=" m" />
            <Tooltip
              contentStyle={{ backgroundColor: '#172338', borderColor: '#334A6E', borderRadius: 8, color: '#F1F5F9', fontSize: 12 }}
              formatter={(v: number | string, name: string) => [
                typeof v === 'number' ? formatVisibilityMeters(v, 1) : '—',
                name,
              ]}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: '#94A3B8', paddingTop: 8 }} />
            <Bar dataKey="mean_provider_visibility_m" name="Mean Provider Vis (m)" fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={44} />
            <Bar dataKey="mean_ml_visibility_m" name="Mean ML Vis Exp. (m)" fill="#C084FC" radius={[4, 4, 0, 0]} maxBarSize={44} />
          </BarChart>
        ) : metric === 'disagreement' ? (
          <BarChart data={data} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid stroke="#263854" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={{ stroke: '#334A6E' }} />
            <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} unit=" m" />
            <Tooltip
              contentStyle={{ backgroundColor: '#172338', borderColor: '#334A6E', borderRadius: 8, color: '#F1F5F9', fontSize: 12 }}
              formatter={(v: number | string) => [
                typeof v === 'number' ? formatVisibilityMeters(v, 1) : '—',
                'Mean Disagreement',
              ]}
            />
            <Bar dataKey="mean_disagreement_m" name="Mean Disagreement (m)" fill="#F59E0B" radius={[4, 4, 0, 0]} maxBarSize={56} />
          </BarChart>
        ) : metric === 'flags' ? (
          <BarChart data={data} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid stroke="#263854" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={{ stroke: '#334A6E' }} />
            <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#172338', borderColor: '#334A6E', borderRadius: 8, color: '#F1F5F9', fontSize: 12 }}
              formatter={(v: number | string) => [
                typeof v === 'number' ? formatNumber(v) : '—',
                'Experimental Flag Count',
              ]}
            />
            <Bar dataKey="experimental_flag_count" name="Experimental Flag Count" fill="#C084FC" radius={[4, 4, 0, 0]} maxBarSize={56} />
          </BarChart>
        ) : (
          <BarChart data={data} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid stroke="#263854" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={{ stroke: '#334A6E' }} />
            <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
            <Tooltip
              contentStyle={{ backgroundColor: '#172338', borderColor: '#334A6E', borderRadius: 8, color: '#F1F5F9', fontSize: 12 }}
              formatter={(v: number | string) => [
                typeof v === 'number' ? formatPercent(v, 2) : '—',
                'Sample Coverage',
              ]}
            />
            <Bar dataKey="coverage_pct" name="Sample Coverage (%)" fill="#67E8F9" radius={[4, 4, 0, 0]} maxBarSize={56} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
