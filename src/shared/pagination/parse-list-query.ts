import type { z } from 'zod';

export type ParseListQueryResult<T> =
  { ok: true; data: T } | { ok: false; issues: z.core.$ZodIssue[] };

export function parseListQuery<T>(request: Request, schema: z.ZodType<T>): ParseListQueryResult<T> {
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());
  const result = schema.safeParse(params);

  if (!result.success) {
    return { ok: false, issues: result.error.issues };
  }

  return { ok: true, data: result.data };
}
