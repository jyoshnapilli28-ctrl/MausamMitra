import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
};

export function LoadingSpinner({
  label = 'Loading…',
  size = 'md',
  className = '',
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 text-sm text-frost-muted ${className}`.trim()}
    >
      <Loader2 className={`animate-spin text-frost-accent ${SIZE_CLASSES[size]}`} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
