import { awareIsoToUtcIso, istInputToAwareIso } from '@/lib/time';

interface ReferenceTimeInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextIstLocal: string) => void;
  error?: string | null;
  helperText?: string;
}

export function ReferenceTimeInput({
  id,
  label,
  value,
  onChange,
  error,
  helperText,
}: ReferenceTimeInputProps) {
  const aware = istInputToAwareIso(value);
  const utcPreview = aware ? awareIsoToUtcIso(aware) : null;

  return (
    <div className="space-y-1.5 text-xs">
      <label htmlFor={id} className="block font-medium text-frost-muted">
        {label} <span className="text-frost-subtle">(IST / UTC+05:30)</span>
      </label>
      <input
        id={id}
        type="datetime-local"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        className={`frost-num w-full rounded-lg border bg-frost-bg px-3 py-2 font-mono text-sm text-frost-text focus:outline-none ${
          error
            ? 'border-frost-danger focus:border-frost-danger'
            : 'border-frost-border focus:border-frost-accent'
        }`}
      />
      {utcPreview ? (
        <details className="text-[11px] text-frost-subtle">
          <summary className="cursor-pointer">Technical timestamp details</summary>
          <p className="frost-num mt-1 font-mono">
            Aware ISO: {aware} · UTC: {utcPreview}
          </p>
        </details>
      ) : null}
      {helperText ? <p className="text-[11px] text-frost-subtle">{helperText}</p> : null}
      {error ? (
        <p role="alert" className="text-[11px] text-frost-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
