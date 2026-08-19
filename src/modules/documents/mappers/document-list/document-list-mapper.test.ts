import { describe, expect, it } from 'vitest';

import { toDocumentListDto } from '@/modules/documents/mappers/document-list/document-list-mapper';
import type { DocumentSummaryRow } from '@/modules/documents/mappers/document-list/document-list-mapper';

function buildRow(overrides: Partial<DocumentSummaryRow> = {}): DocumentSummaryRow {
  return {
    id: 'doc_1',
    type: 'quote',
    number: 7,
    version: 1,
    clientId: 'client_1',
    client: { displayName: "Acme" },
    status: 'sent',
    title: 'Cotización sitio web',
    issueDate: new Date('2026-08-01T00:00:00.000Z'),
    validUntil: new Date('2099-01-01T00:00:00.000Z'),
    currencyCode: 'COP',
    total: 1_190_000,
    createdAt: new Date('2026-08-01T00:00:00.000Z'),
    updatedAt: new Date('2026-08-01T00:00:00.000Z'),
    ...overrides,
  } as DocumentSummaryRow;
}

describe('toDocumentListDto', () => {
  it('maps a summary row into a lightweight list DTO', () => {
    const now = new Date('2026-08-14T00:00:00.000Z');
    const dto = toDocumentListDto(buildRow(), now);

    expect(dto).toMatchObject({
      id: 'doc_1',
      number: 7,
      clientId: 'client_1',
      clientDisplayName: "Acme",
      status: 'sent',
      effectiveStatus: 'sent',
      title: 'Cotización sitio web',
      total: '1190000.0000',
    });
    expect(dto.issueDate).toBe('2026-08-01T00:00:00.000Z');
  });

  it('derives effectiveStatus=expired when validUntil is in the past', () => {
    const now = new Date('2026-08-14T00:00:00.000Z');
    const dto = toDocumentListDto(
      buildRow({ validUntil: new Date('2026-01-01T00:00:00.000Z') }),
      now,
    );
    expect(dto.effectiveStatus).toBe('expired');
  });

  it('falls back to null clientDisplayName when the client is not included', () => {
    const dto = toDocumentListDto(buildRow({ client: null }));
    expect(dto.clientDisplayName).toBeNull();
  });
});
