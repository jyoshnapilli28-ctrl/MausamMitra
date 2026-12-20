import type { ReactNode } from 'react';

import { fireEvent, render, screen, within }
  from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { WinterIntelligencePage } from
  '@/pages/WinterIntelligencePage';

import { WinterModelComparison } from
  '@/components/research/WinterModelComparison';

vi.mock('@/components/layout/AppShell', () => ({
  AppShell: ({ title, children }: {
    title: string;
    children: ReactNode;
  }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
}));

function openPage() {
  render(
    <MemoryRouter>
      <WinterIntelligencePage />
    </MemoryRouter>
  );
}

function cityTable() {
  return within(
    screen.getByRole('table', {
      name: 'City-wise evaluation',
    })
  );
}

describe('Unified Winter Intelligence', () => {

  it('displays combined research coverage', () => {
    openPage();

    const coverage = within(
      screen.getByRole('region', {
        name: 'Research coverage',
      })
    );

    for (const value of [
      '15', '5,75,653', '7', '78,867',
    ]) {
      expect(coverage.getByText(value))
        .toBeInTheDocument();
    }

    expect(cityTable().getAllByRole('row'))
      .toHaveLength(16);
  });

  it('shows Amritsar station coverage and expanded evaluation', () => {
    openPage();

    const row = within(
      cityTable().getByRole('row', {
        name: /Amritsar/i,
      })
    );

    expect(row.getByText('42071099999')).toBeInTheDocument();
    expect(row.getByText('75,139')).toBeInTheDocument();
    expect(row.getByText('7,020')).toBeInTheDocument();
    expect(row.getByText('10,761')).toBeInTheDocument();
    expect(row.getByText('754')).toBeInTheDocument();
    expect(row.getByText('0.794')).toBeInTheDocument();
  });

  it('shows Patna station coverage and evaluation in the same register', () => {
    openPage();

    const row = within(
      cityTable().getByRole('row', {
        name: /Patna/i,
      })
    );

    expect(row.getByText('42492099999')).toBeInTheDocument();
    expect(row.getByText('78,918')).toBeInTheDocument();
    expect(row.getByText('2,787')).toBeInTheDocument();
    expect(row.getByText('10,667')).toBeInTheDocument();
    expect(row.getByText('334')).toBeInTheDocument();
    expect(row.getByText('0.647')).toBeInTheDocument();
  });

  it('reports observed rates with denominators and a seasonal comparison', () => {
    openPage();

    const section = screen
      .getByRole('heading', { name: 'Observed low-visibility frequency' })
      .closest('section');
    expect(section).not.toBeNull();
    expect(within(section as HTMLElement).getByText(/3,122 below 1,000 m \/ 19,103 evaluated observations/))
      .toBeInTheDocument();
    expect(within(section as HTMLElement).getByText(/3,178 below 1,000 m \/ 78,867 evaluated observations/))
      .toBeInTheDocument();
    expect(within(section as HTMLElement).getByText('16.3%')).toBeInTheDocument();
    expect(within(section as HTMLElement).getByText('4.0%')).toBeInTheDocument();

    const amritsar = within(
      within(section as HTMLElement).getByRole('row', { name: /Amritsar/ })
    );
    expect(amritsar.getByText('75,139')).toBeInTheDocument();
    expect(amritsar.getByText('7,020')).toBeInTheDocument();
    expect(amritsar.getByText('9.3%')).toBeInTheDocument();
  });

  it('filters regional research coverage', () => {
    openPage();

    fireEvent.click(
      screen.getByRole('button', { name: /Punjab/i })
    );

    expect(cityTable().getAllByRole('row'))
      .toHaveLength(4);

    fireEvent.change(
      screen.getByRole('combobox', {
        name: 'Filter by region',
      }),
      { target: { value: 'All regions' } }
    );

    expect(cityTable().getAllByRole('row'))
      .toHaveLength(16);
  });

  it('preserves the historical comparison separately', () => {
    openPage();

    const summary = screen.getByText(
      'Historical model comparison'
    );

    expect(summary.closest('details'))
      .not.toHaveAttribute('open');
  });

  it('supports historical comparison controls', () => {
    render(<WinterModelComparison />);

    fireEvent.change(
      screen.getByRole('combobox', {
        name: 'Comparison cohort',
      }),
      { target: { value: 'additional_10' } }
    );

    fireEvent.change(
      screen.getByRole('combobox', {
        name: 'Comparison period',
      }),
      { target: { value: 'jan_feb' } }
    );

    expect(screen.getByText('9,046')).toBeInTheDocument();
    expect(screen.getByText('634.89')).toBeInTheDocument();
    expect(screen.getByText('552.45')).toBeInTheDocument();
  });

});
