import { useCallback, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { predictVisibility } from '@/api/endpoints';
import { isApiError, type ApiError } from '@/api/errors';
import type { PredictionRequest, PredictionResponse } from '@/api/types';

export interface UseMlPredictResult {
  predict: (payload: PredictionRequest) => Promise<PredictionResponse | undefined>;
  cancel: () => void;
  reset: () => void;
  data: PredictionResponse | undefined;
  error: ApiError | null;
  isPredicting: boolean;
  isCancelled: boolean;
}

/**
 * Manual mutation for POST /api/v1/ml/predict.
 * Classifier outputs are experimental scores (not calibrated probabilities).
 */
export function useMlPredict(): UseMlPredictResult {
  const controllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  const mutation = useMutation<PredictionResponse, Error, PredictionRequest>({
    mutationKey: ['ml', 'predict'],
    retry: false,
    mutationFn: async (payload: PredictionRequest) => {
      const controller = new AbortController();
      controllerRef.current = controller;
      try {
        return await predictVisibility(payload, { signal: controller.signal });
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
        inFlightRef.current = false;
      }
    },
  });

  const predict = useCallback(
    async (payload: PredictionRequest) => {
      if (inFlightRef.current || mutation.isPending) {
        return undefined;
      }
      inFlightRef.current = true;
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
    predict,
    cancel,
    reset,
    data: mutation.data,
    error,
    isPredicting: mutation.isPending,
    isCancelled: error?.kind === 'cancelled',
  };
}
