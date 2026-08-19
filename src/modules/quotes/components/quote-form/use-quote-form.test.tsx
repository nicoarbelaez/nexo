// @vitest-environment jsdom
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { emptyDefaults } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import { toSubmitPayload } from '@/modules/quotes/lib/quote/quote-form-payload';
import { CreateQuoteSchema } from '@/modules/quotes/schemas/quote';
import { ApiError } from '@/shared/api/parse-json';

const pushMock = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

const toastAddMock = vi.fn();
vi.mock('@/components/ui/toast', () => ({
  toast: { add: (...args: unknown[]) => toastAddMock(...args) },
}));

vi.mock('@/modules/quotes/lib/quotes-api', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/modules/quotes/lib/quotes-api')>();
  return {
    ...actual,
    createQuoteApi: vi.fn(),
    updateQuoteApi: vi.fn(),
  };
});

// Imports AFTER the mocks above so the mocked module bindings are used.
import { useQuoteForm } from '@/modules/quotes/components/quote-form/use-quote-form';
import {
  createQuoteApi,
  updateQuoteApi,
  quotesQueryKeys,
} from '@/modules/quotes/lib/quotes-api';

function validQuoteValues() {
  const values = emptyDefaults();
  values.clientId = 'client-1';
  values.title = 'Cotización de prueba';
  values.items = [
    {
      name: 'Item 1',
      quantity: 1,
      unitPrice: 1000,
      taxRate: 19,
      discountRate: null,
    },
  ];
  values.sections = [
    {
      kind: 'feature_group',
      title: 'Funcionalidades',
      items: [{ text: 'Diseño responsivo' }],
    },
  ];
  const parsed = CreateQuoteSchema.safeParse(toSubmitPayload(values));
  if (!parsed.success) {
    throw new Error(
      `validQuoteValues() no produce un payload válido: ${JSON.stringify(parsed.error.issues)}`,
    );
  }
  return values;
}

const baseQuote = {
  id: 'quote-1',
  issuerId: 'issuer-1',
  clientId: 'client-1',
  title: 'Cotización existente',
  concept: null,
  city: null,
  issueDate: '2026-01-01T00:00:00.000Z',
  validUntil: '2026-01-16T00:00:00.000Z',
  currencyCode: 'COP',
  discountTotal: '0.0000',
  items: [],
  sections: [],
  paymentPlan: { columns: [], rows: [] },
  status: 'draft',
} as unknown as import('@/modules/documents/mappers/document-mapper').DocumentDto;

type HarnessProps = {
  mode: 'create' | 'edit';
  quote?: typeof baseQuote | null;
  clientId?: string;
  mountedField?: string;
};

let latestForm: ReturnType<typeof useQuoteForm>['form'] | undefined;

function Harness(props: HarnessProps) {
  const { form } = useQuoteForm(props);
  useEffect(() => {
    latestForm = form;
  }, [form]);
  if (!props.mountedField) return null;
  return (
    <form.Field name={props.mountedField as 'clientId'}>
      {() => null}
    </form.Field>
  );
}

function renderHarness(props: HarnessProps) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
  render(
    <QueryClientProvider client={queryClient}>
      <Harness {...props} />
    </QueryClientProvider>,
  );
  return { queryClient, invalidateSpy };
}

beforeEach(() => {
  pushMock.mockReset();
  toastAddMock.mockReset();
  vi.mocked(createQuoteApi).mockReset();
  vi.mocked(updateQuoteApi).mockReset();
  latestForm = undefined;
});

afterEach(() => {
  cleanup();
});

describe('useQuoteForm submit', () => {
  it('creates a quote, invalidates the list, and routes to the detail page', async () => {
    vi.mocked(createQuoteApi).mockResolvedValue({
      ...baseQuote,
      id: 'quote-new',
      title: 'Cotización de prueba',
    });
    const { invalidateSpy } = renderHarness({ mode: 'create' });
    latestForm!.setFieldValue(
      'clientId',
      validQuoteValues().clientId,
    );
    latestForm!.setFieldValue('title', validQuoteValues().title);
    latestForm!.setFieldValue('items', validQuoteValues().items);
    latestForm!.setFieldValue('sections', validQuoteValues().sections);

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(createQuoteApi).toHaveBeenCalledTimes(1);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: quotesQueryKeys.all });
    expect(pushMock).toHaveBeenCalledWith('/quotes/quote-new');
  });

  it('updates a quote, invalidates both list and detail, and routes to the detail page', async () => {
    vi.mocked(updateQuoteApi).mockResolvedValue({
      ...baseQuote,
      title: 'Actualizada',
    });
    const { invalidateSpy } = renderHarness({
      mode: 'edit',
      quote: baseQuote,
    });
    const values = validQuoteValues();
    latestForm!.setFieldValue('clientId', values.clientId);
    latestForm!.setFieldValue('title', values.title);
    latestForm!.setFieldValue('items', values.items);
    latestForm!.setFieldValue('sections', values.sections);

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(updateQuoteApi).toHaveBeenCalledWith(
      'quote-1',
      expect.objectContaining({ title: values.title }),
    );
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: quotesQueryKeys.all });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: quotesQueryKeys.detail('quote-1'),
    });
    expect(pushMock).toHaveBeenCalledWith('/quotes/quote-1');
  });

  it('does nothing in edit mode without a quote', async () => {
    renderHarness({ mode: 'edit', quote: null });
    const values = validQuoteValues();
    latestForm!.setFieldValue('clientId', values.clientId);
    latestForm!.setFieldValue('title', values.title);
    latestForm!.setFieldValue('items', values.items);
    latestForm!.setFieldValue('sections', values.sections);

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(createQuoteApi).not.toHaveBeenCalled();
    expect(updateQuoteApi).not.toHaveBeenCalled();
  });

  it('does not call the API when client validation fails', async () => {
    renderHarness({ mode: 'create' });
    // Leave clientId/title empty — client schema validation must fail.

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(createQuoteApi).not.toHaveBeenCalled();
    expect(
      latestForm!.getFieldMeta('clientId')?.errorMap.onSubmit,
    ).toBeTruthy();
  });
});

