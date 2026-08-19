import { describe, expect, it } from 'vitest';

import { buildClientFieldWhere } from '@/modules/clients/repositories/client/client-field-where';

describe('buildClientFieldWhere', () => {
  it('returns empty when no chip filters are set', () => {
    expect(buildClientFieldWhere({})).toEqual({});
  });

  it('ANDs phone, taxId and createdAt range', () => {
    expect(
      buildClientFieldWhere({
        phone: '300 123',
        taxId: '900.123',
        createdFrom: '2026-01-01',
        createdTo: '2026-01-31',
      }),
    ).toEqual({
      AND: [
        { phone: { contains: '300123' } },
        { taxIdNumber: { contains: '900123' } },
        {
          createdAt: {
            gte: new Date('2026-01-01T00:00:00.000Z'),
            lte: new Date('2026-01-31T23:59:59.999Z'),
          },
        },
      ],
    });
  });

  it('negates phone with notContains null-safely (regression: NULL phone silently excluded every row, see INC-013)', () => {
    expect(
      buildClientFieldWhere({ phone: '300', phoneOp: 'notContains' }),
    ).toEqual({
      AND: [
        {
          OR: [{ phone: null }, { phone: { not: { contains: '300' } } }],
        },
      ],
    });
  });

  it('negates taxId with notContains (regression: operator was previously dropped)', () => {
    expect(
      buildClientFieldWhere({ taxId: '900', taxIdOp: 'notContains' }),
    ).toEqual({
      AND: [{ taxIdNumber: { not: { contains: '900' } } }],
    });
  });
});
