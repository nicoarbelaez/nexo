import { describe, expect, it, vi } from 'vitest';

import type { Issuer } from '@/generated/prisma';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import type { DocumentService } from '@/modules/documents/services/document/document-service';
import {
  DocumentConflictError,
  DocumentValidationError,
} from '@/modules/documents/services/document/document-errors';
import { IssuerRepository } from '@/modules/issuers/repositories/issuer/issuer-repository';
import { QuoteService } from '@/modules/quotes/services/quote-service';

function buildIssuer(overrides: Partial<Issuer> = {}): Issuer {
  return {
    id: 'issuer_1',
    legalName: 'Acme SAS',
    tradeName: null,
    taxIdType: 'nit',
    taxIdNumber: '900123456',
    taxIdDv: '7',
    addressLine: null,
    city: null,
    country: 'CO',
    email: null,
    phone: null,
    logoUrl: null,
    dianResolutionNumber: null,
    dianResolutionDate: null,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    ...overrides,
  } as Issuer;
}

function mockIssuerList(issuers: Issuer[]) {
  vi.spyOn(IssuerRepository.prototype, 'list').mockResolvedValue(issuers);
}

function buildQuoteDto(overrides: Partial<DocumentDto> = {}): DocumentDto {
  return {
    id: 'quote_1',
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
    subtotal: '100',
    discountTotal: '0',
    taxTotal: '19',
    withholdingTotal: '0',
    total: '119',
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

function baseCreateInput() {
  return {
    clientId: 'client_1',
    title: 'Sitio',
    issueDate: new Date('2026-08-12'),
    validUntil: new Date('2026-09-01'),
    currencyCode: 'COP',
    items: [
      {
        name: 'A',
        description: undefined,
        quantity: 1,
        unit: undefined,
        unitPrice: 100,
        taxRate: 19,
      },
    ],
    sections: [],
    paymentPlan: { columns: [], rows: [] },
  };
}

describe('QuoteService', () => {
  it('create forces type quote, resolves the sole issuer, and writes document+quote atomically', async () => {
    mockIssuerList([buildIssuer()]);
    const documents = {
      create: vi.fn().mockResolvedValue(buildQuoteDto()),
    } as unknown as DocumentService;
    const service = new QuoteService(documents);

    await service.create('user_1', baseCreateInput());

    expect(documents.create).toHaveBeenCalledWith(
      'user_1',
      expect.objectContaining({ type: 'quote', issuerId: 'issuer_1' }),
      expect.any(Function),
    );
  });

  it('create writes the Quote extension row via the afterCreate hook passed to DocumentService', async () => {
    mockIssuerList([buildIssuer()]);
    const quoteCreate = vi.fn().mockResolvedValue({});
    const documents = {
      create: vi
        .fn()
        .mockImplementation(async (_owner, _input, afterCreate) => {
          const tx = { quote: { create: quoteCreate } };
          await afterCreate(tx, 'quote_1');
          return buildQuoteDto();
        }),
    } as unknown as DocumentService;
    const service = new QuoteService(documents);

    await service.create('user_1', baseCreateInput());

    expect(quoteCreate).toHaveBeenCalledWith({
      data: { documentId: 'quote_1', type: 'quote' },
    });
  });

  it('create rejects when 2+ issuers exist and none was selected', async () => {
    mockIssuerList([buildIssuer(), buildIssuer({ id: 'issuer_2' })]);
    const documents = {
      create: vi.fn(),
    } as unknown as DocumentService;
    const service = new QuoteService(documents);

    await expect(
      service.create('user_1', baseCreateInput()),
    ).rejects.toBeInstanceOf(DocumentValidationError);
    expect(documents.create).not.toHaveBeenCalled();
  });

  it('create uses the explicitly selected issuer when 2+ issuers exist', async () => {
    mockIssuerList([buildIssuer(), buildIssuer({ id: 'issuer_2' })]);
    const documents = {
      create: vi.fn().mockResolvedValue(buildQuoteDto({ issuerId: 'issuer_2' })),
    } as unknown as DocumentService;
    const service = new QuoteService(documents);

    await service.create('user_1', {
      ...baseCreateInput(),
      issuerId: 'issuer_2',
    });

    expect(documents.create).toHaveBeenCalledWith(
      'user_1',
      expect.objectContaining({ issuerId: 'issuer_2' }),
      expect.any(Function),
    );
  });

  it('applyTemplate rejects non-draft and unknown template', async () => {
    const sentDocs = {
      get: vi.fn().mockResolvedValue(buildQuoteDto({ status: 'sent' })),
    } as unknown as DocumentService;
    const sentService = new QuoteService(sentDocs);
    await expect(
      sentService.applyTemplate('user_1', 'quote_1', 'web-project'),
    ).rejects.toBeInstanceOf(DocumentConflictError);

    const draftDocs = {
      get: vi.fn().mockResolvedValue(buildQuoteDto({ status: 'draft' })),
      update: vi.fn(),
    } as unknown as DocumentService;
    const draftService = new QuoteService(draftDocs);
    await expect(
      draftService.applyTemplate('user_1', 'quote_1', 'missing'),
    ).rejects.toBeInstanceOf(DocumentValidationError);
  });

  it('applyTemplate merges seeded sections and payment plan', async () => {
    const documents = {
      get: vi.fn().mockResolvedValue(buildQuoteDto({ status: 'draft' })),
      update: vi.fn().mockResolvedValue(buildQuoteDto()),
    } as unknown as DocumentService;
    const service = new QuoteService(documents);
    await service.applyTemplate('user_1', 'quote_1', 'web-project');
    expect(documents.update).toHaveBeenCalledWith(
      'user_1',
      'quote_1',
      expect.objectContaining({
        sections: expect.any(Array),
        paymentPlan: expect.objectContaining({
          columns: expect.any(Array),
          rows: expect.any(Array),
        }),
      }),
    );
  });
});
