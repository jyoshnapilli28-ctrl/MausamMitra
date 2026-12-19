import { useId, useState, type FormEvent } from 'react';

import {
  Search,
  MapPin,
  X,
  Loader2,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

import { useLocationSearch } from '@/hooks/useLocationSearch';

import {
  POPULAR_CITIES,
  type ConsumerLocation,
} from '@/config/cities';

interface ConsumerLocationSelectorProps {
  title: string;
  value: ConsumerLocation | null;
  onChange: (location: ConsumerLocation | null) => void;
  placeholder?: string;
  showPresets?: boolean;
  disabled?: boolean;
}

export function ConsumerLocationSelector({
  title,
  value,
  onChange,
  placeholder = 'Search for a city, town or village',
  showPresets = true,
  disabled = false,
}: ConsumerLocationSelectorProps) {
  const inputId = useId();

  const [query, setQuery] = useState('');
  const [inputError, setInputError] =
    useState<string | null>(null);

  const [showResults, setShowResults] = useState(false);

  const searchHook = useLocationSearch();

  const busy = disabled || searchHook.isSearching;

  async function handleSearch(event: FormEvent) {
    event.preventDefault();

    if (busy) return;

    const trimmed = query.trim();

    if (trimmed.length < 2) {
      setInputError('Enter at least two characters.');
      return;
    }

    setInputError(null);
    setShowResults(true);

    await searchHook.search(trimmed);
  }

  function selectLocation(location: ConsumerLocation) {
    searchHook.reset();
    onChange(location);
    setQuery(location.label);
    setShowResults(false);
    setInputError(null);
  }

  function clearLocation() {
    searchHook.reset();
    onChange(null);
    setQuery('');
    setShowResults(false);
    setInputError(null);
  }

  return (
    <div className="space-y-4">

      <label
        htmlFor={inputId}
        className="block text-sm font-semibold"
      >
        {title}
      </label>

      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <div className="relative min-w-0 flex-1">

          <Search
            size={19}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />

          <input
            id={inputId}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setInputError(null);
              setShowResults(false);

              if (value) onChange(null);
            }}
            placeholder={placeholder}
            autoComplete="off"
            maxLength={200}
            disabled={busy}
            className="mm-input mm-search-input"
          />

        </div>

        <button
          type="submit"
          disabled={busy}
          className="mm-button mm-button-primary"
        >
          {searchHook.isSearching ? (
            <>
              <Loader2
                size={18}
                className="animate-spin"
                aria-hidden="true"
              />
              Searching
            </>
          ) : (
            'Search'
          )}
        </button>
      </form>

      {searchHook.isSearching && (
        <div className="flex items-center justify-between gap-3">
          <p role="status" className="mm-muted text-sm">
            Searching for matching locations...
          </p>

          <button
            type="button"
            onClick={searchHook.cancel}
            className="mm-button mm-button-secondary text-sm"
          >
            Cancel
          </button>
        </div>
      )}

      {inputError && (
        <p role="alert" className="text-sm text-red-700">
          {inputError}
        </p>
      )}

      {showResults && searchHook.error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
            aria-hidden="true"
          />

          <p>
            {searchHook.isCancelled
              ? 'Location search cancelled.'
              : searchHook.error.message}
          </p>
        </div>
      )}

      {showResults && !value &&
        !searchHook.isSearching &&
        !searchHook.error &&
        searchHook.data && (
          <div className="mm-card overflow-hidden">

            {searchHook.data.results.length === 0 ? (
              <p className="mm-muted p-4 text-sm">
                No matching locations found. Try including
                the district or state name.
              </p>
            ) : (
              <ul className="max-h-64 divide-y divide-slate-200 overflow-y-auto">

                {searchHook.data.results.map((item, index) => (
                  <li
                    key={`${item.latitude}-${item.longitude}-${index}`}
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        selectLocation({
                          label: item.name?.trim()
                            || item.display_name.split(',')[0]?.trim()
                            || item.display_name,
                          fullAddress: item.display_name,
                          coordinates: {
                            latitude: item.latitude,
                            longitude: item.longitude,
                          },
                          source: 'search',
                        })
                      }
                      className="flex w-full items-center gap-3 p-4 text-left hover:bg-emerald-50 disabled:opacity-50"
                    >
                      <MapPin
                        size={21}
                        className="shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />

                      <span className="min-w-0 flex-1 break-words text-sm font-medium">
                        {item.display_name}
                      </span>

                      <ChevronRight
                        size={18}
                        className="shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}

              </ul>
            )}

            <p className="border-t border-slate-200 p-3 text-xs text-slate-500">
              {searchHook.data.attribution}
            </p>

          </div>
        )}

      {value && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

          <MapPin
            size={22}
            className="shrink-0 text-emerald-800"
            aria-hidden="true"
          />

          <div className="min-w-0 flex-1">
            <p className="break-words text-sm font-semibold text-emerald-900">
              {value.label}
            </p>

            <p className="mt-1 text-xs text-emerald-800">
              Selected location
            </p>

            {value.fullAddress &&
              value.fullAddress !== value.label && (
                <p className="mt-1 break-words text-xs text-slate-600">
                  {value.fullAddress}
                </p>
              )}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={clearLocation}
            aria-label={`Clear ${title}`}
            className="rounded-lg p-2 text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
          </button>

        </div>
      )}

      {showPresets && !value && (
        <div className="space-y-2">

          <p className="mm-muted text-xs font-semibold">
            Popular cities
          </p>

          <div className="flex flex-wrap gap-2">
            {POPULAR_CITIES.map((city) => (
              <button
                key={city.label}
                type="button"
                disabled={busy}
                onClick={() => selectLocation(city)}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium hover:border-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
              >
                {city.label}
              </button>
            ))}
          </div>

        </div>
      )}

      <p className="mm-muted text-xs">
        Search for public locations rather than private
        addresses. Location results are provided by
        OpenStreetMap and Nominatim.
      </p>

    </div>
  );
}
