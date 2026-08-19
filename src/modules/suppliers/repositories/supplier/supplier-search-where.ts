import type { Prisma } from '@/generated/prisma';
import {
  DEFAULT_TEXT_OPERATOR,
  type TextFilterOperator,
} from '@/shared/table/entity-data-grid/query/filter-operator';

const SEARCHABLE_FIELDS = [
  'displayName',
  'legalName',
  'email',
  'taxIdNumber',
  'phone',
] as const;

/**
 * `legalName`, `email` and `phone` are nullable on Supplier. Mirrors
 * `buildClientSearchWhere`'s null-safety handling (see docs/incidents.md,
 * INC-013): `NOT (field ILIKE '%x%')` is NULL, not TRUE, when `field` is
 * NULL, so a `notContains` search must also accept NULL explicitly.
 */
const NULLABLE_SEARCHABLE_FIELDS = new Set<(typeof SEARCHABLE_FIELDS)[number]>([
  'legalName',
  'email',
  'phone',
]);

export function buildSupplierSearchWhere(
  search: string | undefined,
  operator: TextFilterOperator = DEFAULT_TEXT_OPERATOR,
): Prisma.SupplierWhereInput {
  if (!search) return {};

  if (operator === 'notContains') {
    return {
      AND: SEARCHABLE_FIELDS.map((field) => {
        const notContains = {
          NOT: { [field]: { contains: search, mode: 'insensitive' } },
        } as Prisma.SupplierWhereInput;

        if (!NULLABLE_SEARCHABLE_FIELDS.has(field)) return notContains;

        return {
          OR: [{ [field]: null } as Prisma.SupplierWhereInput, notContains],
        };
      }),
    };
  }

  return {
    OR: SEARCHABLE_FIELDS.map(
      (field) =>
        ({
          [field]: { contains: search, mode: 'insensitive' },
        }) as Prisma.SupplierWhereInput,
    ),
  };
}
