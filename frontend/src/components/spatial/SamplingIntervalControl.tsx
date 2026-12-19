import { PROTOTYPE_LIMITS } from '@/config/env';

interface SamplingIntervalControlProps {
  id: string;
  value: number;
  onChange: (nextKm: number) => void;
  error?: string | null;
}

export function SamplingIntervalControl({
  id,
  value,
  onChange,
  error,
}: SamplingIntervalControlProps) {
  return (
    <div className="space-y-1.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="font-medium text-frost-muted">
          Sampling Interval (km)
        </label>
        <span className="frost-num font-mono font-semibold text-frost-accent-alt">
          {Number.isFinite(value) ? `${value} km` : '—'}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={PROTOTYPE_LIMITS.minIntervalKm}
          max={PROTOTYPE_LIMITS.maxIntervalKm}
          step={5}
          value={
            Number.isFinite(value)
              ? Math.min(PROTOTYPE_LIMITS.maxIntervalKm, Math.max(PROTOTYPE_LIMITS.minIntervalKm, value))
              : PROTOTYPE_LIMITS.defaultIntervalKm
          }
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Sampling interval slider in kilometers"
          className="flex-1 accent-frost-accent"
        />
        <input
          id={id}
          type="number"
          min={PROTOTYPE_LIMITS.minIntervalKm}
          max={PROTOTYPE_LIMITS.maxIntervalKm}
          step={1}
          value={Number.isFinite(value) ? value : ''}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-invalid={error ? true : undefined}
          className="frost-num w-20 rounded-lg border border-frost-border bg-frost-bg px-2.5 py-1.5 text-right font-mono text-sm text-frost-text focus:border-frost-accent focus:outline-none"
        />
      </div>
      <p className="text-[11px] text-frost-subtle">
        Allowed: {PROTOTYPE_LIMITS.minIntervalKm}–{PROTOTYPE_LIMITS.maxIntervalKm} km (default{' '}
        {PROTOTYPE_LIMITS.defaultIntervalKm} km). Larger intervals reduce external weather fetches.
      </p>
      {error ? (
        <p role="alert" className="text-[11px] text-frost-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
