import type { ReactNode } from 'react';

export type BadgeTone =
  | 'neutral'
  | 'info'
  | 'healthy'
  | 'warning'
  | 'danger'
  | 'experimental'
  | 'historical';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'border-frost-border-strong bg-frost-elevated/80 text-frost-muted',
  info: 'border-frost-accent/40 bg-frost-accent/15 text-frost-accent-alt',
  healthy: 'border-frost-ok/40 bg-frost-ok/15 text-frost-ok',
  warning: 'border-frost-warn/40 bg-frost-warn/15 text-frost-warn',
  danger: 'border-frost-danger/40 bg-frost-danger/15 text-frost-danger',
  experimental: 'border-frost-ml/40 bg-frost-ml/15 text-frost-ml',
  historical: 'border-sky-400/35 bg-sky-500/10 text-sky-200',
};

interface StatusBadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function StatusBadge({
  tone = 'neutral',
  children,
  icon,
  className = '',
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-tight tracking-wide ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {icon ? (
        <span aria-hidden="true" className="shrink-0">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  );
}
