import type { Prisma } from '@/generated/prisma';
import {
  buildEntityFieldAndClauses,
  buildNullSafeFieldWhere,
  type EntityFieldFilters,
} from '@/shared/table/entity-data-grid/query/entity-field-where';

export type SupplierFieldFilters = EntityFieldFilters;

export function buildSupplierFieldWhere(
  filters: SupplierFieldFilters,
): Prisma.SupplierWhereInput {
  const and = buildEntityFieldAndClauses(filters, {
    // `phone` is nullable on Supplier — null-safe so a NULL phone still
    // counts as "does not contain" instead of vanishing from the results.
    phone: (clause): Prisma.SupplierWhereInput =>
      buildNullSafeFieldWhere('phone', clause, true) as Prisma.SupplierWhereInput,
    // `taxIdNumber` is required on Supplier, so no null-safety is needed.
    taxId: (clause): Prisma.SupplierWhereInput =>
      buildNullSafeFieldWhere(
        'taxIdNumber',
        clause,
        false,
      ) as Prisma.SupplierWhereInput,
  });

  return and.length > 0 ? { AND: and } : {};
}
