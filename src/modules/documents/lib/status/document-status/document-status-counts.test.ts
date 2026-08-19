import { describe, expect, it } from 'vitest';

import { computeDocumentStatusCounts } from '@/modules/documents/lib/status/document-status/document-status-counts';

const baseGroupBy = [
  { status: 'draft' as const, _count: 4 },
  { status: 'issued' as const, _count: 0 },
  { status: 'sent' as const, _count: 10 },
  { status: 'accepted' as const, _count: 2 },
  { status: 'rejected' as const, _count: 1 },
  { status: 'expired' as const, _count: 3 },
  { status: 'voided' as const, _count: 0 },
];

function totalOf(rows: typeof baseGroupBy): number {
  return rows.reduce((sum, row) => sum + row._count, 0);
}

describe('computeDocumentStatusCounts', () => {
  it('leaves sent/expired unchanged when nothing sent is actually past due', () => {
    const counts = computeDocumentStatusCounts(baseGroupBy, 0);

    expect(counts.sent).toBe(10);
    expect(counts.expired).toBe(3);
  });

  it('reallocates every sent-but-past document from sent to expired', () => {
    const counts = computeDocumentStatusCounts(baseGroupBy, 10);

    expect(counts.sent).toBe(0);
    expect(counts.expired).toBe(13);
  });

  it('reallocates a partial split between sent and expired', () => {
    const counts = computeDocumentStatusCounts(baseGroupBy, 4);

    expect(counts.sent).toBe(6);
    expect(counts.expired).toBe(7);
  });

  it('leaves every other status untouched by reallocation', () => {
    const counts = computeDocumentStatusCounts(baseGroupBy, 4);

    expect(counts.draft).toBe(4);
    expect(counts.accepted).toBe(2);
    expect(counts.rejected).toBe(1);
    expect(counts.voided).toBe(0);
  });

  it('preserves the original total after reallocation, for any split', () => {
    const originalTotal = totalOf(baseGroupBy);

    for (const sentButPast of [0, 1, 4, 10]) {
      const counts = computeDocumentStatusCounts(baseGroupBy, sentButPast);
      expect(counts.all).toBe(originalTotal);
    }
  });

  it('yields 0 for statuses missing from the groupBy rows', () => {
    const counts = computeDocumentStatusCounts(
      [{ status: 'sent', _count: 5 }],
      2,
    );

    expect(counts).toEqual({
      draft: 0,
      issued: 0,
      sent: 3,
      accepted: 0,
      rejected: 0,
      expired: 2,
      voided: 0,
      all: 5,
    });
  });
});
