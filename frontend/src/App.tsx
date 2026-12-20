import { Component, Suspense, lazy, type ErrorInfo, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CONSUMER_ROUTES, RESEARCH_ROUTES } from '@/config/brand';

const HomePage = lazy(() =>
  import('@/pages/consumer/HomePage').then(
    (m) => ({ default: m.HomePage })
  )
);

const JourneyPlannerPage = lazy(() =>
  import('@/pages/consumer/JourneyPlannerPage').then(
    (m) => ({ default: m.JourneyPlannerPage })
  )
);

const WeatherExplorerPage = lazy(() =>
  import('@/pages/consumer/WeatherExplorerPage').then(
    (m) => ({ default: m.WeatherExplorerPage })
  )
);

const OverviewPage = lazy(() =>
  import('@/pages/OverviewPage').then((m) => ({ default: m.OverviewPage }))
);
const WinterIntelligencePage = lazy(() =>
  import('@/pages/WinterIntelligencePage').then(
    (m) => ({ default: m.WinterIntelligencePage })
  )
);

const SpatialWorkspacePage = lazy(() =>
  import('@/pages/SpatialWorkspacePage').then((m) => ({ default: m.SpatialWorkspacePage }))
);
const ScenarioComparisonPage = lazy(() =>
  import('@/pages/ScenarioComparisonPage').then((m) => ({ default: m.ScenarioComparisonPage }))
);
const MlLaboratoryPage = lazy(() =>
  import('@/pages/MlLaboratoryPage').then((m) => ({ default: m.MlLaboratoryPage }))
);
const DataExplorerPage = lazy(() =>
  import('@/pages/DataExplorerPage').then((m) => ({ default: m.DataExplorerPage }))
);
const MethodologyPage = lazy(() =>
  import('@/pages/MethodologyPage').then((m) => ({ default: m.MethodologyPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
    mutations: {
      retry: false,
    },
  },
});

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('FrostRoute UI ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-frost-bg p-6">
          <div className="w-full max-w-lg">
            <AlertBanner variant="error" title="Application error">
              <p>{this.state.message}</p>
            </AlertBanner>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function RouteLoadingFallback() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-frost-bg p-6"
      data-testid="route-loading-fallback"
    >
      <LoadingSpinner label="Loading page…" size="lg" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path={CONSUMER_ROUTES.home} element={<HomePage />} />
        <Route path={CONSUMER_ROUTES.journeyPlanner} element={<JourneyPlannerPage />} />
        <Route path={CONSUMER_ROUTES.weatherExplorer} element={<WeatherExplorerPage />} />

        <Route path={RESEARCH_ROUTES.overview} element={<OverviewPage />} />
        <Route path={RESEARCH_ROUTES.winter} element={<WinterIntelligencePage />} />
        <Route path={RESEARCH_ROUTES.spatial} element={<SpatialWorkspacePage />} />
        <Route path={RESEARCH_ROUTES.scenarios} element={<ScenarioComparisonPage />} />
        <Route path={RESEARCH_ROUTES.mlLab} element={<MlLaboratoryPage />} />
        <Route path={RESEARCH_ROUTES.data} element={<DataExplorerPage />} />
        <Route path={RESEARCH_ROUTES.methodology} element={<MethodologyPage />} />

        <Route path="/workspace" element={<Navigate to="/research/spatial" replace />} />
        <Route path="/scenarios" element={<Navigate to="/research/scenarios" replace />} />
        <Route path="/ml-lab" element={<Navigate to="/research/ml-lab" replace />} />
        <Route path="/data" element={<Navigate to="/research/data" replace />} />
        <Route path="/methodology" element={<Navigate to="/research/methodology" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
