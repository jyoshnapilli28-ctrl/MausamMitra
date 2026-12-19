import { API_CONFIG } from '@/config/env';
import {
  ApiError,
  createCancelledError,
  createInvalidResponseError,
  createNetworkError,
  createTimeoutError,
  parseHttpError,
} from './errors';

export interface RequestOptions<T> {
  method: 'GET' | 'POST';
  path: string;
  query?: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  baseUrl?: string;
  validate: (data: unknown) => T;
}

function buildUrl(baseUrl: string, path: string, query?: Record<string, string>): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${normalizedBase}${normalizedPath}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

function safeParseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch {
    return { ok: false };
  }
}

/**
 * Shared HTTP client for FrostRoute's FastAPI backend.
 *
 * - Sends only Content-Type: application/json on POST to match backend CORS allow_headers.
 * - Supports caller AbortSignal plus configurable client timeout.
 * - Aborting a browser request does NOT guarantee backend processing terminates.
 */
export async function apiRequest<T>(options: RequestOptions<T>): Promise<T> {
  const {
    method,
    path,
    query,
    body,
    signal: externalSignal,
    timeoutMs = API_CONFIG.timeoutMs,
    baseUrl = API_CONFIG.baseUrl,
    validate,
  } = options;

  if (externalSignal?.aborted) {
    throw createCancelledError(path);
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timeoutHandle = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let serializedBody: string | undefined;
  const headers: HeadersInit =
    method === 'POST' ? { 'Content-Type': 'application/json' } : {};

  if (method === 'POST' && body !== undefined) {
    try {
      serializedBody = JSON.stringify(body);
    } catch (error) {
      globalThis.clearTimeout(timeoutHandle);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
      throw new ApiError({
        kind: 'validation',
        message: 'Failed to serialize request payload as JSON.',
        cause: error,
      });
    }
  }

  const url = buildUrl(baseUrl, path, query);

  try {
    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: serializedBody,
        signal: controller.signal,
      });
    } catch (error) {
      if (timedOut) {
        throw createTimeoutError(timeoutMs, path);
      }
      if (externalSignal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
        throw createCancelledError(path);
      }
      throw createNetworkError(path, error);
    }

    const rawText = await response.text();
    const parsed = rawText.length > 0 ? safeParseJson(rawText) : { ok: false as const };

    if (!response.ok) {
      throw parseHttpError(response.status, parsed.ok ? parsed.value : undefined, response);
    }

    if (!parsed.ok) {
      throw createInvalidResponseError(
        rawText.length === 0 ? 'Empty response body' : 'Malformed JSON payload',
        response.status
      );
    }

    return validate(parsed.value);
  } finally {
    globalThis.clearTimeout(timeoutHandle);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
