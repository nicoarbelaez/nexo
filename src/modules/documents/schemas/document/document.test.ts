import { describe, expect, it, vi } from 'vitest';

import { CreateDocumentSchema } from '@/modules/documents/schemas/document/document';

const baseItem = {
  name: 'Diseño web',
  quantity: 1,
  unitPrice: 1_200_000,
  taxRate: 19,
};

describe('CreateDocumentSchema', () => {
  it('accepts a minimal valid document', () => {
    const result = CreateDocumentSchema.safeParse({
      type: 'quote',
      issuerId: 'issuer_1',
      clientId: 'client_1',
      title: 'Cotización web',
      issueDate: '2026-06-23',
      validUntil: '2026-07-07',
      items: [baseItem],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.currencyCode).toBe('COP');
      expect(result.data.items[0]?.taxRate).toBe(19);
    }
  });

  it('rejects validUntil before issueDate', () => {
    const result = CreateDocumentSchema.safeParse({
      type: 'quote',
      issuerId: 'issuer_1',
      clientId: 'client_1',
      title: 'Cotización web',
      issueDate: '2026-07-07',
      validUntil: '2026-06-23',
      items: [baseItem],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes('validUntil'))).toBe(
        true,
      );
    }
  });

  it('requires at least one item', () => {
    const result = CreateDocumentSchema.safeParse({
      type: 'quote',
      issuerId: 'issuer_1',
      clientId: 'client_1',
      title: 'Cotización web',
      issueDate: '2026-06-23',
      items: [],
    });

    expect(result.success).toBe(false);
  });

  it('rejects an ancient issue date and a far-future validity', () => {
    const ancient = CreateDocumentSchema.safeParse({
      type: 'quote',
      clientId: 'client_1',
      title: 'Cotización web',
      issueDate: '1800-01-01',
      validUntil: '1800-01-15',
      items: [baseItem],
    });
    expect(ancient.success).toBe(false);

    const farFuture = CreateDocumentSchema.safeParse({
      type: 'quote',
      clientId: 'client_1',
      title: 'Cotización web',
      issueDate: '2026-06-23',
      validUntil: '9999-12-31',
      items: [baseItem],
    });
    expect(farFuture.success).toBe(false);
  });

  it('rejects an issue date after today and accepts today', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 16, 12, 0, 0));

    const future = CreateDocumentSchema.safeParse({
      type: 'quote',
      issuerId: 'issuer_1',
      clientId: 'client_1',
      title: 'Cotización web',
      issueDate: '2026-08-17',
      validUntil: '2026-08-31',
      items: [baseItem],
    });
    expect(future.success).toBe(false);
    if (!future.success) {
      expect(
        future.error.issues.some((issue) => issue.path.includes('issueDate')),
      ).toBe(true);
    }

    const today = CreateDocumentSchema.safeParse({
      type: 'quote',
      issuerId: 'issuer_1',
      clientId: 'client_1',
      title: 'Cotización web',
      issueDate: '2026-08-16',
      validUntil: '2026-08-31',
      items: [baseItem],
    });
    expect(today.success).toBe(true);

    vi.useRealTimers();
  });
});
