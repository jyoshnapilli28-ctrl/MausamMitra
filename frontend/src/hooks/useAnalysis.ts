import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { runSpatialAnalysis } from '@/api/endpoints';
import { isApiError, type ApiError } from '@/api/errors';
import type { AnalysisRequest, AnalysisResponse } from '@/api/types';
import {
  getActiveExpensiveRequest,
  releaseExpensiveSlot,
  subscribeExpensiveRequest,
  tryAcquireExpensiveSlot,
  type ExpensiveRequestKind,
} from './analysisCoordinator';

export interface UseAnalysisResult {
  analyze: (payload: AnalysisRequest) => Promise<AnalysisResponse | undefined>;
  cancel: () => void;
  reset: () => void;
  data: AnalysisResponse | undefined;
  error: ApiError | null;
  isAnalyzing: boolean;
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
 * Manual mutation for POST /api/v1/analysis.
 * - Never auto-runs on mount.
 * - Strictly disables automatic retries (retry: false).
 * - Prevents duplicate concurrent submissions from this UI instance.
 * - Preserves partial coverage responses (status === "partial") and failures[] without
 *   fabricating coordinates for failed samples.
 */
export function useAnalysis(): UseAnalysisResult {
  const controllerRef = useRef<AbortController | null>(null);
  const [activeExpensiveRequest, setActiveExpensiveRequest] = useState<ExpensiveRequestKind | null>(
    () => getActiveExpensiveRequest()
  );

  useEffect(() => {
    return subscribeExpensiveRequest(() => {
      setActiveExpensiveRequest(getActiveExpensiveRequest());
    });
  }, []);

  const mutation = useMutation<AnalysisResponse, Error, AnalysisRequest>({
    mutationKey: ['analysis', 'run'],
    retry: false,
    mutationFn: async (payload: AnalysisRequest) => {
      const controller = new AbortController();
      controllerRef.current = controller;
      try {
        return await runSpatialAnalysis(payload, { signal: controller.signal });
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
        releaseExpensiveSlot('analysis');
      }
    },
  });

  const analyze = useCallback(
    async (payload: AnalysisRequest) => {
      if (mutation.isPending || !tryAcquireExpensiveSlot('analysis')) {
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
    releaseExpensiveSlot('analysis');
    mutation.reset();
  }, [mutation]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const error = mutation.error && isApiError(mutation.error) ? mutation.error : null;

  return {
    analyze,
    cancel,
    reset,
    data: mutation.data,
    error,
    isAnalyzing: mutation.isPending,
    isBlockedByOtherRequest: activeExpensiveRequest !== null && activeExpensiveRequest !== 'analysis',
    activeExpensiveRequest,
    isPartial: mutation.data?.status === 'partial',
    isBusy: error?.kind === 'busy',
    isCancelled: error?.kind === 'cancelled',
    cancellationGuaranteesBackendStop: false,
    concurrencyModel: 'process-local-single-worker-lock',
  };
}
