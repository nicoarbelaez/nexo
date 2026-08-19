import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import {
  defaultsFromQuote,
  emptyDefaults,
} from '@/modules/quotes/components/quote-form/quote-form-defaults';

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
    title: 'Sitio',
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

describe('emptyDefaults', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 16, 12, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('prefills clientId when creating from a client deep link', () => {
    expect(emptyDefaults('cmsrkoi7f000pg49ez27iczy6').clientId).toBe(
      'cmsrkoi7f000pg49ez27iczy6',
    );
  });

  it('defaults issue date to today and validity to 15 days later', () => {
    const values = emptyDefaults();

    expect(values.clientId).toBe('');
    expect(values.issueDate).toBe('2026-08-16');
    expect(values.validUntil).toBe('2026-08-31');
  });

  it('has no top-level notes field', () => {
    expect(emptyDefaults()).not.toHaveProperty('notes');
  });
});

describe('defaultsFromQuote', () => {
  it('preserves a notes-kind section and other kinds unaffected', () => {
    const dto = buildQuoteDto({
      sections: [
        {
          id: 'sec_1',
          position: 0,
          kind: 'feature_group',
          title: 'Chatbot',
          items: [{ id: 'i1', position: 0, icon: 'bot', text: 'Atención' }],
        },
        {
          id: 'sec_2',
          position: 1,
          kind: 'notes',
          title: 'Notas',
          items: [
            { id: 'i2', position: 0, icon: null, text: 'Entrega en 2 semanas' },
          ],
        },
      ],
    });

    const values = defaultsFromQuote(dto);

    expect(values).not.toHaveProperty('notes');
    expect(values.sections.map((s) => s.kind)).toEqual([
      'feature_group',
      'notes',
    ]);
    expect(values.sections[1]).toEqual({
      kind: 'notes',
      title: 'Notas',
      items: [{ text: 'Entrega en 2 semanas', icon: undefined }],
    });
  });

  it('loads an empty Notes list when the quote has no notes-kind section', () => {
    const dto = buildQuoteDto({
      sections: [
        {
          id: 'sec_1',
          position: 0,
          kind: 'feature_group',
          title: 'Chatbot',
          items: [{ id: 'i1', position: 0, icon: 'bot', text: 'Atención' }],
        },
      ],
    });

    const values = defaultsFromQuote(dto);

    expect(values.sections.some((s) => s.kind === 'notes')).toBe(false);
  });
});
