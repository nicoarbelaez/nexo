import { describe, expect, it } from 'vitest';

import { assertDocumentDelegate } from '@/modules/documents/repositories/assert-document-delegate';

describe('assertDocumentDelegate', () => {
  it('fails fast when Prisma document delegate is missing (stale HMR client)', () => {
    expect(() => assertDocumentDelegate({ client: {} } as never)).toThrow(
      /Prisma client stale: missing document/,
    );
  });

  it('passes when findMany exists', () => {
    expect(() =>
      assertDocumentDelegate({
        document: { findMany: () => undefined },
      }),
    ).not.toThrow();
  });
});
