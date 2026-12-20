import { formatNumber } from '@/lib/format';
import { TableScrollArea } from '@/components/ui/TableScrollArea';

interface ConfusionMatrixProps {
  truePositives: number;
  trueNegatives: number;
  falsePositives: number;
  falseNegatives: number;
  subsetLabel: string;
}

export function ConfusionMatrix({
  truePositives,
  trueNegatives,
  falsePositives,
  falseNegatives,
  subsetLabel,
}: ConfusionMatrixProps) {
  const total = truePositives + trueNegatives + falsePositives + falseNegatives;

  const pct = (count: number) => (total > 0 ? `${((100 * count) / total).toFixed(2)}%` : '—');

  return (
    <div className="space-y-3">
      <TableScrollArea label={`Confusion matrix for ${subsetLabel}`}>
        <table
          className="w-full min-w-[340px] border-separate border-spacing-2 text-xs"
        >
          <thead>
            <tr>
              <th scope="col" className="p-2 text-left font-medium text-frost-subtle">
                Actual \ Predicted
              </th>
              <th
                scope="col"
                className="rounded-md border border-frost-border bg-frost-elevated px-3 py-2 text-center font-semibold text-frost-text"
              >
                Predicted Flag (&lt;1,000 m)
              </th>
              <th
                scope="col"
                className="rounded-md border border-frost-border bg-frost-elevated px-3 py-2 text-center font-semibold text-frost-text"
              >
                Predicted No Flag (≥1,000 m)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th
                scope="row"
                className="rounded-md border border-frost-border bg-frost-elevated px-3 py-3 text-left font-semibold text-frost-text"
              >
                Actual Low (&lt;1,000 m)
              </th>
              <td className="rounded-lg border border-frost-ok/45 bg-frost-ok/15 p-4 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-200">
                  True Positive (TP)
                </p>
                <p className="frost-num mt-1 font-mono text-2xl font-semibold text-frost-text">
                  {formatNumber(truePositives)}
                </p>
                <p className="frost-num mt-0.5 text-[11px] text-emerald-200/80">
                  {pct(truePositives)} of subset
                </p>
              </td>
              <td className="rounded-lg border border-frost-danger/45 bg-frost-danger/15 p-4 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-200">
                  False Negative (FN)
                </p>
                <p className="frost-num mt-1 font-mono text-2xl font-semibold text-frost-text">
                  {formatNumber(falseNegatives)}
                </p>
                <p className="frost-num mt-0.5 text-[11px] text-rose-200/80">
                  {pct(falseNegatives)} · missed low-vis
                </p>
              </td>
            </tr>
            <tr>
              <th
                scope="row"
                className="rounded-md border border-frost-border bg-frost-elevated px-3 py-3 text-left font-semibold text-frost-text"
              >
                Actual Normal (≥1,000 m)
              </th>
              <td className="rounded-lg border border-frost-warn/45 bg-frost-warn/15 p-4 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-200">
                  False Positive (FP)
                </p>
                <p className="frost-num mt-1 font-mono text-2xl font-semibold text-frost-text">
                  {formatNumber(falsePositives)}
                </p>
                <p className="frost-num mt-0.5 text-[11px] text-amber-200/80">
                  {pct(falsePositives)} · false flag
                </p>
              </td>
              <td className="rounded-lg border border-sky-400/35 bg-sky-500/10 p-4 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-200">
                  True Negative (TN)
                </p>
                <p className="frost-num mt-1 font-mono text-2xl font-semibold text-frost-text">
                  {formatNumber(trueNegatives)}
                </p>
                <p className="frost-num mt-0.5 text-[11px] text-sky-200/80">
                  {pct(trueNegatives)} of subset
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </TableScrollArea>

      <p className="text-xs leading-relaxed text-frost-muted">
        <strong className="text-frost-text">Practical meaning ({subsetLabel}):</strong> A false
        negative indicates a historical observation below 1,000 m that the classifier did not flag;
        a false positive indicates an observation at or above 1,000 m that received an experimental
        flag. Neither count establishes travel safety or real-world warning adequacy.
      </p>
    </div>
  );
}
