import { useQuery } from '@tanstack/react-query';
import { getHealth, getModelInfo, getRoot } from '@/api/endpoints';
import { isApiError, type ApiError } from '@/api/errors';
import type { HealthResponse, ModelInfoResponse, RootResponse } from '@/api/types';

export type LivenessState = 'checking' | 'live' | 'unreachable' | 'error';
export type ModelReadinessState = 'checking' | 'ready' | 'unavailable' | 'error';
export type ProviderAvailabilityState = 'not_checked';

export interface BackendStatusSummary {
  liveness: LivenessState;
  modelReadiness: ModelReadinessState;
  /**
   * External providers (Nominatim, OSRM, Open-Meteo) are NOT probed by GET /health.
   * Keep their status explicitly separate so backend liveness is never conflated
   * with upstream provider availability.
   */
  externalProviders: {
    nominatim: ProviderAvailabilityState;
    osrm: ProviderAvailabilityState;
    openMeteo: ProviderAvailabilityState;
  };
  /** Backend enforces a process-local threading.Lock (concurrency = 1), not a distributed lock. */
  concurrencyModel: 'process-local-single-worker-lock';
  root?: RootResponse;
  health?: HealthResponse;
  modelInfo?: ModelInfoResponse;
  healthError: ApiError | null;
  modelError: ApiError | null;
  rootError: ApiError | null;
  isFetching: boolean;
  refetchAll: () => Promise<void>;
}

function toApiError(error: unknown): ApiError | null {
  if (!error) return null;
  return isApiError(error) ? error : null;
}

export const BACKEND_QUERY_KEYS = {
  root: ['backend', 'root'] as const,
  health: ['backend', 'health'] as const,
  modelInfo: ['backend', 'modelInfo'] as const,
};

/**
 * Queries lightweight backend endpoints (/, /health, /api/v1/model/info).
 * Never executes expensive analysis endpoints on mount.
 */
export function useBackendStatus(options?: { enabled?: boolean }): BackendStatusSummary {
  const enabled = options?.enabled ?? true;

  const rootQuery = useQuery({
    queryKey: BACKEND_QUERY_KEYS.root,
    queryFn: ({ signal }) => getRoot({ signal }),
    enabled,
    staleTime: 30_000,
    retry: 1,
  });

  const healthQuery = useQuery({
    queryKey: BACKEND_QUERY_KEYS.health,
    queryFn: ({ signal }) => getHealth({ signal }),
    enabled,
    staleTime: 30_000,
    retry: 1,
  });

  const modelQuery = useQuery({
    queryKey: BACKEND_QUERY_KEYS.modelInfo,
    queryFn: ({ signal }) => getModelInfo({ signal }),
    enabled,
    staleTime: 60_000,
    retry: 1,
  });

  const healthErr = toApiError(healthQuery.error);
  let liveness: LivenessState = 'checking';
  if (healthQuery.isPending && !healthQuery.isError) {
    liveness = 'checking';
  } else if (healthQuery.isSuccess && healthQuery.data.status === 'healthy') {
    liveness = 'live';
  } else if (healthErr?.kind === 'network' || healthErr?.kind === 'timeout') {
    liveness = 'unreachable';
  } else if (healthQuery.isError) {
    liveness = 'error';
  }

  const modelErr = toApiError(modelQuery.error);
  let modelReadiness: ModelReadinessState = 'checking';
  if (modelQuery.isPending && !modelQuery.isError) {
    modelReadiness = 'checking';
  } else if (modelQuery.isSuccess) {
    modelReadiness = 'ready';
  } else if (modelErr?.kind === 'network' || modelErr?.kind === 'timeout') {
    modelReadiness = 'unavailable';
  } else if (modelQuery.isError) {
    modelReadiness = 'error';
  }

  const refetchAll = async () => {
    await Promise.allSettled([
      rootQuery.refetch(),
      healthQuery.refetch(),
      modelQuery.refetch(),
    ]);
  };

  return {
    liveness,
    modelReadiness,
    externalProviders: {
      nominatim: 'not_checked',
      osrm: 'not_checked',
      openMeteo: 'not_checked',
    },
    concurrencyModel: 'process-local-single-worker-lock',
    root: rootQuery.data,
    health: healthQuery.data,
    modelInfo: modelQuery.data,
    healthError: healthErr,
    modelError: modelErr,
    rootError: toApiError(rootQuery.error),
    isFetching: rootQuery.isFetching || healthQuery.isFetching || modelQuery.isFetching,
    refetchAll,
  };
}
