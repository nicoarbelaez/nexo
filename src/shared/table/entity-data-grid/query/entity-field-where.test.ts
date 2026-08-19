import { describe, expect, it } from 'vitest';

import {
  buildDigitsTextClause,
  buildEntityFieldAndClauses,
} from '@/shared/table/entity-data-grid/query/entity-field-where';

describe('buildDigitsTextClause', () => {
  it('defaults to a contains clause', () => {
    expect(buildDigitsTextClause('300')).toEqual({ contains: '300' });
  });

  it('builds a contains clause', () => {
    expect(buildDigitsTextClause('300', 'contains')).toEqual({
      contains: '300',
    });
  });

  it('builds a negated (not-contains) clause', () => {
    expect(buildDigitsTextClause('300', 'notContains')).toEqual({
      not: { contains: '300' },
    });
  });
});

describe('buildEntityFieldAndClauses', () => {
  const wrap = {
    phone: (clause: ReturnType<typeof buildDigitsTextClause>) => ({
      phone: clause,
    }),
    taxId: (clause: ReturnType<typeof buildDigitsTextClause>) => ({
      taxIdNumber: clause,
    }),
  };

  it('returns no clauses when nothing is set', () => {
    expect(buildEntityFieldAndClauses({}, wrap)).toEqual([]);
  });

  it('strips non-digit characters before building phone/taxId clauses', () => {
    expect(buildEntityFieldAndClauses({ phone: '300 123', taxId: '900.123' }, wrap)).toEqual([
      { phone: { contains: '300123' } },
      { taxIdNumber: { contains: '900123' } },
    ]);
  });

  it('negates phone when phoneOp is notContains', () => {
    expect(buildEntityFieldAndClauses({ phone: '300', phoneOp: 'notContains' }, wrap)).toEqual([
      { phone: { not: { contains: '300' } } },
    ]);
  });

  it('negates taxId when taxIdOp is notContains', () => {
    expect(buildEntityFieldAndClauses({ taxId: '900', taxIdOp: 'notContains' }, wrap)).toEqual([
      { taxIdNumber: { not: { contains: '900' } } },
    ]);
  });

  it('appends the createdAt range clause when present', () => {
    expect(
      buildEntityFieldAndClauses({ createdFrom: '2026-01-01', createdTo: '2026-01-31' }, wrap),
    ).toEqual([
      {
        createdAt: {
          gte: new Date('2026-01-01T00:00:00.000Z'),
          lte: new Date('2026-01-31T23:59:59.999Z'),
        },
      },
    ]);
  });
});
