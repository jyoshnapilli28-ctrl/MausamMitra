import { useId, type ReactNode } from 'react';

interface TableScrollAreaProps {
  label: string;
  children: ReactNode;
  className?: string;
}

export function TableScrollArea({
  label,
  children,
  className = '',
}: TableScrollAreaProps) {
  const instructionsId = useId();

  return (
    <div className={`min-w-0 max-w-full ${className}`.trim()}>
      <div
        role="region"
        aria-label={label}
        aria-describedby={instructionsId}
        tabIndex={0}
        className="research-table-scroll min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-lg border border-frost-border bg-frost-bg/40 focus-visible:outline-offset-2"
      >
        {children}
      </div>
      <p id={instructionsId} className="sr-only">
        Scroll horizontally to view every table column. Use a touch swipe or keyboard arrow keys.
      </p>
    </div>
  );
}
