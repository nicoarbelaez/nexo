import { z } from 'zod';
import { describe, expect, it } from 'vitest';

import {
  createListQuerySchema,
  PaginationQuerySchema,
} from '@/shared/pagination/pagination-schema';

describe('PaginationQuerySchema', () => {
  it('defaults page=1, perPage=20, order=desc, searchOp=contains', () => {
    const result = PaginationQuerySchema.parse({});
    expect(result).toEqual({
      page: 1,
      perPage: 20,
      order: 'desc',
      searchOp: 'contains',
    });
  });

  it('rejects a searchOp that is not implemented (regression: unimplemented operators must not reach Prisma)', () => {
    const result = PaginationQuerySchema.safeParse({ searchOp: 'startsWith' });
    expect(result.success).toBe(false);
  });

  it('rejects page=0', () => {
    const result = PaginationQuerySchema.safeParse({ page: '0' });
    expect(result.success).toBe(false);
  });

  it('rejects perPage over 100', () => {
    const result = PaginationQuerySchema.safeParse({ perPage: '999' });
    expect(result.success).toBe(false);
  });

  it('trims surrounding whitespace from search', () => {
    const result = PaginationQuerySchema.parse({ search: '  acme  ' });
    expect(result.search).toBe('acme');
  });

  it('rejects search longer than 200 chars', () => {
    const result = PaginationQuerySchema.safeParse({
      search: 'a'.repeat(201),
    });
    expect(result.success).toBe(false);
  });

  it('coerces string page/perPage from URL search params', () => {
    const result = PaginationQuerySchema.parse({ page: '2', perPage: '50' });
    expect(result).toMatchObject({ page: 2, perPage: 50 });
  });
});

describe('createListQuerySchema', () => {
  const schema = createListQuerySchema(z.object({ status: z.string().optional() }), {
    sortFields: ['name', 'createdAt'] as const,
    defaultSort: 'createdAt',
  });

  it('defaults sort to defaultSort and merges base + pagination fields', () => {
    const result = schema.parse({ status: 'active' });
    expect(result).toMatchObject({
      status: 'active',
      sort: 'createdAt',
      page: 1,
      perPage: 20,
      order: 'desc',
    });
  });

  it('defaults the chip operators to contains/contains', () => {
    const result = schema.parse({});
    expect(result).toMatchObject({ phoneOp: 'contains', taxIdOp: 'contains' });
  });

  it('accepts notContains for phoneOp/taxIdOp', () => {
    const result = schema.parse({ phoneOp: 'notContains', taxIdOp: 'notContains' });
    expect(result).toMatchObject({
      phoneOp: 'notContains',
      taxIdOp: 'notContains',
    });
  });

  it('rejects a phoneOp/taxIdOp that is not implemented', () => {
    expect(schema.safeParse({ phoneOp: 'startsWith' }).success).toBe(false);
    expect(schema.safeParse({ taxIdOp: 'empty' }).success).toBe(false);
  });

  it('accepts an allowed sort field', () => {
    const result = schema.parse({ sort: 'name' });
    expect(result.sort).toBe('name');
  });

  it('rejects an unknown sort field', () => {
    const result = schema.safeParse({ sort: 'unknownField' });
    expect(result.success).toBe(false);
  });
});
