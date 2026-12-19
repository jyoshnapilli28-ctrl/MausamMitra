import { useState, type FormEvent } from 'react';
import { AlertTriangle, MapPin, Search, Square, X } from 'lucide-react';
import type { Coordinates } from '@/api/types';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useLocationSearch } from '@/hooks/useLocationSearch';
import { formatCoordinate } from '@/lib/format';
import { isInsidePilotRegion } from '@/lib/geo';

export interface SelectedLocation {
  label: string;
  coordinates: Coordinates;
  source: 'search' | 'preset';
}

export const PILOT_CITY_PRESETS: Array<{ label: string; coordinates: Coordinates }> = [
  { label: 'New Delhi', coordinates: { latitude: 28.6138954, longitude: 77.2090057 } },
  { label: 'Chandigarh', coordinates: { latitude: 30.7334421, longitude: 76.7797143 } },
  { label: 'Amritsar', coordinates: { latitude: 31.6339793, longitude: 74.8722642 } },
  { label: 'Lucknow', coordinates: { latitude: 26.8466937, longitude: 80.946166 } },
  { label: 'Varanasi', coordinates: { latitude: 25.3176452, longitude: 82.9739144 } },
];

interface LocationSelectorProps {
  idPrefix: string;
  title: string;
  placeholder?: string;
  value: SelectedLocation | null;
  onChange: (next: SelectedLocation | null) => void;
}

