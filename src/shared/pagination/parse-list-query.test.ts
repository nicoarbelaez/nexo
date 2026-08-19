import { z } from 'zod';
import { describe, expect, it } from 'vitest';

import { parseListQuery } from '@/shared/pagination/parse-list-query';

const schema = z.object({
  page: z.coerce.number().default(1),
  status: z.string().optional(),
});

describe('parseListQuery', () => {
  it('parses URL search params into the schema', () => {
    const request = new Request('https://example.com/api/clients?page=2&status=active');
    const result = parseListQuery(request, schema);
    expect(result).toEqual({ ok: true, data: { page: 2, status: 'active' } });
  });

  it('applies schema defaults when a param is absent', () => {
    const request = new Request('https://example.com/api/clients');
    const result = parseListQuery(request, schema);
    expect(result).toEqual({ ok: true, data: { page: 1 } });
  });

  it('returns issues when validation fails', () => {
    const strict = z.object({ page: z.coerce.number().int().max(1) });
    const request = new Request('https://example.com/api/clients?page=5');
    const result = parseListQuery(request, strict);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues.length).toBeGreaterThan(0);
    }
  });
});
