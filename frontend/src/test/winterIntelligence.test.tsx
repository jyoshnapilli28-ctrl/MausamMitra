import type { ReactNode } from 'react';

import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { WinterIntelligencePage } from
  '@/pages/WinterIntelligencePage';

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

describe('Winter Intelligence', () => {

  it('renders verified research coverage', () => {
    openPage();

    const coverage = within(
      screen.getByRole('region', {
        name: 'Research coverage',
      })
    );

    for (const value of ['5', '10', '7', '42,036']) {
      expect(coverage.getByText(value))
        .toBeInTheDocument();
    }

    expect(screen.getAllByRole('row')).toHaveLength(16);
  });

  it('preserves historical pilot metrics', () => {
    openPage();

    const row = within(
      screen.getByRole('row', { name: /Amritsar/i })
    );

    expect(row.getByText('Evaluated')).toBeInTheDocument();
    expect(row.getByText('10,761')).toBeInTheDocument();
    expect(row.getByText('760.6')).toBeInTheDocument();
    expect(row.getByText('0.774')).toBeInTheDocument();
  });

  it('does not invent metrics for candidates', () => {
    openPage();

    const row = within(
      screen.getByRole('row', { name: /Patna/i })
    );

    expect(row.getByText('Candidate')).toBeInTheDocument();

    expect(row.getAllByText('—')).toHaveLength(4);
  });

  it('filters cities through regional cards', () => {
    openPage();

    const button = screen.getByRole('button', {
      name: /Punjab/i,
    });

    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-pressed', 'true');

    expect(screen.getAllByRole('row')).toHaveLength(4);

    expect(
      screen.getByRole('row', { name: /Ludhiana/i })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('row', { name: /Patna/i })
    ).not.toBeInTheDocument();
  });

  it('filters evaluated cities and candidates independently', () => {
    openPage();

    const filter = screen.getByRole('combobox', {
      name: 'Filter by evaluation status',
    });

    fireEvent.change(filter, {
      target: { value: 'Evaluated' },
    });

    expect(screen.getAllByRole('row')).toHaveLength(6);

    fireEvent.change(filter, {
      target: { value: 'Candidates' },
    });

    expect(screen.getAllByRole('row')).toHaveLength(11);
  });

  it('handles regions without evaluated pilots', () => {
    openPage();

    fireEvent.change(
      screen.getByRole('combobox', {
        name: 'Filter by region',
      }),
      { target: { value: 'Bihar' } }
    );

    fireEvent.change(
      screen.getByRole('combobox', {
        name: 'Filter by evaluation status',
      }),
      { target: { value: 'Evaluated' } }
    );

    expect(
      screen.getByText(
        'No locations match the selected filters.'
      )
    ).toBeInTheDocument();
  });

});
