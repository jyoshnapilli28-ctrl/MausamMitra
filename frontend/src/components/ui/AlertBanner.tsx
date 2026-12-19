import type { ReactNode } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  Clock,
  Info,
} from 'lucide-react';

export type AlertVariant = 'info' | 'warning' | 'error' | 'busy' | 'partial' | 'cancelled';

const VARIANT_STYLES: Record<
  AlertVariant,
  { container: string; iconClass: string; role: 'alert' | 'status'; Icon: typeof Info }
> = {
  info: {
    container: 'border-frost-accent/35 bg-frost-accent/10 text-sky-100',
    iconClass: 'text-frost-accent',
    role: 'status',
    Icon: Info,
  },
  warning: {
    container: 'border-frost-warn/40 bg-frost-warn/10 text-amber-100',
    iconClass: 'text-frost-warn',
    role: 'status',
    Icon: AlertTriangle,
  },
  partial: {
    container: 'border-frost-warn/45 bg-frost-warn/12 text-amber-100',
    iconClass: 'text-frost-warn',
    role: 'status',
    Icon: AlertTriangle,
  },
  busy: {
    container: 'border-frost-warn/45 bg-frost-warn/10 text-amber-100',
    iconClass: 'text-frost-warn',
    role: 'alert',
    Icon: Clock,
  },
  error: {
    container: 'border-frost-danger/45 bg-frost-danger/10 text-rose-100',
    iconClass: 'text-frost-danger',
    role: 'alert',
    Icon: AlertCircle,
  },
  cancelled: {
    container: 'border-frost-border-strong bg-frost-elevated/70 text-frost-text',
    iconClass: 'text-frost-muted',
    role: 'status',
    Icon: Ban,
  },
};

interface AlertBannerProps {
  variant: AlertVariant;
  title: string;
  children?: ReactNode;
  requestId?: string;
  action?: ReactNode;
  className?: string;
}

export function AlertBanner({
  variant,
  title,
  children,
  requestId,
  action,
  className = '',
}: AlertBannerProps) {
  const style = VARIANT_STYLES[variant];
  const Icon = style.Icon;

  return (
    <div
      role={style.role}
      aria-live={style.role === 'alert' ? 'assertive' : 'polite'}
      className={`rounded-lg border px-4 py-3 text-sm ${style.container} ${className}`.trim()}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconClass}`} aria-hidden="true" />
          <div className="min-w-0 space-y-1">
            <p className="font-semibold leading-snug">{title}</p>
            {children ? (
              <div className="text-xs leading-relaxed text-frost-text/90">{children}</div>
            ) : null}
            {requestId ? (
              <p className="frost-num font-mono text-[11px] text-frost-muted">
                Request ID: {requestId}
              </p>
            ) : null}
          </div>
        </div>
        {action ? <div className="shrink-0 sm:self-center">{action}</div> : null}
      </div>
    </div>
  );
}
