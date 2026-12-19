import { Route } from 'lucide-react';
import { ConsumerShell } from '@/components/consumer/ConsumerShell';

export function JourneyPlannerPage() {
  return (
    <ConsumerShell>
      <section className="mm-container mm-section">
        <div className="mm-card p-8">
          <Route
            size={40}
            className="text-emerald-800"
            aria-hidden="true"
          />
          <h1 className="mt-5 text-3xl font-bold">
            Journey Planner
          </h1>
          <p className="mm-muted mt-3">
            Nationwide journey planning is under development.
            Route and weather integration will be added
            in the next implementation phase.
          </p>
        </div>
      </section>
    </ConsumerShell>
  );
}
