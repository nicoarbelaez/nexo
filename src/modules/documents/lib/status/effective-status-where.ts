import type { DocumentStatus, Prisma } from '@/generated/prisma';
import {
  DEFAULT_SELECT_OPERATOR,
  type SelectFilterOperator,
} from '@/shared/table/entity-data-grid/query/filter-operator';

function buildEffectiveStatusWhere(
  status: DocumentStatus,
  now: Date,
): Prisma.DocumentWhereInput {
  if (status === 'expired') {
    return { status: 'sent', validUntil: { lt: now } };
  }

  if (status === 'sent') {
    return {
      status: 'sent',
      OR: [{ validUntil: null }, { validUntil: { gte: now } }],
    };
  }

  return { status };
}

/**
 * Pushes the DB-computed "effective status" filter down into a Prisma
 * where clause so `count()` matches the paginated rows. `expired` and
 * `sent` are not real column values — they are derived from `status` +
 * `validUntil` (see `applyExpiry`).
 *
 * `document.status` is a required column, so negating it with `isNot` needs
 * no null-safety treatment (unlike the nullable text fields in
 * `client-search-where.ts` / `entity-field-where.ts`).
 */
export function buildDocumentStatusWhere(
  status: DocumentStatus | undefined,
  now: Date = new Date(),
  operator: SelectFilterOperator = DEFAULT_SELECT_OPERATOR,
): Prisma.DocumentWhereInput {
  if (!status) return {};

  const positive = buildEffectiveStatusWhere(status, now);
  return operator === 'isNot' ? { NOT: positive } : positive;
}
