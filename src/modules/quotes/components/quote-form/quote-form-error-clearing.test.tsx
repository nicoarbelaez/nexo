// @vitest-environment jsdom
//
// Regression test for the "stale error" bug: once a field that failed
// `validators.onSubmit` gets corrected, its inline `FieldError` must
// disappear on the NEXT submit — and a row added AFTER a submit (a brand
// new array index that never existed during any previous validation pass)
// must surface its own error on submit, not stay silently unvalidated.
//
// Payment Plan rows are the cleanest place to prove this: unlike Breakdown
// rows (which intentionally drop untouched rows from validation, see
// `breakdown-persist.ts`), every Payment Plan row is always submitted and
// validated regardless of whether it was touched — so a blank new row MUST
// produce an error, and a fixed row MUST stop producing one.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('@/components/ui/toast', () => ({
  toast: { add: vi.fn() },
}));

import { useQuoteForm } from '@/modules/quotes/components/quote-form/use-quote-form';
import { PaymentPlanSection } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-section';
import { useQuoteBreakdownStore } from '@/shared/stores/quote-breakdown-store';

afterEach(() => {
  cleanup();
});

function Harness() {
  const { form } = useQuoteForm({ mode: 'create' });
  return (
    <>
      <PaymentPlanSection form={form} />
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
  useQuoteBreakdownStore.setState({ lines: [] });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <Harness />
    </QueryClientProvider>,
  );
}

function conceptAlerts() {
  return screen
    .queryAllByRole('alert')
    .map((node) => node.textContent)
    .filter((text) => text === 'El concepto es obligatorio');
}

async function submit() {
  await act(async () => {
    screen.getByText('Guardar').click();
  });
}

describe('quote form: payment plan row errors clear and follow the row, not the index', () => {
  it('clears a fixed row error on the next submit, and flags a newly added row on submit', async () => {
    renderHarness();

    await act(async () => {
      screen.getByText('Agregar hito').click();
    });
    await act(async () => {
      screen.getByText('Agregar fila').click();
    });

    await submit();
    expect(conceptAlerts()).toHaveLength(1);

    fireEvent.change(screen.getByLabelText('Concepto'), {
      target: { value: 'Anticipo' },
    });

    await submit();
    expect(conceptAlerts()).toHaveLength(0);

    await act(async () => {
      screen.getByText('Agregar fila').click();
    });

    await submit();
    expect(conceptAlerts()).toHaveLength(1);
  });

  it('shows and clears the hito header error, so a blank header is not silently unexplained', async () => {
    renderHarness();

    await act(async () => {
      screen.getByText('Agregar hito').click();
    });

    await submit();
    expect(
      screen
        .queryAllByRole('alert')
        .some((node) => node.textContent === 'El encabezado es obligatorio'),
    ).toBe(true);

    fireEvent.change(screen.getByLabelText('Encabezado de hito'), {
      target: { value: 'Anticipo' },
    });

    await submit();
    expect(
      screen
        .queryAllByRole('alert')
        .some((node) => node.textContent === 'El encabezado es obligatorio'),
    ).toBe(false);
  });
});
