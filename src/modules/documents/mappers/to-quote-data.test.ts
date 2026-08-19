import { describe, expect, it } from 'vitest';

import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import { toQuoteData } from '@/modules/documents/mappers/to-quote-data';

function buildDto(overrides: Partial<DocumentDto> = {}): DocumentDto {
  return {
    id: 'doc_1',
    issuerId: 'issuer_1',
    ownerUserId: 'user_1',
    type: 'quote',
    prefix: 'COT',
    number: 20,
    clientSequenceNumber: 1,
    version: 1,
    parentDocumentId: null,
    clientId: 'client_1',
    clientSnapshot: {
      displayName: "Acme",
      legalName: "EMPRESA ACME",
      tradeName: null,
      primaryContactName: 'Juanito',
      taxIdType: 'nit',
      taxIdNumber: '900123456',
      taxIdDv: '8',
      email: null,
      phone: null,
      addressLine: null,
      city: 'Cali',
      region: null,
      postalCode: null,
      country: 'CO',
    },
    status: 'sent',
    effectiveStatus: 'sent',
    title: 'Sitio web',
    concept: 'Propuesta web',
    city: 'Cali',
    issueDate: '2026-06-23T00:00:00.000Z',
    validUntil: '2026-07-07T00:00:00.000Z',
    currencyCode: 'COP',
    subtotal: '1000000.0000',
    discountTotal: '0.0000',
    taxTotal: '190000.0000',
    withholdingTotal: '0.0000',
    total: '1190000.0000',
    items: [
      {
        id: 'item_1',
        position: 0,
        name: 'Diseño web',
        description: null,
        quantity: 1,
        unit: null,
        unitPrice: '1000000.0000',
        discountRate: null,
        taxRate: 19,
        taxAmount: '190000.0000',
        lineSubtotal: '1000000.0000',
        lineTotal: '1190000.0000',
        withholdingRate: null,
        icon: null,
        parentItemId: null,
      },
    ],
    sections: [
      {
        id: 'sec_1',
        position: 0,
        kind: 'icon_list',
        title: 'Servicio y Garantía',
        items: [{ id: 'si_1', position: 0, icon: 'shield', text: '1 mes' }],
      },
      {
        id: 'sec_2',
        position: 1,
        kind: 'feature_group',
        title: 'Diseño',
        items: [{ id: 'si_2', position: 0, icon: 'layout', text: 'Portada' }],
      },
    ],
    paymentPlan: {
      columns: [
        {
          id: 'col_1',
          position: 0,
          key: 'inicio',
          header: 'Al iniciar',
          basis: 'percent',
        },
      ],
      rows: [
        {
          id: 'row_1',
          position: 0,
          concept: 'Al iniciar',
          total: '1190000.0000',
          cells: [
            { id: 'cell_1', columnKey: 'inicio', percent: 50, amount: '595000.0000' },
          ],
        },
        {
          id: 'row_2',
          position: 1,
          concept: 'Contra entrega',
          total: '1190000.0000',
          cells: [
            { id: 'cell_2', columnKey: 'inicio', percent: 50, amount: '595000.0000' },
          ],
        },
      ],
    },
    issuedAt: null,
    createdAt: '2026-06-23T00:00:00.000Z',
    updatedAt: '2026-06-23T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

describe('toQuoteData', () => {
  it('maps core quote fields, sections and payment plan', () => {
    const quote = toQuoteData(buildDto());

    expect(quote.quote?.number).toBe(20);
    expect(quote.quote?.date).toBe('23-06-2026');
    expect(quote.client?.taxId).toBe('900.123.456-8');
    expect(quote.billingInfo?.items[0]?.concept).toBe('Diseño web');
    expect(quote.billingGroups?.[0]?.items[0]?.concept).toBe('Diseño web');
    expect(quote.serviceWarranty?.title).toBe('Servicio y Garantía');
    expect(quote.features?.[0]?.title).toBe('Diseño');
    expect(quote.paymentProjection?.columns).toHaveLength(2);
    expect(quote.paymentProjection?.rows).toHaveLength(2);
    expect(quote.paymentProjection?.rows[0]?.values.total).toBe(1_190_000);
    expect(quote.paymentProjection?.rows[0]?.values.inicio).toBe(595_000);
  });

  it('maps every payment plan row to exactly one PaymentRow, filling missing cells with 0', () => {
    const quote = toQuoteData(
      buildDto({
        paymentPlan: {
          columns: [
            { id: 'c1', position: 0, key: 'a', header: 'A', basis: 'percent' },
            { id: 'c2', position: 1, key: 'b', header: 'B', basis: 'amount' },
          ],
          rows: [
            {
              id: 'r1',
              position: 0,
              concept: 'Diseño',
              total: '1000.0000',
              cells: [{ id: 'cell1', columnKey: 'a', percent: 50, amount: '500.0000' }],
            },
            {
              id: 'r2',
              position: 1,
              concept: 'Desarrollo',
              total: '2000.0000',
              cells: [{ id: 'cell2', columnKey: 'b', percent: null, amount: '300.0000' }],
            },
          ],
        },
      }),
    );

    expect(quote.paymentProjection?.rows).toHaveLength(2);
    expect(quote.paymentProjection?.rows[0]?.values).toEqual({
      a: 500,
      b: 0,
      total: 1000,
    });
    expect(quote.paymentProjection?.rows[1]?.values).toEqual({
      a: 0,
      b: 300,
      total: 2000,
    });
  });

  it('omits paymentProjection when the plan has no rows', () => {
    const quote = toQuoteData(
      buildDto({ paymentPlan: { columns: [], rows: [] } }),
    );
    expect(quote.paymentProjection).toBeUndefined();
  });

  it('maps nested document items into billing subItems', () => {
    const quote = toQuoteData(
      buildDto({
        items: [
          {
            id: 'g1',
            position: 0,
            name: 'Inversión inicial',
            description: null,
            quantity: 1,
            unit: null,
            unitPrice: '0.0000',
            discountRate: null,
            taxRate: 0,
            taxAmount: '0.0000',
            lineSubtotal: '0.0000',
            lineTotal: '0.0000',
            withholdingRate: null,
            icon: 'wallet',
            parentItemId: null,
          },
          {
            id: 'p1',
            position: 1,
            name: 'Costos iniciales',
            description: null,
            quantity: 1,
            unit: null,
            unitPrice: '0.0000',
            discountRate: null,
            taxRate: 0,
            taxAmount: '0.0000',
            lineSubtotal: '0.0000',
            lineTotal: '0.0000',
            withholdingRate: null,
            icon: null,
            parentItemId: 'g1',
          },
          {
            id: 'c1',
            position: 2,
            name: 'Tokens IA',
            description: null,
            quantity: 1,
            unit: null,
            unitPrice: '1000000.0000',
            discountRate: null,
            taxRate: 0,
            taxAmount: '0.0000',
            lineSubtotal: '1000000.0000',
            lineTotal: '1000000.0000',
            withholdingRate: null,
            icon: null,
            parentItemId: 'p1',
          },
        ],
      }),
    );

    expect(quote.billingGroups).toHaveLength(1);
    expect(quote.billingGroups?.[0]?.title).toBe('Inversión inicial');
    expect(quote.billingGroups?.[0]?.items[0]).toMatchObject({
      concept: 'Costos iniciales',
      subItems: [{ concept: 'Tokens IA', total: 1_000_000 }],
    });
  });
});
