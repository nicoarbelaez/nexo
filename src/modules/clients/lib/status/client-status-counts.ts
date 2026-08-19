import type { ClientStatus } from '@/generated/prisma';

export type ClientStatusCountRow = {
  status: ClientStatus;
  _count: number;
};

export type ClientStatusCounts = {
  active: number;
  archived: number;
  all: number;
};

const ALL_CLIENT_STATUSES: readonly ClientStatus[] = [
  'prospect',
  'active',
  'archived',
];

/**
 * Turns a `groupBy({ by: ['status'] })` result — computed WITHOUT the status
 * filter so every tab reads its own real count — into the tab counts the
 * clients UI needs. Missing statuses (no rows for them) yield 0, not
 * `undefined`. `all` sums every status, including `prospect`.
 */
export function computeClientStatusCounts(
  rows: ClientStatusCountRow[],
): ClientStatusCounts {
  const byStatus = new Map<ClientStatus, number>(
    ALL_CLIENT_STATUSES.map((status) => [status, 0]),
  );
  for (const row of rows) {
    byStatus.set(row.status, row._count);
  }

  const active = byStatus.get('active') ?? 0;
  const archived = byStatus.get('archived') ?? 0;
  const all = ALL_CLIENT_STATUSES.reduce(
    (sum, status) => sum + (byStatus.get(status) ?? 0),
    0,
  );

  return { active, archived, all };
}
