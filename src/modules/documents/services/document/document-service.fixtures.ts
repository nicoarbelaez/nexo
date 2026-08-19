import type { Client, DocumentItem } from '@/generated/prisma';
import type { DocumentWithRelations } from '@/modules/documents/mappers/document-mapper';
import type { CreateDocumentInput } from '@/modules/documents/schemas/document/document';

export function buildClient(overrides: Partial<Client> = {}): Client {
  return {
    id: 'client_1',
    issuerId: 'issuer_1',
    ownerUserId: 'user_1',
    kind: 'company',
    displayName: "Acme",
    legalName: "EMPRESA ACME",
    tradeName: null,
    primaryContactName: null,
    taxIdType: 'nit',
    taxIdNumber: '900123456',
    taxIdDv: '8',
    email: null,
    phone: null,
    website: null,
    logoUrl: null,
    addressLine: null,
    city: 'Cali',
    region: null,
    postalCode: null,
    country: 'CO',
    status: 'active',
    notes: null,
    defaultCurrencyCode: 'COP',
    deletedAt: null,
    createdAt: new Date('2026-08-12T12:00:00.000Z'),
    updatedAt: new Date('2026-08-12T12:00:00.000Z'),
    ...overrides,
  } as Client;
}

export function buildItem(overrides: Partial<DocumentItem> = {}): DocumentItem {
  return {
    id: 'item_1',
    documentId: 'doc_1',
    position: 0,
    name: 'Diseño',
    quantity: 1,
    unitPrice: 1_000_000,
    taxRate: 19,
    taxAmount: 190_000,
    lineSubtotal: 1_000_000,
    lineTotal: 1_190_000,
    ...overrides,
  } as DocumentItem;
}

export function buildDoc(
  overrides: Partial<DocumentWithRelations> = {},
): DocumentWithRelations {
  const now = new Date('2026-08-12T12:00:00.000Z');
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
    title: 'Sitio web',
    concept: 'Propuesta',
    city: 'Cali',
    issueDate: now,
    validUntil: new Date('2026-09-01T00:00:00.000Z'),
    currencyCode: 'COP',
    subtotal: 1_000_000,
    discountTotal: 0,
    taxTotal: 190_000,
    withholdingTotal: 0,
    total: 1_190_000,
    issuedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    items: [buildItem()],
    sections: [],
    paymentColumns: [],
    paymentRows: [],
    ...overrides,
  } as unknown as DocumentWithRelations;
}

export const createDocumentInput = {
  type: 'quote',
  issuerId: 'issuer_1',
  clientId: 'client_1',
  title: 'Sitio web',
  issueDate: new Date('2026-08-12T00:00:00.000Z'),
  validUntil: new Date('2026-09-01T00:00:00.000Z'),
  currencyCode: 'COP',
  items: [
    {
      name: 'Diseño',
      description: undefined,
      quantity: 1,
      unit: undefined,
      unitPrice: 1_000_000,
      taxRate: 19,
    },
  ],
  sections: [],
  paymentPlan: {
    columns: [{ key: 'inicio', header: '50%', basis: 'percent' }],
    rows: [
      {
        concept: 'Sitio web',
        total: 1_190_000,
        cells: { inicio: { percent: 50, amount: null } },
      },
    ],
  },
} satisfies CreateDocumentInput;