export function LocationSelector({
  idPrefix,
  title,
  placeholder = 'e.g., New Delhi, Chandigarh, Amritsar',
  value,
  onChange,
}: LocationSelectorProps) {
  const [query, setQuery] = useState('');
  const [searchSubmitted, setSearchSubmitted] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const searchHook = useLocationSearch();

  const insidePilot = value ? isInsidePilotRegion(value.coordinates) : true;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setInputError('Enter at least 2 characters to search.');
      return;
    }
    setInputError(null);
    setSearchSubmitted(true);
    await searchHook.search(trimmed);
  };

  const handleSelectCandidate = (
    displayName: string,
    latitude: number,
    longitude: number
  ) => {
    onChange({
      label: displayName,
      coordinates: { latitude, longitude },
      source: 'search',
    });
    setInputError(null);
  };

  const handleSelectPreset = (preset: { label: string; coordinates: Coordinates }) => {
    onChange({
      label: `${preset.label} (verified pilot city preset)`,
      coordinates: preset.coordinates,
      source: 'preset',
    });
    setInputError(null);
  };

  return (
    <div className="space-y-3 rounded-lg border border-frost-border bg-frost-bg/45 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={`${idPrefix}-query`}
          className="text-xs font-semibold uppercase tracking-wider text-frost-text"
        >
          {title}
        </label>
        {value ? (
          <StatusBadge tone={insidePilot ? 'healthy' : 'warning'}>
            {insidePilot ? 'In Pilot Region' : 'Outside Pilot Bounds'}
          </StatusBadge>
        ) : (
          <StatusBadge tone="neutral">Not Selected</StatusBadge>
        )}
      </div>

      {/* Explicit submission search form (no autocomplete / keystroke calls) */}
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <input
          id={`${idPrefix}-query`}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="min-w-[180px] flex-1 rounded-lg border border-frost-border bg-frost-bg px-3 py-2 text-xs text-frost-text placeholder:text-frost-subtle focus:border-frost-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={searchHook.isSearching}
          className="inline-flex items-center gap-1.5 rounded-lg border border-frost-accent/50 bg-frost-accent/15 px-3 py-2 text-xs font-medium text-frost-accent-alt transition-colors hover:bg-frost-accent/25 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          Search
        </button>
        {searchHook.isSearching ? (
          <button
            type="button"
            onClick={searchHook.cancel}
            className="inline-flex items-center gap-1 rounded-lg border border-frost-border-strong bg-frost-elevated px-2.5 py-2 text-xs text-frost-text hover:border-frost-warn"
          >
            <Square className="h-3 w-3" aria-hidden="true" />
            Cancel
          </button>
        ) : null}
      </form>

      {/* Optional pilot presets */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="text-frost-subtle">Pilot presets:</span>
        {PILOT_CITY_PRESETS.map((preset) => (
          <button
            key={`${idPrefix}-${preset.label}`}
            type="button"
            onClick={() => handleSelectPreset(preset)}
            className="rounded border border-frost-border bg-frost-surface px-2 py-0.5 text-frost-muted transition-colors hover:border-frost-accent hover:text-frost-text"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {inputError ? (
        <p role="alert" className="text-xs text-frost-danger">
          {inputError}
        </p>
      ) : null}

      {searchHook.isSearching ? (
        <LoadingSpinner size="sm" label="Searching Nominatim (serialized 1.1s rate limit)…" />
      ) : null}

      {searchHook.error ? (
        <AlertBanner
          variant={searchHook.isCancelled ? 'cancelled' : 'error'}
          title={searchHook.isCancelled ? 'Location search cancelled' : 'Location search failed'}
          requestId={searchHook.error.requestId}
        >
          <p>{searchHook.error.message}</p>
        </AlertBanner>
      ) : null}

      {/* Search results picker */}
      {searchHook.data && !searchHook.isSearching ? (
        searchHook.data.results.length === 0 ? (
          searchSubmitted ? (
            <p className="rounded-md border border-frost-border bg-frost-bg/60 px-3 py-2 text-xs text-frost-muted">
              No location candidates returned for &ldquo;{searchHook.data.query}&rdquo;.
            </p>
          ) : null
        ) : (
          <div className="space-y-1.5">
            <p className="text-[11px] text-frost-subtle">
              Select a candidate ({searchHook.data.count} returned · {searchHook.data.attribution}):
            </p>
            <ul className="max-h-44 space-y-1 overflow-y-auto pr-1">
              {searchHook.data.results.map((item, idx) => {
                const candidateInPilot = isInsidePilotRegion({
                  latitude: item.latitude,
                  longitude: item.longitude,
                });
                return (
                  <li key={`${item.latitude}-${item.longitude}-${idx}`}>
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectCandidate(item.display_name, item.latitude, item.longitude)
                      }
                      className="flex w-full items-start justify-between gap-2 rounded-md border border-frost-border bg-frost-surface px-3 py-2 text-left text-xs transition-colors hover:border-frost-accent hover:bg-frost-elevated"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-frost-text">
                          {item.display_name}
                        </span>
                        <span className="frost-num mt-0.5 block font-mono text-[11px] text-frost-subtle">
                          {formatCoordinate(item.latitude, 5)}, {formatCoordinate(item.longitude, 5)}
                        </span>
                      </span>
                      <StatusBadge tone={candidateInPilot ? 'info' : 'warning'} className="shrink-0">
                        {candidateInPilot ? 'Pilot' : 'Out'}
                      </StatusBadge>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )
      ) : null}

      {/* Selected location readout */}
      {value ? (
        <div className="flex items-start justify-between gap-2 rounded-md border border-frost-accent/35 bg-frost-accent/10 px-3 py-2 text-xs">
          <div className="flex min-w-0 items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-frost-accent" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-medium text-frost-text">{value.label}</p>
              <p className="frost-num font-mono text-[11px] text-frost-accent-alt">
                {formatCoordinate(value.coordinates.latitude, 6)},{' '}
                {formatCoordinate(value.coordinates.longitude, 6)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Clear ${title}`}
            className="rounded p-1 text-frost-muted hover:bg-frost-elevated hover:text-frost-text"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {value && !insidePilot ? (
        <div className="flex items-start gap-2 rounded-md border border-frost-warn/40 bg-frost-warn/10 px-3 py-2 text-[11px] text-amber-100">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-frost-warn" aria-hidden="true" />
          <p>
            Selected coordinates are outside the supported Northern India pilot bounds
            (24°–33°N, 73°–85°E). Backend analysis and scenario endpoints reject out-of-bounds
            coordinates with HTTP 422.
          </p>
        </div>
      ) : null}
    </div>
  );
}
