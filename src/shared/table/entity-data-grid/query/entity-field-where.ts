import {
  buildCreatedAtRangeWhere,
  digitsOnly,
} from '@/shared/table/entity-data-grid/query/created-at-range-where';
import {
  DEFAULT_TEXT_OPERATOR,
  type TextFilterOperator,
} from '@/shared/table/entity-data-grid/query/filter-operator';

export type DigitsTextClause = { contains: string } | { not: { contains: string } };

/**
 * Shared "digits-only text field, contains-or-not, plus created-at range"
 * filter shape used by both clients and documents. Callers wrap the returned
 * clause into their own Prisma field path (direct field vs. nested relation).
 */
export type EntityFieldFilters = {
  phone?: string;
  phoneOp?: TextFilterOperator;
  taxId?: string;
  taxIdOp?: TextFilterOperator;
  createdFrom?: string;
  createdTo?: string;
};

export function buildDigitsTextClause(
  digits: string,
  operator: TextFilterOperator = DEFAULT_TEXT_OPERATOR,
): DigitsTextClause {
  return operator === 'notContains' ? { not: { contains: digits } } : { contains: digits };
}

/**
 * Wraps a field clause into `{ [field]: clause }`, null-safely.
 *
 * SQL three-valued logic means `NOT (field ILIKE '%x%')` evaluates to NULL
 * (excluded from the result set) whenever `field` itself is NULL — even
 * though a NULL field trivially does NOT contain the search term. For a
 * nullable column, a `notContains` clause MUST also accept the field being
 * NULL, or every row with that column unset silently vanishes from the
 * "does not contain" result (see docs/incidents.md).
 */
export function buildNullSafeFieldWhere<K extends string>(
  field: K,
  clause: DigitsTextClause,
  fieldIsNullable: boolean,
): Record<K, DigitsTextClause> | { OR: [Record<K, null>, Record<K, DigitsTextClause>] } {
  const isNegated = 'not' in clause;
  if (!fieldIsNullable || !isNegated) {
    return { [field]: clause } as Record<K, DigitsTextClause>;
  }
  return {
    OR: [{ [field]: null } as Record<K, null>, { [field]: clause } as Record<K, DigitsTextClause>],
  };
}

type CreatedAtClause = Extract<ReturnType<typeof buildCreatedAtRangeWhere>, { createdAt: unknown }>;

export function buildEntityFieldAndClauses<
  TWrap extends {
    phone: (clause: DigitsTextClause) => unknown;
    taxId: (clause: DigitsTextClause) => unknown;
  },
>(
  filters: EntityFieldFilters,
  wrap: TWrap,
): Array<ReturnType<TWrap['phone']> | ReturnType<TWrap['taxId']> | CreatedAtClause> {
  const and: Array<ReturnType<TWrap['phone']> | ReturnType<TWrap['taxId']> | CreatedAtClause> = [];
  const phone = filters.phone ? digitsOnly(filters.phone) : '';
  const taxId = filters.taxId ? digitsOnly(filters.taxId) : '';

  if (phone) {
    and.push(
      wrap.phone(buildDigitsTextClause(phone, filters.phoneOp)) as ReturnType<TWrap['phone']>,
    );
  }
  if (taxId) {
    and.push(
      wrap.taxId(buildDigitsTextClause(taxId, filters.taxIdOp)) as ReturnType<TWrap['taxId']>,
    );
  }

  const createdAt = buildCreatedAtRangeWhere(filters);
  if ('createdAt' in createdAt) and.push(createdAt as CreatedAtClause);

  return and;
}
