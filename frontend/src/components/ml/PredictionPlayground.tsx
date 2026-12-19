import { useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, FlaskConical, Play, RotateCcw, Square } from 'lucide-react';
import { AlertBanner } from '@/components/ui/AlertBanner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CLEANED_DATASET_METADATA } from '@/data/cleanedMetadata.generated';
import { useMlPredict } from '@/hooks/useMlPredict';
import {
  formatExperimentalScore,
  formatMetric,
  formatPercent,
  formatVisibilityMeters,
} from '@/lib/format';
import { isInsidePilotRegion, isValidLatitude, isValidLongitude } from '@/lib/geo';
import {
  awareIsoToUtcIso,
  formatIstTimestamp,
  istInputToAwareIso,
  toIstDateTimeLocalInput,
} from '@/lib/time';

interface PlaygroundFormState {
  latitude: string;
  longitude: string;
  temperature_c: string;
  dew_point_c: string;
  wind_speed_ms: string;
  istLocal: string;
}

const FALLBACK_STATIONS = [
  { city: 'Amritsar', latitude: 31.709594, longitude: 74.797264 },
  { city: 'Chandigarh', latitude: 30.7333333, longitude: 76.8833333 },
  { city: 'Delhi', latitude: 28.5665, longitude: 77.103088 },
  { city: 'Lucknow', latitude: 26.760594, longitude: 80.889339 },
  { city: 'Varanasi', latitude: 25.45, longitude: 82.8666666 },
];

const SYNTHETIC_EXAMPLES = [
  {
    id: 'near-saturated',
    label: 'Synthetic: Near-saturated calm morning',
    values: { temperature_c: '9.0', dew_point_c: '8.6', wind_speed_ms: '1.0', istLocal: '2026-01-15T06:30' },
  },
  {
    id: 'dry-afternoon',
    label: 'Synthetic: Dry breezy afternoon',
    values: { temperature_c: '24.0', dew_point_c: '10.0', wind_speed_ms: '4.5', istLocal: '2026-01-15T14:00' },
  },
  {
    id: 'humid-evening',
    label: 'Synthetic: Cool humid evening',
    values: { temperature_c: '13.5', dew_point_c: '12.0', wind_speed_ms: '2.0', istLocal: '2026-01-15T21:00' },
  },
];

function getInitialIst(): string {
  return toIstDateTimeLocalInput(new Date()) ?? '2026-01-15T07:00';
}

