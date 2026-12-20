import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataExplorerPage } from '@/pages/DataExplorerPage';
import { MethodologyPage } from '@/pages/MethodologyPage';
import { OverviewPage } from '@/pages/OverviewPage';

function renderWithProviders(ui: ReactNode, initialEntries: string[] = ['/']) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: 0 },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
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
  vi.resetModules();
});

describe('OverviewPage', () => {
  it('renders verified historical metrics, provenance, and error counts', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string | URL | Request) => {
        const target = String(url);
        if (target.endsWith('/health')) {
          return Promise.resolve(
            jsonResponse({
              status: 'healthy',
              service: 'FrostRoute API',
              timestamp: '2026-12-19T06:00:00Z',
            })
          );
        }
        if (target.endsWith('/api/v1/model/info')) {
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
              disclaimer: 'Experimental.',
            })
          );
        }
        return Promise.resolve(
          jsonResponse({
            application: 'FrostRoute',
            version: '1.0.0',
            status: 'running',
            documentation: '/docs',
            health: '/health',
            experimental: true,
          })
        );
      })
    );

    renderWithProviders(<OverviewPage />);

    expect(
      screen.getByText(/FrostRoute — AI-Powered Winter Mobility Intelligence/i)
    ).toBeInTheDocument();
    expect(screen.getByText('358,005')).toBeInTheDocument();
    expect(screen.getByText('42,036')).toBeInTheDocument();
    expect(screen.getByText('174')).toBeInTheDocument(); // False negatives
    expect(screen.getByText('1,712')).toBeInTheDocument(); // False positives
    expect(screen.getByText(/NOT live forecast accuracy/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Live (HTTP 200)')).toBeInTheDocument();
      expect(screen.getByText('Metadata Ready')).toBeInTheDocument();
    });

    expect(screen.getByText('Not Executed')).toBeInTheDocument();
    expect(screen.getByText('Nominatim: Not checked')).toBeInTheDocument();
    expect(screen.getByText('OSRM: Not checked')).toBeInTheDocument();
    expect(screen.getByText('Open-Meteo: Not checked')).toBeInTheDocument();
    expect(screen.getAllByText('Implemented')).toHaveLength(5);
  });

  it('handles offline backend gracefully without marking subsystems operational', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    renderWithProviders(<OverviewPage />);

    await waitFor(
      () => {
        expect(screen.getByText('Unreachable')).toBeInTheDocument();
        expect(screen.getAllByText('Unavailable')).toHaveLength(2);
      },
      { timeout: 3500 }
    );

    expect(screen.getByText(/Backend liveness check failed/i)).toBeInTheDocument();
  });
});

describe('DataExplorerPage', () => {
  it('renders combined research statistics, 11 features, station imbalance, and expanded EDA figures', () => {
    renderWithProviders(<DataExplorerPage />, ['/data']);

    expect(screen.getAllByText('663,550').length).toBeGreaterThan(0);
    expect(screen.getAllByText('575,653').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Chandigarh/i, { selector: 'span' }).length).toBeGreaterThan(0);
    expect(screen.getAllByText('42071099999').length).toBeGreaterThan(0);
    expect(screen.getAllByText('relative_humidity').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('dew_point_depression').length).toBeGreaterThanOrEqual(2);

    // All expanded EDA figures present
    const expandedEda = screen.getByRole('region', {
      name: /Reproducible Exploratory Analysis — Combined Dataset/i,
    });
    const enlargeButtons = within(expandedEda).getAllByRole('button', {
      name: /full size/i,
    });
    expect(enlargeButtons).toHaveLength(13);

    // Lightbox open & Escape close
    fireEvent.click(enlargeButtons[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders explicit unavailable notice when cleaned dataset metadata is absent', async () => {
    vi.doMock('@/data/cleanedMetadata.generated', () => ({
      CLEANED_DATASET_METADATA: {
        available: false,
        reason: 'Local weather_clean.csv not present.',
        source_file: 'data/processed/weather_clean.csv',
        source_sha256: null,
        total_rows: null,
        column_count: null,
        observation_period: null,
        by_year: [],
        by_station: [],
        report_types: [],
        visibility_summary: null,
        low_visibility_counts: null,
      },
    }));

    const { DataExplorerPage: MockedDataExplorer } = await import('@/pages/DataExplorerPage');
    renderWithProviders(<MockedDataExplorer />, ['/data']);

    expect(screen.getByText(/Cleaned dataset metadata unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/Local weather_clean.csv not present/i)).toBeInTheDocument();
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);

    vi.doUnmock('@/data/cleanedMetadata.generated');
  });
});

describe('MethodologyPage', () => {
  it('displays architecture, scientific limitations, and all provider attributions', () => {
    renderWithProviders(<MethodologyPage />, ['/methodology']);

    expect(screen.getByRole('navigation', { name: /Primary navigation/i })).toBeInTheDocument();
    expect(screen.getByText(/No cloud or AWS resources are deployed/i)).toBeInTheDocument();
    expect(screen.getByText(/ROC-AUC is not accuracy/i)).toBeInTheDocument();
    expect(screen.getByText(/possible contributing factors, not a proven single cause/i)).toBeInTheDocument();
    expect(screen.getByText(/process-local threading\.Lock/i)).toBeInTheDocument();
    expect(screen.getByText(/does not guarantee that backend upstream requests/i)).toBeInTheDocument();

    expect(screen.getByText('NOAA Global Hourly')).toBeInTheDocument();
    expect(screen.getByText('Open-Meteo')).toBeInTheDocument();
    expect(screen.getByText('OSRM (Open Source Routing Machine)')).toBeInTheDocument();
    expect(screen.getByText('OpenStreetMap contributors')).toBeInTheDocument();
    expect(screen.getByText('Nominatim')).toBeInTheDocument();
  });
});
