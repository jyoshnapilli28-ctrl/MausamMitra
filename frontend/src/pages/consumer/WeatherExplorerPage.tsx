import { useState } from 'react';
import { CloudSun } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import { ConsumerShell } from '@/components/consumer/ConsumerShell';

import {
  ConsumerLocationSelector,
} from '@/components/consumer/ConsumerLocationSelector';

import {
  WeatherForecastPanel,
} from '@/components/consumer/weather/WeatherForecastPanel';

import {
  POPULAR_CITIES,
  type ConsumerLocation,
} from '@/config/cities';

export function WeatherExplorerPage() {
  const [params] = useSearchParams();

  const city = params.get('city');

  const [location, setLocation] =
    useState<ConsumerLocation | null>(() =>
      POPULAR_CITIES.find(
        (item) =>
          item.label.toLowerCase() === city?.toLowerCase()
      ) ?? null
    );

  return (
    <ConsumerShell>

      <section className="bg-[#142D4E] py-7 text-white md:py-9">
        <div className="mm-container">

          <CloudSun
            size={42}
            className="text-amber-300"
            aria-hidden="true"
          />

          <h1 className="mt-3 text-3xl font-bold md:text-4xl">
            Weather Explorer
          </h1>

          <p className="mt-3 text-slate-200">
            Discover weather conditions across India.
          </p>

        </div>
      </section>

      <section className="mm-container mm-section">

        <div className="mm-card p-4 md:p-6">

          <h2 className="mb-5 text-xl font-bold">
            Find your location
          </h2>

          <ConsumerLocationSelector
            title="Search location"
            value={location}
            onChange={setLocation}
          />

        </div>

        {location && (
          <WeatherForecastPanel
            key={`${location.coordinates.latitude}:${location.coordinates.longitude}`}
            location={location}
          />
        )}

      </section>

    </ConsumerShell>
  );
}
