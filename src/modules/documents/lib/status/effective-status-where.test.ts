import { describe, expect, it } from 'vitest';

import { buildDocumentStatusWhere } from '@/modules/documents/lib/status/effective-status-where';

describe('buildDocumentStatusWhere', () => {
  const now = new Date('2026-08-14T00:00:00.000Z');

  it('returns an empty predicate when no status filter is requested', () => {
    expect(buildDocumentStatusWhere(undefined, now)).toEqual({});
  });

  it('passes through a raw status untouched by expiry', () => {
    expect(buildDocumentStatusWhere('draft', now)).toEqual({
      status: 'draft',
    });
  });

  it('maps "expired" to sent + validUntil in the past', () => {
    expect(buildDocumentStatusWhere('expired', now)).toEqual({
      status: 'sent',
      validUntil: { lt: now },
    });
  });

  it('maps "sent" to sent + (validUntil null or in the future)', () => {
    expect(buildDocumentStatusWhere('sent', now)).toEqual({
      status: 'sent',
      OR: [{ validUntil: null }, { validUntil: { gte: now } }],
    });
  });

  it('negates a raw status with NOT when operator is isNot (bug #3: statusOp was never threaded through)', () => {
    expect(buildDocumentStatusWhere('draft', now, 'isNot')).toEqual({
      NOT: { status: 'draft' },
    });
  });

  it('negates the "expired" effective status with NOT when operator is isNot', () => {
    expect(buildDocumentStatusWhere('expired', now, 'isNot')).toEqual({
      NOT: { status: 'sent', validUntil: { lt: now } },
    });
  });

  it('negates the "sent" effective status with NOT when operator is isNot', () => {
    expect(buildDocumentStatusWhere('sent', now, 'isNot')).toEqual({
      NOT: {
        status: 'sent',
        OR: [{ validUntil: null }, { validUntil: { gte: now } }],
      },
    });
  });
});
