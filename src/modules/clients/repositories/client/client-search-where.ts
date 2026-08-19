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
 * `legalName`, `email` and `phone` are nullable on Client. Track them so the
 * `notContains` branch can special-case them (see the null-safety note
 * below) instead of silently mis-handling `NULL` columns.
 */
const NULLABLE_SEARCHABLE_FIELDS = new Set<(typeof SEARCHABLE_FIELDS)[number]>([
  'legalName',
  'email',
  'phone',
]);

export function buildClientSearchWhere(
  search: string | undefined,
  operator: TextFilterOperator = DEFAULT_TEXT_OPERATOR,
): Prisma.ClientWhereInput {
  if (!search) return {};

  if (operator === 'notContains') {
    return {
      AND: SEARCHABLE_FIELDS.map((field) => {
        const notContains = {
          NOT: { [field]: { contains: search, mode: 'insensitive' } },
        } as Prisma.ClientWhereInput;

        if (!NULLABLE_SEARCHABLE_FIELDS.has(field)) return notContains;

        // SQL three-valued logic: `NOT (field ILIKE '%x%')` evaluates to
        // NULL (not TRUE) when `field` is NULL, which drops the whole
        // AND'd row from the result set even though a NULL field trivially
        // does not contain the search term. Explicitly accept NULL too
        // (see docs/incidents.md, INC-013).
        return {
          OR: [{ [field]: null } as Prisma.ClientWhereInput, notContains],
        };
      }),
    };
  }

  return {
    OR: SEARCHABLE_FIELDS.map(
      (field) =>
        ({
          [field]: { contains: search, mode: 'insensitive' },
        }) as Prisma.ClientWhereInput,
    ),
  };
}
