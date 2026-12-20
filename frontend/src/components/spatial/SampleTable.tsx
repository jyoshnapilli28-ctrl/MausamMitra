import type { ExposureSample } from '@/api/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  formatCoordinate,
  formatDistanceKm,
  formatDurationMinutes,
  formatExperimentalScore,
  formatNumber,
  formatPercent,
  formatVisibilityMeters,
} from '@/lib/format';
import { formatIstTimestamp } from '@/lib/time';
import { TableScrollArea } from '@/components/ui/TableScrollArea';

interface SampleTableProps {
  samples: ExposureSample[];
  selectedSampleId: number | null;
  onSelectSample: (sampleId: number) => void;
}

export function SampleTable({
  samples,
  selectedSampleId,
  onSelectSample,
}: SampleTableProps) {
  return (
    <TableScrollArea
      label="Weather and experimental ML visibility samples along route"
      className="max-h-96 overflow-y-auto"
    >
      <table className="min-w-full border-collapse text-xs">
        <caption className="sr-only">
          Weather and experimental ML visibility samples along route
        </caption>
        <thead className="sticky top-0 z-10 bg-frost-elevated text-frost-muted">
          <tr>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-left font-semibold">
              Sample
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-right font-semibold">
              Dist (km)
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-right font-semibold">
              Elapsed
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-left font-semibold">
              Coordinates
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-left font-semibold">
              Sim Time (IST)
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-left font-semibold">
              Forecast Time (IST)
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-right font-semibold">
              Temp / RH
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-right font-semibold text-frost-accent">
              Provider Vis
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-right font-semibold text-frost-ml">
              ML Vis (Exp.)
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-right font-semibold text-frost-warn">
              Disagree.
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-right font-semibold">
              Score*
            </th>
            <th scope="col" className="whitespace-nowrap border-b border-frost-border px-3 py-2.5 text-center font-semibold">
              Flag
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-frost-border/60">
          {samples.length === 0 ? (
            <tr>
              <td colSpan={12} className="px-3 py-8 text-center text-frost-muted">
                No successful samples returned.
              </td>
            </tr>
          ) : (
            samples.map((sample) => {
              const isSelected = sample.sample_id === selectedSampleId;
              return (
                <tr
                  key={sample.sample_id}
                  onClick={() => onSelectSample(sample.sample_id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectSample(sample.sample_id);
                    }
                  }}
                  tabIndex={0}
                  aria-selected={isSelected}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-frost-accent/15'
                      : 'hover:bg-frost-elevated/45'
                  }`}
                >
                  <td className="frost-num whitespace-nowrap px-3 py-2 font-mono font-semibold text-frost-text">
                    #{sample.sample_id}
                  </td>
                  <td className="frost-num whitespace-nowrap px-3 py-2 text-right font-mono">
                    {formatDistanceKm(sample.distance_from_origin_km, 1)}
                  </td>
                  <td className="frost-num whitespace-nowrap px-3 py-2 text-right font-mono text-frost-muted">
                    {formatDurationMinutes(sample.simulated_elapsed_minutes)}
                  </td>
                  <td className="frost-num whitespace-nowrap px-3 py-2 font-mono text-[11px] text-frost-muted">
                    {formatCoordinate(sample.latitude, 4)}, {formatCoordinate(sample.longitude, 4)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-[11px] text-frost-muted">
                    {formatIstTimestamp(sample.simulated_timestamp, { includeOffset: false })}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-[11px] text-frost-muted">
                    {formatIstTimestamp(sample.forecast_timestamp, { includeOffset: false })}
                  </td>
                  <td className="frost-num whitespace-nowrap px-3 py-2 text-right font-mono text-frost-muted">
                    {formatNumber(sample.temperature_c, 1)}°C / {formatPercent(sample.relative_humidity_pct, 0)}
                  </td>
                  <td className="frost-num whitespace-nowrap px-3 py-2 text-right font-mono font-medium text-frost-accent">
                    {formatVisibilityMeters(sample.provider_visibility_m, 0)}
                  </td>
                  <td className="frost-num whitespace-nowrap px-3 py-2 text-right font-mono font-medium text-frost-ml">
                    {formatVisibilityMeters(sample.ml_visibility_m, 0)}
                  </td>
                  <td className="frost-num whitespace-nowrap px-3 py-2 text-right font-mono text-frost-warn">
                    {formatVisibilityMeters(sample.absolute_disagreement_m, 0)}
                  </td>
                  <td className="frost-num whitespace-nowrap px-3 py-2 text-right font-mono">
                    {formatExperimentalScore(sample.low_visibility_score, 4)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-center">
                    <StatusBadge tone={sample.experimental_flag ? 'warning' : 'neutral'}>
                      {sample.experimental_flag ? 'Flag' : 'None'}
                    </StatusBadge>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </TableScrollArea>
  );
}
