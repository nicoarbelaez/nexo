import type { Prisma } from '@/generated/prisma';
import {
  buildEntityFieldAndClauses,
  buildNullSafeFieldWhere,
  type EntityFieldFilters,
} from '@/shared/table/entity-data-grid/query/entity-field-where';

export type DocumentFieldFilters = EntityFieldFilters;

export function buildDocumentFieldWhere(
  filters: DocumentFieldFilters,
): Prisma.DocumentWhereInput {
  const and = buildEntityFieldAndClauses(filters, {
    // `client.phone` is nullable — null-safe so a NULL phone still counts
    // as "does not contain" instead of vanishing from the results.
    phone: (clause): Prisma.DocumentWhereInput => ({
      client: buildNullSafeFieldWhere(
        'phone',
        clause,
        true,
      ) as Prisma.ClientScalarRelationFilter,
    }),
    // `client.taxIdNumber` is required, so no null-safety is needed.
    taxId: (clause): Prisma.DocumentWhereInput => ({
      client: buildNullSafeFieldWhere(
        'taxIdNumber',
        clause,
        false,
      ) as Prisma.ClientScalarRelationFilter,
    }),
  });

  return and.length > 0 ? { AND: and } : {};
}
