// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { Label } from '@/components/ui/label';

afterEach(() => {
  cleanup();
});

describe('Label', () => {
  it('does not show a required marker by default', () => {
    render(<Label htmlFor="x">Nombre</Label>);
    expect(screen.getByText('Nombre').textContent).toBe('Nombre');
    expect(screen.queryByText('*')).toBeNull();
  });

  it('appends the required marker once when required', () => {
    render(
      <Label htmlFor="x" required>
        Nombre
      </Label>,
    );
    expect(screen.getByText('*')).toBeTruthy();
    expect(screen.getByText('(obligatorio)')).toBeTruthy();
  });
});
