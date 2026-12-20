import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfusionMatrix } from '@/components/charts/ConfusionMatrix';
import { PredictionPlayground } from '@/components/ml/PredictionPlayground';
import { MlLaboratoryPage } from '@/pages/MlLaboratoryPage';

function renderWithProviders(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: 0 },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/ml-lab']}>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('MlLaboratoryPage', () => {
  it('renders regression metrics, switches overall vs winter subsets, inspects threshold, and shows calibration/city data', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string | URL | Request) => {
        if (String(url).endsWith('/api/v1/model/info')) {
          return Promise.resolve(
            jsonResponse({
              model_version: '1.0.0-experimental',
              regression_model: 'HistGradientBoostingRegressor',
              classification_model: 'HistGradientBoostingClassifier',
              features: [
                'latitude',
                'longitude',
                'temperature_c',
                'dew_point_c',
                'wind_speed_ms',
                'relative_humidity',
                'dew_point_depression',
                'hour_sin',
                'hour_cos',
                'month_sin',
                'month_cos',
              ],
              feature_count: 11,
              training_years: [2021, 2022, 2023],
              validation_year: 2024,
              test_period: { start: '2025-01-01', end: '2025-08-24' },
              classification_threshold: 0.1,
              forecast_validated: false,
              road_level_validated: false,
              disclaimer: 'Experimental weather estimates.',
            })
          );
        }
        return Promise.resolve(
          jsonResponse({
            status: 'healthy',
            service: 'FrostRoute API',
            timestamp: '2026-12-19T06:00:00Z',
          })
        );
      })
    );

    renderWithProviders(<MlLaboratoryPage />);

    // Regression models (rendered in both chart SVG and comparison table)
    expect(screen.getAllByText('Dummy Baseline').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Linear Regression').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Random Forest').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('HistGradientBoosting').length).toBeGreaterThanOrEqual(2);

    // Overall confusion matrix counts initially visible
    expect(screen.getByText('2,086')).toBeInTheDocument();
    expect(screen.getByText('38,064')).toBeInTheDocument();
    expect(screen.getByText('1,712')).toBeInTheDocument();
    expect(screen.getByText('174')).toBeInTheDocument();

    // Switch to Winter (Jan–Feb 2025) subset
    fireEvent.click(screen.getByRole('button', { name: /Winter \(Jan–Feb 2025\)/i }));
    expect(screen.getByText('2,075')).toBeInTheDocument();
    expect(screen.getByText('6,198')).toBeInTheDocument();
    expect(screen.getByText('1,642')).toBeInTheDocument();
    expect(screen.getByText('142')).toBeInTheDocument();

    // Historical threshold slider changes inspection value without modifying operating threshold notice
    const slider = screen.getByRole('slider', {
      name: /Inspect historical validation threshold/i,
    });
    fireEvent.change(slider, { target: { value: '0.5' } });
    expect(screen.getAllByText('0.50').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Does not modify live backend threshold \(0.10\)/i)).toBeInTheDocument();

    // Calibration & per-city data
    expect(screen.getAllByText(/not calibrated probabilities/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Amritsar').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Chandigarh').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Varanasi').length).toBeGreaterThanOrEqual(2);

    // Scientific disclaimers
    expect(screen.getByText(/ROC-AUC measures ranking separation/i)).toBeInTheDocument();
    expect(
      screen.getAllByText(/Zero experimental flags do not indicate safe travel/i).length
    ).toBeGreaterThanOrEqual(2);

    await waitFor(() => {
      expect(screen.getByText('Live Metadata Available')).toBeInTheDocument();
    });
  });

  it('keeps historical reports visible when backend metadata is offline', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    renderWithProviders(<MlLaboratoryPage />);

    await waitFor(
      () => {
        expect(screen.getByText(/Live model metadata unavailable/i)).toBeInTheDocument();
      },
      { timeout: 3500 }
    );

    expect(screen.getAllByText('Dummy Baseline').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('2,086')).toBeInTheDocument();
  });
});

describe('ConfusionMatrix', () => {
  it('renders accessible labels and exact counts', () => {
    render(
      <ConfusionMatrix
        truePositives={10}
        trueNegatives={80}
        falsePositives={5}
        falseNegatives={5}
        subsetLabel="Unit Test"
      />
    );
    expect(screen.getByLabelText(/Confusion matrix for Unit Test/i)).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('80')).toBeInTheDocument();
  });
});

describe('PredictionPlayground', () => {
  it('validates dew point constraint and prevents submission', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(<PredictionPlayground />);

    const tempInput = screen.getByRole('spinbutton', { name: /Temperature/i });
    const dewInput = screen.getByRole('spinbutton', { name: /Dew Point/i });

    fireEvent.change(tempInput, { target: { value: '10' } });
    fireEvent.change(dewInput, { target: { value: '15' } });
    fireEvent.click(screen.getByRole('button', { name: /Run Prediction/i }));

    expect(screen.getByText(/Dew point cannot exceed temperature \+ 0\.5/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('warns when coordinates are outside the research envelope', () => {
    renderWithProviders(<PredictionPlayground />);

    fireEvent.change(screen.getByRole('spinbutton', { name: /Latitude/i }), {
      target: { value: '19.076' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: /Longitude/i }), {
      target: { value: '72.8777' },
    });

    expect(screen.getByText(/outside the 15-station research inference envelope/i)).toBeInTheDocument();
  });

  it('runs prediction on explicit submit, guards duplicate clicks, and displays uncalibrated score', async () => {
    let resolveFetch!: (res: Response) => void;
    const fetchMock = vi.fn().mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(<PredictionPlayground />);
    expect(fetchMock).not.toHaveBeenCalled();

    const submitBtn = screen.getByRole('button', { name: /Run Prediction/i });
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn); // Duplicate click ignored

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    resolveFetch(
      jsonResponse({
        estimated_visibility_m: 1420.5,
        low_visibility_score: 0.1324,
        classification_threshold: 0.1,
        low_visibility_flag: true,
        relative_humidity_pct: 97.32,
        timestamp: '2026-01-15T06:30:00+05:30',
        model_version: '1.0.0-experimental',
        forecast_validated: false,
        road_level_validated: false,
        disclaimer: 'Experimental weather estimate. Not a travel safety assessment.',
      })
    );

    await waitFor(() => {
      expect(screen.getByText('1,420.5 m')).toBeInTheDocument();
      expect(screen.getByText('0.1324')).toBeInTheDocument();
      expect(screen.getByText('Flagged (≥ 0.10)')).toBeInTheDocument();
      expect(screen.getByText('97.32%')).toBeInTheDocument();
    });

    expect(screen.getByText(/Not a calibrated probability/i)).toBeInTheDocument();
    expect(screen.getByText(/No flag does not indicate safe travel/i)).toBeInTheDocument();
  });

  it('handles invalid backend response shape safely', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(jsonResponse({ bad: true })));

    renderWithProviders(<PredictionPlayground />);
    fireEvent.click(screen.getByRole('button', { name: /Run Prediction/i }));

    await waitFor(() => {
      expect(screen.getByText(/Prediction request failed/i)).toBeInTheDocument();
      expect(screen.getByText(/Invalid backend response/i)).toBeInTheDocument();
    });
  });
});
