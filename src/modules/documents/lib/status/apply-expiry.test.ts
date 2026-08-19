import { describe, expect, it } from 'vitest';

import { applyExpiry } from '@/modules/documents/lib/status/apply-expiry';

describe('applyExpiry', () => {
  const now = new Date('2026-08-12T12:00:00.000Z');

  it('marks sent documents past validUntil as expired', () => {
    expect(
      applyExpiry({
        status: 'sent',
        validUntil: new Date('2026-08-01T00:00:00.000Z'),
        now,
      }),
    ).toBe('expired');
  });

  it('keeps sent when validUntil is in the future', () => {
    expect(
      applyExpiry({
        status: 'sent',
        validUntil: new Date('2026-08-20T00:00:00.000Z'),
        now,
      }),
    ).toBe('sent');
  });

  it('does not expire draft or accepted', () => {
    expect(
      applyExpiry({
        status: 'draft',
        validUntil: new Date('2026-08-01T00:00:00.000Z'),
        now,
      }),
    ).toBe('draft');
    expect(
      applyExpiry({
        status: 'accepted',
        validUntil: new Date('2026-08-01T00:00:00.000Z'),
        now,
      }),
    ).toBe('accepted');
  });

  it('keeps status when validUntil is null', () => {
    expect(
      applyExpiry({ status: 'sent', validUntil: null, now }),
    ).toBe('sent');
  });
});
