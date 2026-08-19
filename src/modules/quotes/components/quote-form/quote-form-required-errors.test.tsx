// @vitest-environment jsdom
//
// Regression test: a form that is mounted fresh and submitted without
// touching anything must block the submit AND surface inline errors for
// every section that fails validation — not just the root fields
// (Cliente/Título) that are mounted via `form.Field`. Features, Breakdown
// and Payment Plan read validation errors off `errorMap.onSubmit.fields`
// through a hand-rolled `form.Subscribe`, and it's easy for that wiring to
// silently show nothing while the submit is still (correctly) blocked —
// see quote-form-error-map.ts for why `state.errorMap.onSubmit` itself is
// NOT where TanStack Form puts these messages.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TooltipProvider } from '@/components/ui/tooltip';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('@/components/ui/toast', () => ({
  toast: { add: vi.fn() },
}));

import { useQuoteForm } from '@/modules/quotes/components/quote-form/use-quote-form';
import { QuoteFormFeaturesSection } from '@/modules/quotes/components/quote-form/quote-form-features/features-section';
import { QuoteFormBreakdownSection } from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-section';
import { useQuoteBreakdownStore } from '@/shared/stores/quote-breakdown-store';

beforeEach(() => {
  useQuoteBreakdownStore.setState({ lines: [] });
});
afterEach(() => {
  cleanup();
});

function Harness() {
  const { form } = useQuoteForm({ mode: 'create' });
  return (
    <>
      <QuoteFormFeaturesSection form={form} />
      <QuoteFormBreakdownSection form={form} />
      <button
        type="button"
        onClick={() => {
          void form.handleSubmit();
        }}
      >
        Guardar
      </button>
    </>
  );
}

function renderHarness() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Harness />
      </TooltipProvider>
    </QueryClientProvider>,
  );
}

describe('quote form: inline errors on a fresh, untouched submit', () => {
  it('shows a role=alert for the missing Features card, the empty Breakdown table title, and the empty Breakdown row concept', async () => {
    renderHarness();

    await act(async () => {
      screen.getByText('Guardar').click();
    });

    const alerts = screen.getAllByRole('alert').map((node) => node.textContent);

    expect(alerts).toContain('Agrega al menos una card de funcionalidades');
    // Both the table title and the row concept map to the same zod message
    // ("El concepto es obligatorio") but at two different paths
    // (items[0].name vs items[0].children[0].name) — assert both show up as
    // two distinct alerts, not one.
    expect(
      alerts.filter((text) => text === 'El concepto es obligatorio'),
    ).toHaveLength(2);
    expect(
      alerts.some((text) =>
        text?.includes('El valor unitario debe ser mayor a 0.'),
      ),
    ).toBe(true);
    expect(
      screen.getByRole('button', {
        name: 'El valor unitario debe ser mayor a 0.',
      }),
    ).toBeTruthy();
  });

  it('always shows one feature card and one breakdown table, and hides delete on the last of each', async () => {
    renderHarness();

    expect(screen.getByLabelText('Título de la funcionalidad')).toBeTruthy();
    expect(screen.getByLabelText('Título del desglose')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Eliminar card' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Eliminar tabla' })).toBeNull();

    const addButtons = screen.getAllByRole('button', { name: 'Agregar' });
    await act(async () => {
      addButtons[0]!.click();
      addButtons[1]!.click();
    });

    expect(screen.getAllByRole('button', { name: 'Eliminar card' })).toHaveLength(
      2,
    );
    expect(screen.getAllByRole('button', { name: 'Eliminar tabla' })).toHaveLength(
      2,
    );

    await act(async () => {
      screen.getAllByRole('button', { name: 'Eliminar card' })[0]!.click();
      screen.getAllByRole('button', { name: 'Eliminar tabla' })[0]!.click();
    });

    expect(screen.queryByRole('button', { name: 'Eliminar card' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Eliminar tabla' })).toBeNull();
    expect(screen.getByLabelText('Título de la funcionalidad')).toBeTruthy();
    expect(screen.getByLabelText('Título del desglose')).toBeTruthy();
  });
});