describe('useQuoteForm error mapping', () => {
  it('sets field errors and suppresses the toast when every issue maps to a registered field', async () => {
    vi.mocked(createQuoteApi).mockRejectedValue(
      new ApiError('Selecciona un cliente', {
        status: 400,
        issues: [{ path: ['clientId'], message: 'Selecciona un cliente' }],
      }),
    );
    renderHarness({ mode: 'create', mountedField: 'clientId' });
    const values = validQuoteValues();
    latestForm!.setFieldValue('clientId', values.clientId);
    latestForm!.setFieldValue('title', values.title);
    latestForm!.setFieldValue('items', values.items);
    latestForm!.setFieldValue('sections', values.sections);

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(
      latestForm!.getFieldMeta('clientId')?.errorMap.onSubmit,
    ).toBe('Selecciona un cliente');
    expect(toastAddMock).not.toHaveBeenCalled();
  });

  it('shows a fallback toast when an issue path is not registered on any field', async () => {
    vi.mocked(createQuoteApi).mockRejectedValue(
      new ApiError('Error de negocio', {
        status: 400,
        issues: [{ path: ['someUnmappedPath'], message: 'Error de negocio' }],
      }),
    );
    renderHarness({ mode: 'create' });
    const values = validQuoteValues();
    latestForm!.setFieldValue('clientId', values.clientId);
    latestForm!.setFieldValue('title', values.title);
    latestForm!.setFieldValue('items', values.items);
    latestForm!.setFieldValue('sections', values.sections);

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(toastAddMock).toHaveBeenCalledWith(
      expect.objectContaining({
        description: expect.stringContaining('Error de negocio'),
        type: 'error',
      }),
    );
  });

  it('shows a fallback toast when only SOME issues map to registered fields', async () => {
    vi.mocked(createQuoteApi).mockRejectedValue(
      new ApiError('Selecciona un cliente (+1 más)', {
        status: 400,
        issues: [
          { path: ['clientId'], message: 'Selecciona un cliente' },
          { path: ['someUnmappedPath'], message: 'Error de negocio' },
        ],
      }),
    );
    renderHarness({ mode: 'create', mountedField: 'clientId' });
    const values = validQuoteValues();
    latestForm!.setFieldValue('clientId', values.clientId);
    latestForm!.setFieldValue('title', values.title);
    latestForm!.setFieldValue('items', values.items);
    latestForm!.setFieldValue('sections', values.sections);

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(
      latestForm!.getFieldMeta('clientId')?.errorMap.onSubmit,
    ).toBe('Selecciona un cliente');
    expect(toastAddMock).toHaveBeenCalledTimes(1);
  });

  it('shows a toast without setting field errors for a plain Error', async () => {
    vi.mocked(createQuoteApi).mockRejectedValue(new Error('Falla de red'));
    renderHarness({ mode: 'create' });
    const values = validQuoteValues();
    latestForm!.setFieldValue('clientId', values.clientId);
    latestForm!.setFieldValue('title', values.title);
    latestForm!.setFieldValue('items', values.items);
    latestForm!.setFieldValue('sections', values.sections);

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(toastAddMock).toHaveBeenCalledWith(
      expect.objectContaining({ description: 'Falla de red', type: 'error' }),
    );
  });

  it('shows a generic toast for a non-Error throw', async () => {
    vi.mocked(createQuoteApi).mockRejectedValue('boom');
    renderHarness({ mode: 'create' });
    const values = validQuoteValues();
    latestForm!.setFieldValue('clientId', values.clientId);
    latestForm!.setFieldValue('title', values.title);
    latestForm!.setFieldValue('items', values.items);
    latestForm!.setFieldValue('sections', values.sections);

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(toastAddMock).toHaveBeenCalledWith(
      expect.objectContaining({
        description: 'Error desconocido',
        type: 'error',
      }),
    );
  });

  it('shows a toast for an ApiError with an empty issues array', async () => {
    vi.mocked(createQuoteApi).mockRejectedValue(
      new ApiError('Error de red', { status: 500, issues: [] }),
    );
    renderHarness({ mode: 'create' });
    const values = validQuoteValues();
    latestForm!.setFieldValue('clientId', values.clientId);
    latestForm!.setFieldValue('title', values.title);
    latestForm!.setFieldValue('items', values.items);
    latestForm!.setFieldValue('sections', values.sections);

    await act(async () => {
      await latestForm!.handleSubmit();
    });

    expect(toastAddMock).toHaveBeenCalledWith(
      expect.objectContaining({ description: 'Error de red', type: 'error' }),
    );
  });
});
