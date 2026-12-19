import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { planJourney } from '@/api/endpoints';

import {
  isApiError,
  type ApiError,
} from '@/api/errors';

import type {
  JourneyRequest,
  JourneyResponse,
} from '@/api/types';


export function useJourneyPlanner() {

  const controllerRef =
    useRef<AbortController | null>(null);

  const [data, setData] =
    useState<JourneyResponse | undefined>();

  const [error, setError] =
    useState<ApiError | Error | null>(null);

  const [isPlanning, setIsPlanning] =
    useState(false);

  const [isCancelled, setIsCancelled] =
    useState(false);

  const plan = useCallback(
    async (payload: JourneyRequest) => {

      if (controllerRef.current) {
        return undefined;
      }

      const controller = new AbortController();
      controllerRef.current = controller;

      setData(undefined);
      setError(null);
      setIsCancelled(false);
      setIsPlanning(true);

      try {
        const result = await planJourney(payload, {
          signal: controller.signal,
        });

        if (
          controllerRef.current !== controller ||
          controller.signal.aborted
        ) {
          return undefined;
        }

        setData(result);

        return result;

      } catch (cause) {

        if (controllerRef.current !== controller) {
          return undefined;
        }

        if (
          controller.signal.aborted ||
          (isApiError(cause) && cause.kind === 'cancelled')
        ) {
          setIsCancelled(true);
        } else {
          setError(
            cause instanceof Error
              ? cause
              : new Error('Journey planning failed.')
          );
        }

        return undefined;

      } finally {

        if (controllerRef.current === controller) {
          controllerRef.current = null;
          setIsPlanning(false);
        }
      }
    },
    []
  );

  const cancel = useCallback(() => {
    const controller = controllerRef.current;

    if (!controller) return;

    controllerRef.current = null;
    controller.abort();

    setIsPlanning(false);
    setIsCancelled(true);
    setError(null);
  }, []);

  const reset = useCallback(() => {
    const controller = controllerRef.current;

    controllerRef.current = null;
    controller?.abort();

    setData(undefined);
    setError(null);
    setIsPlanning(false);
    setIsCancelled(false);
  }, []);

  useEffect(() => {
    return () => {
      const controller = controllerRef.current;
      controllerRef.current = null;
      controller?.abort();
    };
  }, []);

  return {
    plan,
    cancel,
    reset,
    data,
    error,
    isPlanning,
    isCancelled,
  };
}
