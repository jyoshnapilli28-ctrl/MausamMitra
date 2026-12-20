import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <div
      className={`min-w-0 rounded-xl border border-frost-border bg-frost-surface shadow-card ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`min-w-0 border-b border-frost-border/80 px-5 py-4 ${className}`.trim()}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={`break-words text-sm font-semibold tracking-wide text-frost-text ${className}`.trim()}>
      {children}
    </h2>
  );
}

export function CardDescription({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`mt-1 break-words text-xs leading-relaxed text-frost-muted ${className}`.trim()}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`min-w-0 px-5 py-4 ${className}`.trim()}>{children}</div>;
}
