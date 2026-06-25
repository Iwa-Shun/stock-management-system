import type { ReactElement } from 'react';
import '@testing-library/jest-dom/vitest';
import { render, type RenderOptions } from '@testing-library/react';

function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  return render(ui, options);
}

export * from '@testing-library/react';
export { renderWithProviders as render };
