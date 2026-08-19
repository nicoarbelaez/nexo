import { describe, expect, it } from 'vitest';

import { buildDocumentFieldWhere } from '@/modules/documents/repositories/document/document-field-where';

describe('buildDocumentFieldWhere', () => {
  it('returns empty when no chip filters are set', () => {
    expect(buildDocumentFieldWhere({})).toEqual({});
  });

  it('filters by related client phone/NIT and document createdAt', () => {
    expect(
      buildDocumentFieldWhere({
        phone: '+57 300',
        taxId: '800',
        createdFrom: '2026-03-01',
        createdTo: '2026-03-02',
      }),
    ).toEqual({
      AND: [
        { client: { phone: { contains: '57300' } } },
        { client: { taxIdNumber: { contains: '800' } } },
        {
          createdAt: {
            gte: new Date('2026-03-01T00:00:00.000Z'),
            lte: new Date('2026-03-02T23:59:59.999Z'),
          },
        },
      ],
    });
  });

  it('negates the related client phone with notContains null-safely (regression: NULL client.phone silently excluded every row, see INC-013)', () => {
    expect(
      buildDocumentFieldWhere({ phone: '300', phoneOp: 'notContains' }),
    ).toEqual({
      AND: [
        {
          client: {
            OR: [{ phone: null }, { phone: { not: { contains: '300' } } }],
          },
        },
      ],
    });
  });

  it('negates the related client taxId with notContains', () => {
    expect(
      buildDocumentFieldWhere({ taxId: '800', taxIdOp: 'notContains' }),
    ).toEqual({
      AND: [{ client: { taxIdNumber: { not: { contains: '800' } } } }],
    });
  });
});
