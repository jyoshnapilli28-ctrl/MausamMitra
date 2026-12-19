import { FlaskConical } from 'lucide-react';

export function DisclaimerBanner() {
  return (
    <aside
      aria-label="Experimental research disclaimer"
      className="border-b border-frost-warn/30 bg-frost-warn/10 px-4 py-2 text-xs text-amber-100 sm:px-6"
    >
      <div className="mx-auto flex max-w-7xl items-start gap-2 sm:items-center">
        <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-frost-warn sm:mt-0" aria-hidden="true" />
        <p className="leading-snug">
          <strong className="font-semibold text-amber-200">Experimental Prototype:</strong>{' '}
          FrostRoute provides weather estimates for research exploration only — not validated on
          forecast inputs or road-level observations, and not a navigation or travel safety
          assessment. Zero experimental flags do not indicate safe travel conditions.
        </p>
      </div>
    </aside>
  );
}
