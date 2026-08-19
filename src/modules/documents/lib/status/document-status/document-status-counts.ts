import type { DocumentStatus } from '@/generated/prisma';

export type DocumentStatusCountRow = {
  status: DocumentStatus;
  _count: number;
};

export type DocumentStatusCounts = Record<DocumentStatus, number> & {
  all: number;
};

const ALL_DOCUMENT_STATUSES: readonly DocumentStatus[] = [
  'draft',
  'issued',
  'sent',
  'accepted',
  'rejected',
  'expired',
  'voided',
];

/**
 * Turns a `groupBy({ by: ['status'] })` result — computed WITHOUT the status
 * filter, over the stored column value — plus a `sentButPast` count into the
 * quotes UI's tab counts, keyed by *effective* status.
 *
 * The stored `sent` value conflates two effective statuses: still-valid
 * "sent" and past-due "expired" (see `buildDocumentStatusWhere`). This
 * reallocates `sentButPast` documents from `sent` to `expired` WITHOUT
 * touching any other status, so the sum of every count (`all`) is preserved.
 */
export function computeDocumentStatusCounts(
  rows: DocumentStatusCountRow[],
  sentButPast: number,
): DocumentStatusCounts {
  const byStatus = new Map<DocumentStatus, number>(
    ALL_DOCUMENT_STATUSES.map((status) => [status, 0]),
  );
  for (const row of rows) {
    byStatus.set(row.status, row._count);
  }

  const storedSent = byStatus.get('sent') ?? 0;
  const storedExpired = byStatus.get('expired') ?? 0;
  byStatus.set('sent', storedSent - sentButPast);
  byStatus.set('expired', storedExpired + sentButPast);

  const all = ALL_DOCUMENT_STATUSES.reduce(
    (sum, status) => sum + (byStatus.get(status) ?? 0),
    0,
  );

  const counts = Object.fromEntries(byStatus) as Record<
    DocumentStatus,
    number
  >;

  return { ...counts, all };
}
