import type { FastApiValidationErrorItem } from './types';

export type ApiErrorKind =
  | 'validation'
  | 'busy'
  | 'upstream'
  | 'server'
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'invalid_response'
  | 'http';

export interface ApiErrorInit {
  kind: ApiErrorKind;
  message: string;
  status?: number;
  requestId?: string;
  fieldErrors?: string[];
  retryAfterSeconds?: number;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly requestId?: string;
  readonly fieldErrors: string[];
  readonly retryAfterSeconds?: number;

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = 'ApiError';
    this.kind = init.kind;
    this.status = init.status;
    this.requestId = init.requestId;
    this.fieldErrors = init.fieldErrors ?? [];
    this.retryAfterSeconds = init.retryAfterSeconds;
    if ('cause' in init && init.cause !== undefined) {
      Object.defineProperty(this, 'cause', {
        value: init.cause,
        enumerable: false,
        configurable: true,
      });
    }
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidationItem(item: unknown): item is FastApiValidationErrorItem {
  return (
    isRecord(item) &&
    Array.isArray(item.loc) &&
    item.loc.every((part) => typeof part === 'string' || typeof part === 'number') &&
    typeof item.msg === 'string' &&
    typeof item.type === 'string'
  );
}

export function formatValidationErrors(items: FastApiValidationErrorItem[]): string[] {
  return items.map((item) => {
    const loc = item.loc.filter((part) => part !== 'body' && part !== 'query').join('.');
    return loc ? `${loc}: ${item.msg}` : item.msg;
  });
}

function extractRequestId(body: unknown): string | undefined {
  if (isRecord(body) && typeof body.request_id === 'string' && body.request_id.trim().length > 0) {
    return body.request_id;
  }
  return undefined;
}

function extractRetryAfter(response: Response): number | undefined {
  const raw = response.headers.get('Retry-After');
  if (!raw) return undefined;
  const seconds = Number.parseInt(raw, 10);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
}

/**
 * Parses HTTP error responses into typed ApiError instances without assuming
 * CORS-restricted custom headers are readable across origins. Request IDs are
 * extracted from JSON bodies where the backend provides them (429 and 500).
 */
export function parseHttpError(status: number, body: unknown, response?: Response): ApiError {
  const requestId = extractRequestId(body);
  const retryAfterSeconds = response ? extractRetryAfter(response) : undefined;
  const rawDetail = isRecord(body) ? body.detail : undefined;

  if (status === 422) {
    if (Array.isArray(rawDetail) && rawDetail.every(isValidationItem)) {
      const fieldErrors = formatValidationErrors(rawDetail);
      return new ApiError({
        kind: 'validation',
        status,
        requestId,
        fieldErrors,
        message:
          fieldErrors.length > 0
            ? `Request validation failed: ${fieldErrors.join('; ')}`
            : 'Request validation failed (HTTP 422).',
      });
    }

    const detail =
      typeof rawDetail === 'string' && rawDetail.trim().length > 0
        ? rawDetail
        : 'Request validation failed (HTTP 422).';

    return new ApiError({
      kind: 'validation',
      status,
      requestId,
      fieldErrors: [detail],
      message: detail,
    });
  }

  if (status === 429) {
    const detail =
      typeof rawDetail === 'string' && rawDetail.trim().length > 0
        ? rawDetail
        : 'Analysis engine is busy.';

    const waitNote = retryAfterSeconds
      ? ` Please wait at least ${retryAfterSeconds} seconds before retrying manually.`
      : ' Please wait briefly before retrying manually.';

    return new ApiError({
      kind: 'busy',
      status,
      requestId,
      retryAfterSeconds,
      message: `${detail} (process-local single-request analysis lock).${waitNote}`,
    });
  }

  if (status === 502) {
    const detail =
      typeof rawDetail === 'string' && rawDetail.trim().length > 0
        ? rawDetail
        : 'Upstream weather, routing, or geocoding provider unavailable.';

    return new ApiError({
      kind: 'upstream',
      status,
      requestId,
      message: detail,
    });
  }

  if (status >= 500) {
    const detail =
      typeof rawDetail === 'string' && rawDetail.trim().length > 0
        ? rawDetail
        : 'Internal server error.';

    return new ApiError({
      kind: 'server',
      status,
      requestId,
      message: detail,
    });
  }

  const fallbackDetail =
    typeof rawDetail === 'string' && rawDetail.trim().length > 0
      ? rawDetail
      : `Unexpected HTTP error (${status}).`;

  return new ApiError({
    kind: 'http',
    status,
    requestId,
    message: fallbackDetail,
  });
}

export function createTimeoutError(timeoutMs: number, endpoint: string): ApiError {
  return new ApiError({
    kind: 'timeout',
    message: `Client request to ${endpoint} timed out after ${Math.round(timeoutMs / 1000)}s. Note: client cancellation does not guarantee backend processing has stopped.`,
  });
}

export function createCancelledError(endpoint: string): ApiError {
  return new ApiError({
    kind: 'cancelled',
    message: `Request to ${endpoint} was cancelled in the browser. Backend processing may continue after disconnect.`,
  });
}

export function createNetworkError(endpoint: string, cause: unknown): ApiError {
  return new ApiError({
    kind: 'network',
    cause,
    message: `Network or CORS error reaching ${endpoint}. Verify the FastAPI backend is running and allows this origin.`,
  });
}

export function createInvalidResponseError(reason: string, status?: number): ApiError {
  return new ApiError({
    kind: 'invalid_response',
    status,
    message: `Invalid backend response: ${reason}`,
  });
}
