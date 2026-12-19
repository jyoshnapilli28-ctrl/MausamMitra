import '@testing-library/jest-dom/vitest';
import React from 'react';
import { vi } from 'vitest';

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// In jsdom, layout dimensions are always 0x0. Provide realistic dimensions to
// Recharts' ResponsiveContainer so real chart SVGs render without false 0x0 warnings.
vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('recharts')>();
  return {
    ...actual,
    ResponsiveContainer: ({
      width = 800,
      height = 320,
      children,
    }: {
      width?: number | string;
      height?: number | string;
      children: React.ReactElement;
    }) => {
      const resolvedWidth = typeof width === 'number' && width > 0 ? width : 800;
      const resolvedHeight = typeof height === 'number' && height > 0 ? height : 320;
      return React.createElement(
        'div',
        { className: 'recharts-responsive-container', style: { width: resolvedWidth, height: resolvedHeight } },
        React.isValidElement(children)
          ? React.cloneElement(children as React.ReactElement<{ width?: number; height?: number }>, {
              width: resolvedWidth,
              height: resolvedHeight,
            })
          : children
      );
    },
  };
});