export function PredictionPlayground() {
  const stations = useMemo(() => {
    if (CLEANED_DATASET_METADATA.by_station.length > 0) {
      return CLEANED_DATASET_METADATA.by_station.map((s) => ({
        city: s.city,
        latitude: s.latitude,
        longitude: s.longitude,
      }));
    }
    return FALLBACK_STATIONS;
  }, []);

  const defaultStation = stations.find((s) => s.city === 'Delhi') ?? stations[0]!;

  const [form, setForm] = useState<PlaygroundFormState>({
    latitude: String(defaultStation.latitude),
    longitude: String(defaultStation.longitude),
    temperature_c: '9.0',
    dew_point_c: '8.6',
    wind_speed_ms: '1.0',
    istLocal: getInitialIst(),
  });
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const mlPredict = useMlPredict();

  const parsedCoords = useMemo(() => {
    const lat = Number(form.latitude);
    const lon = Number(form.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lon) && isValidLatitude(lat) && isValidLongitude(lon)) {
      return { latitude: lat, longitude: lon };
    }
    return null;
  }, [form.latitude, form.longitude]);

  const outsidePilotRegion = parsedCoords ? !isInsidePilotRegion(parsedCoords) : false;

  const updateField = (key: keyof PlaygroundFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const applyStationPreset = (city: string) => {
    const match = stations.find((s) => s.city === city);
    if (!match) return;
    setForm((prev) => ({
      ...prev,
      latitude: String(match.latitude),
      longitude: String(match.longitude),
    }));
  };

  const applySyntheticExample = (exampleId: string) => {
    const example = SYNTHETIC_EXAMPLES.find((e) => e.id === exampleId);
    if (!example) return;
    setForm((prev) => ({ ...prev, ...example.values }));
    setValidationErrors([]);
  };

  const handleReset = () => {
    mlPredict.reset();
    setValidationErrors([]);
    setForm({
      latitude: String(defaultStation.latitude),
      longitude: String(defaultStation.longitude),
      temperature_c: '9.0',
      dew_point_c: '8.6',
      wind_speed_ms: '1.0',
      istLocal: getInitialIst(),
    });
  };

  const validateAndBuildPayload = () => {
    const errors: string[] = [];

    const latitude = form.latitude.trim() === '' ? Number.NaN : Number(form.latitude);
    const longitude = form.longitude.trim() === '' ? Number.NaN : Number(form.longitude);
    const temperature_c = form.temperature_c.trim() === '' ? Number.NaN : Number(form.temperature_c);
    const dew_point_c = form.dew_point_c.trim() === '' ? Number.NaN : Number(form.dew_point_c);
    const wind_speed_ms = form.wind_speed_ms.trim() === '' ? Number.NaN : Number(form.wind_speed_ms);

    if (!isValidLatitude(latitude)) {
      errors.push('Latitude must be a finite number between -90 and 90.');
    }
    if (!isValidLongitude(longitude)) {
      errors.push('Longitude must be a finite number between -180 and 180.');
    }
    if (!Number.isFinite(temperature_c) || temperature_c < -50 || temperature_c > 60) {
      errors.push('Temperature must be between -50 and 60 °C.');
    }
    if (!Number.isFinite(dew_point_c) || dew_point_c < -80 || dew_point_c > 50) {
      errors.push('Dew point must be between -80 and 50 °C.');
    }
    if (
      Number.isFinite(temperature_c) &&
      Number.isFinite(dew_point_c) &&
      dew_point_c > temperature_c + 0.5
    ) {
      errors.push('Dew point cannot exceed temperature + 0.5 °C.');
    }
    if (!Number.isFinite(wind_speed_ms) || wind_speed_ms < 0 || wind_speed_ms > 100) {
      errors.push('Wind speed must be between 0 and 100 m/s.');
    }

    const awareTimestamp = istInputToAwareIso(form.istLocal);
    if (!awareTimestamp) {
      errors.push('Timestamp must be a valid IST date and time.');
    }

    if (errors.length > 0 || !awareTimestamp) {
      return { errors, payload: null };
    }

    return {
      errors: [],
      payload: {
        latitude,
        longitude,
        temperature_c,
        dew_point_c,
        wind_speed_ms,
        timestamp: awareTimestamp,
      },
    };
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (mlPredict.isPredicting) return;

    const { errors, payload } = validateAndBuildPayload();
    setValidationErrors(errors);
    if (!payload) return;

    await mlPredict.predict(payload);
  };

  const result = mlPredict.data;
  const previewAware = istInputToAwareIso(form.istLocal);
  const previewUtc = previewAware ? awareIsoToUtcIso(previewAware) : null;

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>
            <span className="inline-flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-frost-ml" aria-hidden="true" />
              Experimental Prediction Playground
            </span>
          </CardTitle>
          <CardDescription>
            Submit manual or synthetic weather inputs directly to{' '}
            <span className="font-mono">POST /api/v1/ml/predict</span>. Predictions run only when
            you click Run Prediction.
          </CardDescription>
        </div>
        <StatusBadge tone="experimental">Synthetic / Live Inference</StatusBadge>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-frost-subtle">Pilot station presets:</span>
          {stations.map((station) => (
            <button
              key={station.city}
              type="button"
              onClick={() => applyStationPreset(station.city)}
              className="rounded-md border border-frost-border bg-frost-bg/60 px-2.5 py-1 text-frost-muted transition-colors hover:border-frost-accent hover:text-frost-text"
            >
              {station.city}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-frost-subtle">Synthetic examples (not current weather):</span>
          {SYNTHETIC_EXAMPLES.map((example) => (
            <button
              key={example.id}
              type="button"
              onClick={() => applySyntheticExample(example.id)}
              className="rounded-md border border-frost-ml/35 bg-frost-ml/10 px-2.5 py-1 text-purple-200 transition-colors hover:border-frost-ml hover:text-white"
            >
              {example.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-frost-muted">Latitude (°N)</span>
              <input
                type="number"
                step="any"
                name="latitude"
                value={form.latitude}
                onChange={(e) => updateField('latitude', e.target.value)}
                className="frost-num w-full rounded-lg border border-frost-border bg-frost-bg px-3 py-2 font-mono text-sm text-frost-text focus:border-frost-accent focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-frost-muted">Longitude (°E)</span>
              <input
                type="number"
                step="any"
                name="longitude"
                value={form.longitude}
                onChange={(e) => updateField('longitude', e.target.value)}
                className="frost-num w-full rounded-lg border border-frost-border bg-frost-bg px-3 py-2 font-mono text-sm text-frost-text focus:border-frost-accent focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-frost-muted">Temperature (°C, -50 to 60)</span>
              <input
                type="number"
                step="0.1"
                name="temperature_c"
                value={form.temperature_c}
                onChange={(e) => updateField('temperature_c', e.target.value)}
                className="frost-num w-full rounded-lg border border-frost-border bg-frost-bg px-3 py-2 font-mono text-sm text-frost-text focus:border-frost-accent focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-frost-muted">Dew Point (°C, ≤ T + 0.5)</span>
              <input
                type="number"
                step="0.1"
                name="dew_point_c"
                value={form.dew_point_c}
                onChange={(e) => updateField('dew_point_c', e.target.value)}
                className="frost-num w-full rounded-lg border border-frost-border bg-frost-bg px-3 py-2 font-mono text-sm text-frost-text focus:border-frost-accent focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-frost-muted">Wind Speed (m/s, 0 to 100)</span>
              <input
                type="number"
                step="0.1"
                name="wind_speed_ms"
                value={form.wind_speed_ms}
                onChange={(e) => updateField('wind_speed_ms', e.target.value)}
                className="frost-num w-full rounded-lg border border-frost-border bg-frost-bg px-3 py-2 font-mono text-sm text-frost-text focus:border-frost-accent focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-frost-muted">Timestamp — IST (UTC+05:30)</span>
              <input
                type="datetime-local"
                name="timestamp"
                value={form.istLocal}
                onChange={(e) => updateField('istLocal', e.target.value)}
                className="frost-num w-full rounded-lg border border-frost-border bg-frost-bg px-3 py-2 font-mono text-sm text-frost-text focus:border-frost-accent focus:outline-none"
              />
              {previewUtc ? (
                <span className="block font-mono text-[11px] text-frost-subtle">
                  UTC: {previewUtc}
                </span>
              ) : null}
            </label>
          </div>

          {outsidePilotRegion ? (
            <div className="flex items-start gap-2 rounded-lg border border-frost-warn/35 bg-frost-warn/10 px-3.5 py-2.5 text-xs text-amber-100">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-frost-warn" aria-hidden="true" />
              <p>
                These coordinates are outside the historical Northern India pilot region
                (24°–33°N, 73°–85°E). The backend may accept them, but the models have no regional
                training or validation support outside the pilot stations.
              </p>
            </div>
          ) : null}

          {validationErrors.length > 0 ? (
            <AlertBanner variant="error" title="Input validation failed">
              <ul className="list-inside list-disc space-y-0.5">
                {validationErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </AlertBanner>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={mlPredict.isPredicting}
              className="inline-flex items-center gap-2 rounded-lg bg-frost-accent px-4 py-2 text-xs font-semibold text-frost-bg transition-colors hover:bg-frost-accent-alt disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              {mlPredict.isPredicting ? 'Running…' : 'Run Prediction'}
            </button>

            {mlPredict.isPredicting ? (
              <button
                type="button"
                onClick={mlPredict.cancel}
                className="inline-flex items-center gap-1.5 rounded-lg border border-frost-border-strong bg-frost-elevated px-3 py-2 text-xs font-medium text-frost-text hover:border-frost-warn"
              >
                <Square className="h-3 w-3" aria-hidden="true" />
                Cancel
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-frost-border bg-frost-bg/60 px-3 py-2 text-xs font-medium text-frost-muted hover:border-frost-border-strong hover:text-frost-text"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>

            {mlPredict.isPredicting ? <LoadingSpinner size="sm" label="Querying backend…" /> : null}
          </div>
        </form>

        {mlPredict.error ? (
          <AlertBanner
            variant={mlPredict.isCancelled ? 'cancelled' : 'error'}
            title={
              mlPredict.isCancelled
                ? 'Prediction request cancelled'
                : 'Prediction request failed'
            }
            requestId={mlPredict.error.requestId}
          >
            <p>{mlPredict.error.message}</p>
          </AlertBanner>
        ) : null}

        {result ? (
          <div className="space-y-4 rounded-xl border border-frost-ml/40 bg-frost-bg/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-purple-200">
                Experimental Live Inference Output
              </h3>
              <StatusBadge tone="experimental">
                {result.model_version} · Not Forecast-Validated
              </StatusBadge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-frost-border bg-frost-surface p-3">
                <p className="text-[11px] text-frost-muted">Estimated Visibility</p>
                <p className="frost-num mt-1 font-mono text-xl font-semibold text-frost-text">
                  {formatVisibilityMeters(result.estimated_visibility_m, 1)}
                </p>
              </div>
              <div className="rounded-lg border border-frost-border bg-frost-surface p-3">
                <p className="text-[11px] text-frost-muted">
                  Experimental Low-Visibility Score
                </p>
                <p className="frost-num mt-1 font-mono text-xl font-semibold text-frost-ml">
                  {formatExperimentalScore(result.low_visibility_score, 4)}
                </p>
                <p className="mt-0.5 text-[10px] text-frost-subtle">
                  Not a calibrated probability
                </p>
              </div>
              <div className="rounded-lg border border-frost-border bg-frost-surface p-3">
                <p className="text-[11px] text-frost-muted">Experimental Flag</p>
                <div className="mt-1.5">
                  <StatusBadge tone={result.low_visibility_flag ? 'warning' : 'neutral'}>
                    {result.low_visibility_flag
                      ? `Flagged (≥ ${formatMetric(result.classification_threshold, 2)})`
                      : `Not Flagged (< ${formatMetric(result.classification_threshold, 2)})`}
                  </StatusBadge>
                </div>
                <p className="mt-1 text-[10px] text-frost-subtle">
                  No flag does not indicate safe travel
                </p>
              </div>
              <div className="rounded-lg border border-frost-border bg-frost-surface p-3">
                <p className="text-[11px] text-frost-muted">Derived Relative Humidity</p>
                <p className="frost-num mt-1 font-mono text-xl font-semibold text-frost-accent-alt">
                  {formatPercent(result.relative_humidity_pct, 2)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 border-t border-frost-border/70 pt-3 text-[11px] text-frost-muted sm:grid-cols-2">
              <p>
                <strong className="text-frost-text">Timestamp:</strong>{' '}
                {formatIstTimestamp(result.timestamp)}
              </p>
              <p>
                <strong className="text-frost-text">Validation status:</strong> forecast_validated=
                {String(result.forecast_validated)}, road_level_validated=
                {String(result.road_level_validated)}
              </p>
              <p className="sm:col-span-2">
                <strong className="text-frost-text">Backend disclaimer:</strong> {result.disclaimer}
              </p>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
