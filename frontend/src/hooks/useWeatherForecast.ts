import { useCallback, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { fetchWeatherForecast } from '@/api/endpoints';
import { isApiError, type ApiError } from '@/api/errors';
import type { WeatherForecastResponse, WeatherRequest } from '@/api/types';

export interface UseWeatherForecastResult {
  fetchForecast: (payload: WeatherRequest) => Promise<WeatherForecastResponse | undefined>;
  cancel: () => void;
  reset: () => void;
  data: WeatherForecastResponse | undefined;
  error: ApiError | null;
  isFetchingForecast: boolean;
  isCancelled: boolean;
}

/**
 * Manual mutation for POST /api/v1/weather/forecast.
 * Keeps Open-Meteo provider forecasts strictly separate from ML estimates.
 */
export function useWeatherForecast(): UseWeatherForecastResult {
  const controllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  const mutation = useMutation<WeatherForecastResponse, Error, WeatherRequest>({
    mutationKey: ['weather', 'forecast'],
    retry: false,
    mutationFn: async (payload: WeatherRequest) => {
      const controller = new AbortController();
      controllerRef.current = controller;
      try {
        return await fetchWeatherForecast(payload, { signal: controller.signal });
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
        inFlightRef.current = false;
      }
    },
  });

  const fetchForecast = useCallback(
    async (payload: WeatherRequest) => {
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
    fetchForecast,
    cancel,
    reset,
    data: mutation.data,
    error,
    isFetchingForecast: mutation.isPending,
    isCancelled: error?.kind === 'cancelled',
  };
}
