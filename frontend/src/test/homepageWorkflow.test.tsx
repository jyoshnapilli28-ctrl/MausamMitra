import type { ReactNode } from 'react';

import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';

import { describe, expect, it, vi } from 'vitest';

import { HomePage } from '@/pages/consumer/HomePage';

vi.mock('@/components/consumer/ConsumerShell', () => ({
  ConsumerShell: ({ children }: {
    children: ReactNode;
  }) => <div>{children}</div>,
}));

function openHome() {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );
}

function workflow(name: string) {
  return within(
    screen.getByRole('region', { name })
  );
}

describe('Homepage interactive workflows', () => {

  it('displays all three workflows', () => {
    openHome();

    expect(workflow('Journey Planner').getByText(
      'Step 1 of 5'
    )).toBeInTheDocument();

    expect(workflow('Weather Explorer').getByText(
      'Step 1 of 4'
    )).toBeInTheDocument();

    expect(workflow('MausamMitra Research').getByText(
      'Step 1 of 5'
    )).toBeInTheDocument();
  });

  it('updates the selected step and progress', () => {
    openHome();

    const journey = workflow('Journey Planner');

    fireEvent.click(journey.getByRole('button', {
      name: /Discover routes/i,
    }));

    expect(journey.getByText(
      'Step 3 of 5'
    )).toBeInTheDocument();

    expect(journey.getByRole('progressbar'))
      .toHaveAttribute('aria-valuenow', '60');
  });

  it('maintains independent workflow selections', () => {
    openHome();

    fireEvent.click(
      workflow('Journey Planner').getByRole('button', {
        name: /Discover routes/i,
      })
    );

    fireEvent.click(
      workflow('Weather Explorer').getByRole('button', {
        name: /Visualize trends/i,
      })
    );

    expect(workflow('Journey Planner').getByText(
      'Step 3 of 5'
    )).toBeInTheDocument();

    expect(workflow('Weather Explorer').getByText(
      'Step 4 of 4'
    )).toBeInTheDocument();

    expect(workflow('MausamMitra Research').getByText(
      'Step 1 of 5'
    )).toBeInTheDocument();
  });

  it('supports previous and next navigation', () => {
    openHome();

    const journey = workflow('Journey Planner');

    expect(journey.getByRole('button', {
      name: 'Previous',
    })).toBeDisabled();

    fireEvent.click(journey.getByRole('button', {
      name: /^Next/,
    }));

    expect(journey.getByText(
      'Step 2 of 5'
    )).toBeInTheDocument();

    fireEvent.click(journey.getByRole('button', {
      name: 'Previous',
    }));

    expect(journey.getByText(
      'Step 1 of 5'
    )).toBeInTheDocument();
  });

  it('provides module navigation after completing a workflow', () => {
    openHome();

    const journey = workflow('Journey Planner');

    fireEvent.click(journey.getByRole('button', {
      name: /Compare journeys/i,
    }));

    expect(journey.getByRole('link', {
      name: /Open module/i,
    })).toHaveAttribute('href', '/journey-planner');

    expect(workflow('Weather Explorer').getByRole('link', {
      name: /Open Weather Explorer/i,
    })).toHaveAttribute('href', '/weather-explorer');

    expect(workflow('MausamMitra Research').getByRole('link', {
      name: /Explore Research/i,
    })).toHaveAttribute('href', '/research');
  });
});
