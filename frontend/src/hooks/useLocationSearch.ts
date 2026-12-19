import { useCallback, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { searchLocations } from '@/api/endpoints';
import { isApiError, type ApiError } from '@/api/errors';
import type { LocationSearchResponse } from '@/api/types';

export interface UseLocationSearchResult {
  search: (query: string) => Promise<LocationSearchResponse | undefined>;
  cancel: () => void;
  reset: () => void;
  data: LocationSearchResponse | undefined;
  error: ApiError | null;
  isSearching: boolean;
  isCancelled: boolean;
}

/**
 * Explicit-submission geocoding hook backed by GET /api/v1/locations/search.
 * Intentionally uses a manual mutation (never automatic keystroke queries)
 * to respect Nominatim's 1.1s serialized backend lock.
 */
export function useLocationSearch(): UseLocationSearchResult {
  const controllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  const mutation = useMutation<LocationSearchResponse, Error, string>({
    mutationKey: ['locations', 'search'],
    retry: false,
    mutationFn: async (rawQuery: string) => {
      const controller = new AbortController();
      controllerRef.current = controller;
      try {
        return await searchLocations(rawQuery, { signal: controller.signal });
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
        inFlightRef.current = false;
      }
    },
  });

  const search = useCallback(
    async (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      if (trimmed.length < 2 || inFlightRef.current) {
        return undefined;
      }
      inFlightRef.current = true;
      try {
        return await mutation.mutateAsync(trimmed);
      } catch {
        return undefined;
      }
    },
    [mutation]
  );

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    inFlightRef.current = false;
    mutation.reset();
  }, [mutation]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const error = mutation.error && isApiError(mutation.error) ? mutation.error : null;

  return {
    search,
    cancel,
    reset,
    data: mutation.data,
    error,
    isSearching: mutation.isPending,
    isCancelled: error?.kind === 'cancelled',
  };
}
