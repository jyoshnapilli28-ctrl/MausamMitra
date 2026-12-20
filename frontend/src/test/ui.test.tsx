import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppErrorBoundary, AppRoutes, RouteLoadingFallback } from '@/App';
import { DisclaimerBanner } from '@/components/layout/DisclaimerBanner';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { MetricCard } from '@/components/ui/MetricCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableScrollArea } from '@/components/ui/TableScrollArea';


function RouteLocationProbe() {
  const location = useLocation();
  return (
    <output data-testid="current-route">
      {location.pathname}
    </output>
  );
}

function renderAppRoute(initialEntry: string) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: 0 },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
        <RouteLocationProbe />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Phase A UI primitives and shell', () => {
  it('exposes wide tables as keyboard-accessible horizontal scroll regions', () => {
    render(
      <TableScrollArea label="Wide station metrics">
        <table>
          <tbody>
            <tr>
              <td>Station</td>
              <td>Observation count</td>
            </tr>
          </tbody>
        </table>
      </TableScrollArea>
    );

    const region = screen.getByRole('region', { name: 'Wide station metrics' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region).toHaveAttribute('aria-describedby');
    expect(document.getElementById(region.getAttribute('aria-describedby') ?? ''))
      .toHaveTextContent(/touch swipe or keyboard arrow keys/i);
  });

  it('renders scientific integrity disclaimer banner', () => {
    render(<DisclaimerBanner />);
    expect(screen.getByText(/Experimental Prototype:/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Zero experimental flags do not indicate safe travel conditions/i)
    ).toBeInTheDocument();
  });

  it('renders MetricCard with value, unit, and provenance badge', () => {
    render(
      <MetricCard
        label="Cleaned observations"
        value="307,313"
        unit="rows"
        detail="2021–2025"
        provenance="historical"
      />
    );
    expect(screen.getByText('307,313')).toBeInTheDocument();
    expect(screen.getByText('rows')).toBeInTheDocument();
    expect(screen.getByText('Historical Eval')).toBeInTheDocument();
  });

  it('renders StatusBadge text', () => {
    render(<StatusBadge tone="experimental">Score (uncalibrated)</StatusBadge>);
    expect(screen.getByText('Score (uncalibrated)')).toBeInTheDocument();
  });

  it('renders AlertBanner with alert role and request id', () => {
    render(
      <AlertBanner variant="busy" title="Analysis engine busy" requestId="req-123">
        <p>Please wait before retrying manually.</p>
      </AlertBanner>
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Request ID: req-123')).toBeInTheDocument();
  });

  it('renders EmptyState and DataTable empty fallback', () => {
    render(
      <>
        <EmptyState title="No route analyzed" description="Select origin and destination." />
        <DataTable
          caption="Sample rows"
          columns={[{ key: 'id', header: 'ID', render: (r: { id: number }) => r.id }]}
          rows={[]}
          rowKey={(r) => r.id}
          emptyMessage="Nothing yet"
        />
      </>
    );
    expect(screen.getByText('No route analyzed')).toBeInTheDocument();
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
  });

  it('renders AppRoutes overview and navigates to workspace route', async () => {
    renderAppRoute('/workspace');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /Spatial Intelligence Workspace/i },
        { timeout: 5000 }
      )
    ).toBeInTheDocument();

    expect(screen.getByTestId('current-route'))
      .toHaveTextContent('/research/spatial');

    expect(screen.getByRole('link', { name: /Methodology/i }))
      .toBeInTheDocument();
  }, 10000);

  it('navigates to Winter Intelligence from the research sidebar without falling back home', async () => {
    renderAppRoute('/research');

    fireEvent.click(
      await screen.findByRole('link', { name: /Winter Intelligence/i })
    );

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Winter Intelligence',
      })
    ).toBeInTheDocument();
    expect(screen.getByTestId('current-route')).toHaveTextContent(
      '/research/winter-intelligence'
    );
    expect(screen.getByText(/FrostRoute experimental prototype/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /Every journey/i })
    ).not.toBeInTheDocument();
  }, 10000);

  it('shows station-derived research coverage without pilot-region labels', async () => {
    renderAppRoute('/research');

    expect(await screen.findByText('15 station locations')).toBeInTheDocument();
    expect(screen.getByText(/station-coordinate envelope/)).toBeInTheDocument();
    expect(screen.queryByText(/pilot region/i)).not.toBeInTheDocument();
  });

  it('renders accessible Suspense loading fallback', () => {
    render(<RouteLoadingFallback />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText(/Loading page/i)).toBeInTheDocument();
  });

  it('catches render errors inside AppErrorBoundary', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenChild(): never {
      throw new Error('Synthetic render failure');
    }

    try {
      render(
        <AppErrorBoundary>
          <BrokenChild />
        </AppErrorBoundary>
      );
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText('Application error')).toBeInTheDocument();
      expect(screen.getByText('Synthetic render failure')).toBeInTheDocument();
    } finally {
      consoleSpy.mockRestore();
    }
  });


  const primaryRoutes: Array<[string, RegExp]> = [
    ['/', /Every journey/i],
    ['/journey-planner', /Your journey begins here/i],
    ['/weather-explorer', /Weather Explorer/i],
    ['/research', /Overview/i],
    ['/research/winter-intelligence', /Winter Intelligence/i],
    ['/research/spatial', /Spatial Intelligence Workspace/i],
    ['/research/scenarios', /Scenario Comparison/i],
    ['/research/ml-lab', /ML Laboratory/i],
    ['/research/data', /Data Explorer/i],
    ['/research/methodology', /Methodology/i],
  ];

  const sidebarRoutes: Array<[string, RegExp]> = [
    ['Overview', /Overview Dashboard/i],
    ['Winter Intelligence', /Winter Intelligence/i],
    ['Data Explorer', /Data Explorer/i],
    ['ML Laboratory', /ML Laboratory/i],
    ['Methodology', /Methodology & Transparency/i],
    ['Spatial Workspace', /Spatial Intelligence Workspace/i],
    ['Scenario Comparison', /Scenario Comparison/i],
  ];

  it.each(sidebarRoutes)('navigates to %s from the sidebar', async (label, heading) => {
    renderAppRoute('/research');

    fireEvent.click((await screen.findAllByRole('link', { name: new RegExp(label, 'i') }))[0]!);

    expect(
      await screen.findByRole('heading', { level: 1, name: heading })
    ).toBeInTheDocument();
    expect(screen.getByTestId('current-route')).not.toHaveTextContent(/^\/$/);
  });

  it.each(primaryRoutes)(
    'lazy-loads primary route %s',
    async (path, heading) => {
      renderAppRoute(path);

      expect(
        await screen.findByRole(
          'heading',
          { level: 1, name: heading },
          { timeout: 5000 }
        )
      ).toBeInTheDocument();

      expect(
        screen.getByTestId('current-route')
      ).toHaveTextContent(path);
    }
  );

  const legacyRoutes: Array<[string, string, RegExp]> = [
    ['/workspace', '/research/spatial', /Spatial Intelligence Workspace/i],
    ['/scenarios', '/research/scenarios', /Scenario Comparison/i],
    ['/ml-lab', '/research/ml-lab', /ML Laboratory/i],
    ['/data', '/research/data', /Data Explorer/i],
    ['/methodology', '/research/methodology', /Methodology/i],
  ];

  it.each(legacyRoutes)(
    'redirects legacy route %s to %s',
    async (legacyPath, destination, heading) => {
      renderAppRoute(legacyPath);

      expect(
        await screen.findByRole(
          'heading',
          { level: 1, name: heading },
          { timeout: 5000 }
        )
      ).toBeInTheDocument();

      expect(
        screen.getByTestId('current-route').textContent
      ).toBe(destination);
    }
  );

  it('redirects unknown routes to the consumer homepage', async () => {
    renderAppRoute('/unknown-test-page');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /Every journey/i },
        { timeout: 5000 }
      )
    ).toBeInTheDocument();

    expect(
      screen.getByTestId('current-route').textContent
    ).toBe('/');
  });

});
