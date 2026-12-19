import type { ReactNode } from 'react';
import { Card } from './Card';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <Card
      className={`flex flex-col items-center justify-center border-dashed px-6 py-10 text-center ${className}`.trim()}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-frost-border bg-frost-elevated text-frost-accent"
        >
          {icon}
        </div>
      ) : null}
      <h3 className="text-sm font-semibold text-frost-text">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-frost-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </Card>
  );
}
