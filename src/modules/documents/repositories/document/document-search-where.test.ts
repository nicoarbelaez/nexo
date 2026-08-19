import { describe, expect, it } from 'vitest';

import { buildDocumentSearchWhere } from '@/modules/documents/repositories/document/document-search-where';

describe('buildDocumentSearchWhere', () => {
  it('returns an empty predicate when there is no search', () => {
    expect(buildDocumentSearchWhere(undefined)).toEqual({});
    expect(buildDocumentSearchWhere('')).toEqual({});
  });

  it('matches title and client display name (case-insensitive) for non-numeric search', () => {
    expect(buildDocumentSearchWhere('acme')).toEqual({
      OR: [
        { title: { contains: 'acme', mode: 'insensitive' } },
        {
          client: { displayName: { contains: 'acme', mode: 'insensitive' } },
        },
      ],
    });
  });

  it('also matches the document number when search parses to an integer', () => {
    expect(buildDocumentSearchWhere('42')).toEqual({
      OR: [
        { title: { contains: '42', mode: 'insensitive' } },
        { client: { displayName: { contains: '42', mode: 'insensitive' } } },
        { number: 42 },
      ],
    });
  });

  it('does not add a number clause for non-integer numeric-looking search', () => {
    expect(buildDocumentSearchWhere('4.2')).toEqual({
      OR: [
        { title: { contains: '4.2', mode: 'insensitive' } },
        { client: { displayName: { contains: '4.2', mode: 'insensitive' } } },
      ],
    });
  });

  it('negates title and client display name with AND when operator is notContains', () => {
    expect(buildDocumentSearchWhere('acme', 'notContains')).toEqual({
      AND: [
        { NOT: { title: { contains: 'acme', mode: 'insensitive' } } },
        {
          NOT: {
            client: {
              displayName: { contains: 'acme', mode: 'insensitive' },
            },
          },
        },
      ],
    });
  });

  it('excludes the exact number match when operator is notContains', () => {
    expect(buildDocumentSearchWhere('42', 'notContains')).toEqual({
      AND: [
        { NOT: { title: { contains: '42', mode: 'insensitive' } } },
        {
          NOT: {
            client: { displayName: { contains: '42', mode: 'insensitive' } },
          },
        },
        { NOT: { number: 42 } },
      ],
    });
  });
});
