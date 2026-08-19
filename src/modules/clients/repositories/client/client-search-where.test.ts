import { describe, expect, it } from 'vitest';

import { buildClientSearchWhere } from '@/modules/clients/repositories/client/client-search-where';

describe('buildClientSearchWhere', () => {
  it('returns an empty predicate when there is no search', () => {
    expect(buildClientSearchWhere(undefined)).toEqual({});
    expect(buildClientSearchWhere('')).toEqual({});
  });

  it('builds a case-insensitive OR across name/email/taxId fields', () => {
    expect(buildClientSearchWhere('acme')).toEqual({
      OR: [
        { displayName: { contains: 'acme', mode: 'insensitive' } },
        { legalName: { contains: 'acme', mode: 'insensitive' } },
        { email: { contains: 'acme', mode: 'insensitive' } },
        { taxIdNumber: { contains: 'acme', mode: 'insensitive' } },
        { phone: { contains: 'acme', mode: 'insensitive' } },
      ],
    });
  });

  it('builds the same OR when operator is explicitly contains', () => {
    expect(buildClientSearchWhere('acme', 'contains')).toEqual(
      buildClientSearchWhere('acme'),
    );
  });

  it('negates every field with AND when operator is notContains, null-safely for nullable columns', () => {
    // Regression (INC-013): `legalName`, `email` and `phone` are nullable on
    // Client. `NOT (field ILIKE '%x%')` evaluates to SQL NULL — not TRUE —
    // when `field` is NULL, which silently drops the row from an AND'd
    // WHERE clause even though a NULL field trivially does not contain the
    // search term. Every nullable field must also accept `field IS NULL`.
    expect(buildClientSearchWhere('acme', 'notContains')).toEqual({
      AND: [
        { NOT: { displayName: { contains: 'acme', mode: 'insensitive' } } },
        {
          OR: [
            { legalName: null },
            { NOT: { legalName: { contains: 'acme', mode: 'insensitive' } } },
          ],
        },
        {
          OR: [
            { email: null },
            { NOT: { email: { contains: 'acme', mode: 'insensitive' } } },
          ],
        },
        { NOT: { taxIdNumber: { contains: 'acme', mode: 'insensitive' } } },
        {
          OR: [
            { phone: null },
            { NOT: { phone: { contains: 'acme', mode: 'insensitive' } } },
          ],
        },
      ],
    });
  });

  it('excludes a client whose nullable fields are all NULL from a notContains match', () => {
    // Direct regression test for the reported bug: a client with every
    // nullable searchable field set to NULL must still be treated as "does
    // not contain <search>" rather than silently dropped.
    const where = buildClientSearchWhere('Acme', 'notContains');
    expect(where).toMatchObject({
      AND: expect.arrayContaining([
        expect.objectContaining({
          OR: expect.arrayContaining([{ legalName: null }]),
        }),
        expect.objectContaining({
          OR: expect.arrayContaining([{ email: null }]),
        }),
        expect.objectContaining({
          OR: expect.arrayContaining([{ phone: null }]),
        }),
      ]),
    });
  });
});
