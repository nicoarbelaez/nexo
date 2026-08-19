// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import { QuoteDetailSummary } from '@/modules/quotes/components/quote-detail/quote-detail-summary';

afterEach(() => {
  cleanup();
});

function buildQuoteDto(overrides: Partial<DocumentDto> = {}): DocumentDto {
  return {
    id: 'doc_1',
    issuerId: 'issuer_1',
    ownerUserId: 'user_1',
    type: 'quote',
    prefix: null,
    number: null,
    clientSequenceNumber: null,
    version: 1,
    parentDocumentId: null,
    clientId: 'client_1',
    clientSnapshot: null,
    status: 'draft',
    effectiveStatus: 'draft',
    title: 'Sitio web',
    concept: null,
    city: null,
    issueDate: '2026-08-12T00:00:00.000Z',
    validUntil: '2026-09-01T00:00:00.000Z',
    currencyCode: 'COP',
    subtotal: '100.0000',
    discountTotal: '0.0000',
    taxTotal: '19.0000',
    withholdingTotal: '0.0000',
    total: '119.0000',
    items: [],
    sections: [],
    paymentPlan: { columns: [], rows: [] },
    issuedAt: null,
    createdAt: '2026-08-12T00:00:00.000Z',
    updatedAt: '2026-08-12T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

describe('QuoteDetailSummary notes rendering', () => {
  it('renders each notes-kind item as a separate list entry, icon when present, ordered by position', () => {
    const quote = buildQuoteDto({
      sections: [
        {
          id: 'sec_1',
          position: 0,
          kind: 'notes',
          title: 'Notas',
          items: [
            { id: 'i2', position: 1, icon: null, text: 'Sin icono' },
            { id: 'i1', position: 0, icon: 'shield', text: 'Con icono' },
          ],
        },
      ],
    });

    render(<QuoteDetailSummary quote={quote} />);

    const list = screen.getAllByRole('listitem');
    expect(list).toHaveLength(2);
    expect(list[0]?.textContent).toContain('Con icono');
    expect(list[1]?.textContent).toContain('Sin icono');
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Notas');
  });

  it('renders the persisted notes section title', () => {
    const quote = buildQuoteDto({
      sections: [
        {
          id: 'sec_1',
          position: 0,
          kind: 'notes',
          title: 'Condiciones',
          items: [{ id: 'i1', position: 0, icon: null, text: 'Pago 50%' }],
        },
      ],
    });

    render(<QuoteDetailSummary quote={quote} />);
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      'Condiciones',
    );
  });

  it('renders nothing for notes when there is no notes-kind section', () => {
    const quote = buildQuoteDto({ sections: [] });
    render(<QuoteDetailSummary quote={quote} />);
    expect(screen.queryByRole('list')).toBeNull();
  });
});
