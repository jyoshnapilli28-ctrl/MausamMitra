import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { compareScenarios } from '@/api/endpoints';
import { isApiError, type ApiError } from '@/api/errors';
import type { ScenarioComparisonRequest, ScenarioComparisonResponse } from '@/api/types';
import {
  getActiveExpensiveRequest,
  releaseExpensiveSlot,
  subscribeExpensiveRequest,
  tryAcquireExpensiveSlot,
  type ExpensiveRequestKind,
} from './analysisCoordinator';

export interface UseScenarioCompareResult {
  compare: (
    payload: ScenarioComparisonRequest
  ) => Promise<ScenarioComparisonResponse | undefined>;
  cancel: () => void;
  reset: () => void;
  data: ScenarioComparisonResponse | undefined;
  error: ApiError | null;
  isComparing: boolean;
  isBlockedByOtherRequest: boolean;
  activeExpensiveRequest: ExpensiveRequestKind | null;
  isPartial: boolean;
  isBusy: boolean;
  isCancelled: boolean;
  /** Client abort only stops waiting in the browser; backend work may continue. */
  cancellationGuaranteesBackendStop: false;
  concurrencyModel: 'process-local-single-worker-lock';
}

/**
 * Manual mutation for POST /api/v1/scenarios/compare.
 * - Never auto-runs on mount.
 * - Strictly disables automatic retries (retry: false).
 * - Guards against duplicate submissions while in flight.
 * - Preserves partial coverage responses and failed sample records verbatim.
 */
export function useScenarioCompare(): UseScenarioCompareResult {
  const controllerRef = useRef<AbortController | null>(null);
  const [activeExpensiveRequest, setActiveExpensiveRequest] = useState<ExpensiveRequestKind | null>(
    () => getActiveExpensiveRequest()
  );

  useEffect(() => {
    return subscribeExpensiveRequest(() => {
      setActiveExpensiveRequest(getActiveExpensiveRequest());
    });
  }, []);

  const mutation = useMutation<ScenarioComparisonResponse, Error, ScenarioComparisonRequest>({
    mutationKey: ['scenarios', 'compare'],
    retry: false,
    mutationFn: async (payload: ScenarioComparisonRequest) => {
      const controller = new AbortController();
      controllerRef.current = controller;
      try {
        return await compareScenarios(payload, { signal: controller.signal });
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
        releaseExpensiveSlot('scenarios');
      }
    },
  });

  const compare = useCallback(
    async (payload: ScenarioComparisonRequest) => {
      if (mutation.isPending || !tryAcquireExpensiveSlot('scenarios')) {
        return undefined;
      }
      try {
        return await mutation.mutateAsync(payload);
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
    releaseExpensiveSlot('scenarios');
    mutation.reset();
  }, [mutation]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const error = mutation.error && isApiError(mutation.error) ? mutation.error : null;

  return {
    compare,
    cancel,
    reset,
    data: mutation.data,
    error,
    isComparing: mutation.isPending,
    isBlockedByOtherRequest: activeExpensiveRequest !== null && activeExpensiveRequest !== 'scenarios',
    activeExpensiveRequest,
    isPartial: mutation.data?.status === 'partial',
    isBusy: error?.kind === 'busy',
    isCancelled: error?.kind === 'cancelled',
    cancellationGuaranteesBackendStop: false,
    concurrencyModel: 'process-local-single-worker-lock',
  };
}
