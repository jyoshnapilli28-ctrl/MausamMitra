import type { ApiError } from '@/api/errors';
import { AlertBanner, type AlertVariant } from '@/components/ui/AlertBanner';

interface AnalysisErrorStateProps {
  error: ApiError;
  contextLabel: string;
}

const TITLES: Record<ApiError['kind'], { title: string; variant: AlertVariant }> = {
  validation: { title: 'Request validation rejected (HTTP 422)', variant: 'error' },
  busy: { title: 'Analysis engine busy (HTTP 429)', variant: 'busy' },
  upstream: { title: 'Upstream provider unavailable (HTTP 502)', variant: 'error' },
  server: { title: 'Backend internal error (HTTP 500)', variant: 'error' },
  network: { title: 'Network or CORS connection error', variant: 'error' },
  timeout: { title: 'Client request timed out', variant: 'warning' },
  cancelled: { title: 'Request cancelled in browser', variant: 'cancelled' },
  invalid_response: { title: 'Invalid backend response payload', variant: 'error' },
  http: { title: 'Unexpected HTTP error', variant: 'error' },
};

export function AnalysisErrorState({ error, contextLabel }: AnalysisErrorStateProps) {
  const meta = TITLES[error.kind];
  const isDistanceLimitError =
    error.kind === 'validation' &&
    /distance|route.*long|too long|exceeds?\s+maximum/i.test(error.message) &&
    !/600\s*km/i.test(error.message);

  return (
    <AlertBanner variant={meta.variant} title={`${contextLabel}: ${meta.title}`} requestId={error.requestId}>
      <p>{error.message}</p>
      {isDistanceLimitError ? (
        <p className="mt-1.5 text-[11px] text-frost-muted">
          Prototype limit: routes must be <strong>600 km or less</strong>. Select closer origin and
          destination points within Northern India (24°–33°N, 73°–85°E).
        </p>
      ) : null}
      {error.fieldErrors.length > 1 ? (
        <ul className="mt-1.5 list-inside list-disc space-y-0.5">
          {error.fieldErrors.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {error.kind === 'cancelled' || error.kind === 'timeout' ? (
        <p className="mt-1.5 text-[11px] text-frost-muted">
          Important: Stopping the request in the browser does not guarantee that backend upstream
          processing has terminated immediately.
        </p>
      ) : null}
    </AlertBanner>
  );
}
