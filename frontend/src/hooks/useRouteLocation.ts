import { useQuery } from '@tanstack/react-query';

import {
  reverseGeography,
} from '@/api/geography';

export function useRouteLocation(
  latitude?: number,
  longitude?: number,
  enabled = false
) {

  return useQuery({
    queryKey: [
      'route-location',
      latitude,
      longitude,
    ],

    queryFn: ({ signal }) =>
      reverseGeography(
        latitude!,
        longitude!,
        signal
      ),

    enabled:
      enabled &&
      latitude !== undefined &&
      longitude !== undefined,

    staleTime: 60 * 60 * 1000,

    gcTime: 60 * 60 * 1000,

    retry: false,

    refetchOnWindowFocus: false,

    refetchOnReconnect: false,

    refetchOnMount: false,
  });
}
