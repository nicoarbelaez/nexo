// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { IconSelect } from '@/shared/forms/icon-select/icon-select';

beforeAll(() => {
  // base-ui's floating positioner needs these in jsdom.
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.hasPointerCapture = vi.fn().mockReturnValue(false);
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
});

function openTrigger() {
  fireEvent.click(screen.getByRole('combobox', { name: 'Icono' }));
}

describe('IconSelect', () => {
  it('renders an empty-state trigger when no icon is selected', () => {
    render(<IconSelect id="icon" value="" onChange={() => {}} ariaLabel="Icono" />);
    expect(screen.getByRole('combobox', { name: 'Icono' })).toBeDefined();
  });

  it('lists "Sin icono" and every icon option when opened', () => {
    render(<IconSelect id="icon" value="" onChange={() => {}} ariaLabel="Icono" />);
    openTrigger();

    expect(screen.getByRole('option', { name: 'Sin icono' })).toBeDefined();
    expect(screen.getByRole('option', { name: 'Bot' })).toBeDefined();
    expect(screen.getByRole('option', { name: 'Escudo' })).toBeDefined();
  });

  it('filters options by search text', () => {
    render(<IconSelect id="icon" value="" onChange={() => {}} ariaLabel="Icono" />);
    openTrigger();

    const search = screen.getByPlaceholderText('Buscar ícono…');
    fireEvent.change(search, { target: { value: 'bot' } });

    expect(screen.getByRole('option', { name: 'Bot' })).toBeDefined();
    expect(screen.queryByRole('option', { name: 'Escudo' })).toBeNull();
    // "Sin icono" is pinned above the searchable set, so a non-matching
    // filter doesn't hide it.
    expect(screen.getByRole('option', { name: 'Sin icono' })).toBeDefined();
  });

  it('selects an icon on click and reports its value', () => {
    const onChange = vi.fn();
    render(<IconSelect id="icon" value="" onChange={onChange} ariaLabel="Icono" />);
    openTrigger();
    fireEvent.click(screen.getByRole('option', { name: 'Bot' }));

    expect(onChange).toHaveBeenCalledWith('bot');
  });
});
