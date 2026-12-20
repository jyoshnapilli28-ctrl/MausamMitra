import type { ReactNode } from 'react';
import { Card } from './Card';
import { StatusBadge, type BadgeTone } from './StatusBadge';

export type MetricProvenance = 'historical' | 'live' | 'experimental' | 'prototype';

const PROVENANCE_META: Record<MetricProvenance, { label: string; tone: BadgeTone }> = {
  historical: { label: 'Historical Eval', tone: 'historical' },
  live: { label: 'Live Provider', tone: 'info' },
  experimental: { label: 'Experimental ML', tone: 'experimental' },
  prototype: { label: 'Prototype Spec', tone: 'neutral' },
};

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  detail?: string;
  provenance?: MetricProvenance;
  icon?: ReactNode;
  className?: string;
}

export function MetricCard({
  label,
  value,
  unit,
  detail,
  provenance,
  icon,
  className = '',
}: MetricCardProps) {
  const badge = provenance ? PROVENANCE_META[provenance] : null;

  return (
    <Card className={`p-4 transition-colors duration-150 hover:border-frost-border-strong ${className}`.trim()}>
      <div className="flex min-w-0 items-start justify-between gap-2">
        <span className="min-w-0 break-words text-xs font-medium uppercase tracking-wider text-frost-muted">
          {label}
        </span>
        {icon ? (
          <span aria-hidden="true" className="text-frost-accent">
            {icon}
          </span>
        ) : null}
      </div>

      <div className="mt-2 flex min-w-0 flex-wrap items-baseline gap-1.5">
        <span className="frost-num text-2xl font-semibold tracking-tight text-frost-text">
          {value}
        </span>
        {unit ? <span className="text-xs font-medium text-frost-muted">{unit}</span> : null}
      </div>

      {(detail || badge) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {detail ? <span className="text-xs text-frost-subtle">{detail}</span> : <span />}
          {badge ? <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge> : null}
        </div>
      )}
    </Card>
  );
}
