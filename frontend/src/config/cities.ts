import type { Coordinates } from '@/api/types';

export interface ConsumerLocation {
  label: string;
  fullAddress?: string;
  coordinates: Coordinates;
  source: 'search' | 'preset';
}

export const POPULAR_CITIES: ConsumerLocation[] = [
  {
    label: 'New Delhi',
    coordinates: {
      latitude: 28.6139,
      longitude: 77.2090,
    },
    source: 'preset',
  },
  {
    label: 'Mumbai',
    coordinates: {
      latitude: 19.0760,
      longitude: 72.8777,
    },
    source: 'preset',
  },
  {
    label: 'Chennai',
    coordinates: {
      latitude: 13.0827,
      longitude: 80.2707,
    },
    source: 'preset',
  },
  {
    label: 'Hyderabad',
    coordinates: {
      latitude: 17.3850,
      longitude: 78.4867,
    },
    source: 'preset',
  },
  {
    label: 'Visakhapatnam',
    coordinates: {
      latitude: 17.6868,
      longitude: 83.2185,
    },
    source: 'preset',
  },
  {
    label: 'Bengaluru',
    coordinates: {
      latitude: 12.9716,
      longitude: 77.5946,
    },
    source: 'preset',
  },
  {
    label: 'Kolkata',
    coordinates: {
      latitude: 22.5726,
      longitude: 88.3639,
    },
    source: 'preset',
  },
  {
    label: 'Guwahati',
    coordinates: {
      latitude: 26.1445,
      longitude: 91.7362,
    },
    source: 'preset',
  },
];
