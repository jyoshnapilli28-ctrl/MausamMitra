import { fireEvent, render, screen, within }
  from '@testing-library/react';

import { describe, expect, it } from 'vitest';

import { WinterRegressionBenchmark } from
  '@/components/research/WinterRegressionBenchmark';

describe('Expanded regression benchmark', () => {

  it('renders all four validation models', () => {

    render(<WinterRegressionBenchmark />);

    expect(screen.getByText('1,21,987'))
      .toBeInTheDocument();

    const table = within(
      screen.getByRole('table', {
        name: 'Expanded regression metrics',
      })
    );

    expect(table.getAllByRole('row')).toHaveLength(5);

    expect(table.getByText('643.74'))
      .toBeInTheDocument();
  });

  it('switches to the combined 2025 test dataset', () => {

    render(<WinterRegressionBenchmark />);

    fireEvent.change(
      screen.getByRole('combobox', {
        name: 'Benchmark dataset',
      }),
      { target: { value: 'test' } }
    );

    expect(screen.getByText('78,867')).toBeInTheDocument();
    expect(screen.getByText('616.67')).toBeInTheDocument();
    expect(screen.getByText('616.05')).toBeInTheDocument();
  });

  it('supports winter-specific performance analysis', () => {

    render(<WinterRegressionBenchmark />);

    fireEvent.change(
      screen.getByRole('combobox', {
        name: 'Benchmark dataset',
      }),
      { target: { value: 'test' } }
    );

    fireEvent.change(
      screen.getByRole('combobox', {
        name: 'Benchmark season',
      }),
      { target: { value: 'jan_feb' } }
    );

    expect(screen.getByText('19,103')).toBeInTheDocument();
    expect(screen.getByText('626.52')).toBeInTheDocument();
  });

});
