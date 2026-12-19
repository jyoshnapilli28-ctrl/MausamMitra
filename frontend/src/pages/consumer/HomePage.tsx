import { useState } from 'react';

import { Link } from 'react-router-dom';

import { ConsumerShell } from
  '@/components/consumer/ConsumerShell';

import { BRAND, CONSUMER_ROUTES } from '@/config/brand';

import '@/styles/homepage.css';

interface WorkflowStep {
  title: string;
  description: string;
}

interface WorkflowProps {
  id: string;
  title: string;
  description: string;
  destination: string;
  action: string;
  steps: WorkflowStep[];
  variant?: string;
}

const journeySteps: WorkflowStep[] = [
  {
    title: 'Choose your locations',
    description:
      'Select your starting point and destination across India.',
  },
  {
    title: 'Set departure',
    description:
      'Choose your journey date and departure time in IST.',
  },
  {
    title: 'Discover routes',
    description:
      'Explore available road routes and nearby localities.',
  },
  {
    title: 'Explore weather',
    description:
      'View forecasts matched to estimated arrival times.',
  },
  {
    title: 'Compare journeys',
    description:
      'Compare distance, duration and weather conditions.',
  },
];

const weatherSteps: WorkflowStep[] = [
  {
    title: 'Select a location',
    description:
      'Search for a supported city, town or village.',
  },
  {
    title: 'Retrieve forecasts',
    description:
      'Access hourly and seven-day weather forecasts.',
  },
  {
    title: 'Understand conditions',
    description:
      'Explore temperature, rainfall, visibility, humidity and wind.',
  },
  {
    title: 'Visualize trends',
    description:
      'Discover how forecast conditions change over time.',
  },
];

const researchSteps: WorkflowStep[] = [
  {
    title: 'Historical data',
    description:
      'Study historical weather and visibility datasets.',
  },
  {
    title: 'Data preparation',
    description:
      'Understand preprocessing and meteorological features.',
  },
  {
    title: 'Model development',
    description:
      'Explore experimental visibility prediction models.',
  },
  {
    title: 'Scientific evaluation',
    description:
      'Examine model performance, errors and limitations.',
  },
  {
    title: 'Spatial analysis',
    description:
      'Investigate geographical patterns and departure scenarios.',
  },
];

function Workflow({
  id,
  title,
  description,
  destination,
  action,
  steps,
  variant = '',
}: WorkflowProps) {

  const [activeStep, setActiveStep] = useState(0);

  const step = steps[activeStep];

  if (!step) return null;

  const progress = (activeStep + 1) / steps.length * 100;

  return (
    <section
      id={id}
      className={`mm-home-workflow ${variant}`}
      aria-labelledby={`${id}-heading`}
    >
      <div className="mm-home-inner">

        <div className="mm-home-workflow-box">

          <div className="mm-home-section-header">

            <div>
              <h2 id={`${id}-heading`}>
                {title}
              </h2>

              <p>{description}</p>
            </div>

            <Link
              to={destination}
              className="mm-home-link"
            >
              {action}
              <span aria-hidden="true">↗</span>
            </Link>

          </div>

          <div className="mm-home-workflow-layout">

            <ol className="mm-home-step-list">

              {steps.map((item, index) => (
                <li key={item.title}>

                  <button
                    type="button"
                    aria-current={
                      activeStep === index ? 'step' : undefined
                    }
                    onClick={() => setActiveStep(index)}
                    className={
                      activeStep === index
                        ? 'mm-home-step-button active'
                        : 'mm-home-step-button'
                    }
                  >

                    <span className="mm-home-step-indicator">
                      {index + 1}
                    </span>

                    <span>{item.title}</span>

                    {activeStep === index && (
                      <span
                        className="mm-home-step-arrow"
                        aria-hidden="true"
                      >
                        →
                      </span>
                    )}

                  </button>

                </li>
              ))}

            </ol>

            <div className="mm-home-detail-panel">

              <div className="mm-home-progress-label">
                Step {activeStep + 1} of {steps.length}
              </div>

              <div
                className="mm-home-progress-track"
                role="progressbar"
                aria-label={`${title} workflow progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
              >
                <div
                  className="mm-home-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div
                key={activeStep}
                className="mm-home-step-detail"
                aria-live="polite"
              >
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>

              <div className="mm-home-step-controls">

                <button
                  type="button"
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep(
                    previous => Math.max(0, previous - 1)
                  )}
                >
                  Previous
                </button>

                {activeStep < steps.length - 1 ? (
                  <button
                    type="button"
                    className="mm-home-next"
                    onClick={() => setActiveStep(
                      previous => Math.min(
                        steps.length - 1,
                        previous + 1
                      )
                    )}
                  >
                    Next →
                  </button>
                ) : (
                  <Link
                    className="mm-home-next"
                    to={destination}
                  >
                    Open module →
                  </Link>
                )}

              </div>

            </div>

          </div>

          {variant === 'mm-home-research' && (
            <p className="mm-home-research-note">
              Experimental research predictions are separate
              from consumer weather forecasts.
              Road-level prediction accuracy has not
              been validated.
            </p>
          )}

        </div>

      </div>
    </section>
  );
}

export function HomePage() {

  return (
    <ConsumerShell>

      <main className="mm-home">

        <section className="mm-home-hero">

          <div className="mm-home-inner mm-home-hero-layout">

            <div className="mm-home-hero-title">

              <p className="mm-home-native">
                {BRAND.nativeName}
              </p>

              <h1>
                {BRAND.name}

                <span>
                  {BRAND.tagline}
                </span>
              </h1>

            </div>

            <div className="mm-home-hero-intro">

              <p>
                Explore the weather wherever you are
                and wherever you are going.
              </p>

              <p className="mm-home-hero-description">
                Plan road journeys across India, discover
                weather conditions along your route and
                explore the science behind our experimental
                visibility research.
              </p>

              <div className="mm-home-actions">

                <Link
                  to={CONSUMER_ROUTES.journeyPlanner}
                  className="mm-home-button-primary"
                >
                  Plan your journey
                  <span aria-hidden="true">→</span>
                </Link>

                <Link
                  to={CONSUMER_ROUTES.weatherExplorer}
                  className="mm-home-button-secondary"
                >
                  Explore weather
                  <span aria-hidden="true">→</span>
                </Link>

              </div>

            </div>

          </div>

        </section>

        <Workflow
          id="journey-workflow"
          title="Journey Planner"
          description="Understand the weather ahead, from your starting location to your destination."
          destination={CONSUMER_ROUTES.journeyPlanner}
          action="Open Journey Planner"
          steps={journeySteps}
        />

        <Workflow
          id="weather-workflow"
          title="Weather Explorer"
          description="Explore detailed weather forecasts and atmospheric conditions for your chosen location."
          destination={CONSUMER_ROUTES.weatherExplorer}
          action="Open Weather Explorer"
          steps={weatherSteps}
          variant="mm-home-weather"
        />

        <Workflow
          id="research-workflow"
          title="MausamMitra Research"
          description="Discover the scientific methodology behind our experimental weather and visibility research."
          destination={CONSUMER_ROUTES.research}
          action="Explore Research"
          steps={researchSteps}
          variant="mm-home-research"
        />

      </main>

    </ConsumerShell>
  );
}
