import type { Prisma } from '@/generated/prisma';
import {
  buildEntityFieldAndClauses,
  buildNullSafeFieldWhere,
  type EntityFieldFilters,
} from '@/shared/table/entity-data-grid/query/entity-field-where';

export type ClientFieldFilters = EntityFieldFilters;

export function buildClientFieldWhere(
  filters: ClientFieldFilters,
): Prisma.ClientWhereInput {
  const and = buildEntityFieldAndClauses(filters, {
    // `phone` is nullable on Client — null-safe so a NULL phone still
    // counts as "does not contain" instead of vanishing from the results.
    phone: (clause): Prisma.ClientWhereInput =>
      buildNullSafeFieldWhere('phone', clause, true) as Prisma.ClientWhereInput,
    // `taxIdNumber` is required on Client, so no null-safety is needed.
    taxId: (clause): Prisma.ClientWhereInput =>
      buildNullSafeFieldWhere(
        'taxIdNumber',
        clause,
        false,
      ) as Prisma.ClientWhereInput,
  });

  return and.length > 0 ? { AND: and } : {};
}
