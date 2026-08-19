/**
 * The only filter operators this app currently implements end to end (UI
 * dropdown -> query params -> Prisma where clause). Every place that reads or
 * writes an operator string MUST import from here instead of hardcoding the
 * literal, so exposing a new operator in the UI can never again silently
 * no-op on the backend (see docs/incidents.md).
 */

export const TEXT_FILTER_OPERATORS = ['contains', 'notContains'] as const;
export type TextFilterOperator = (typeof TEXT_FILTER_OPERATORS)[number];

export const SELECT_FILTER_OPERATORS = ['is', 'isNot'] as const;
export type SelectFilterOperator = (typeof SELECT_FILTER_OPERATORS)[number];

export const DATE_RANGE_FILTER_OPERATORS = ['between'] as const;
export type DateRangeFilterOperator = (typeof DATE_RANGE_FILTER_OPERATORS)[number];

export const DEFAULT_TEXT_OPERATOR: TextFilterOperator = 'contains';
export const DEFAULT_SELECT_OPERATOR: SelectFilterOperator = 'is';

export function isTextFilterOperator(value: string): value is TextFilterOperator {
  return (TEXT_FILTER_OPERATORS as readonly string[]).includes(value);
}

export function isSelectFilterOperator(value: string): value is SelectFilterOperator {
  return (SELECT_FILTER_OPERATORS as readonly string[]).includes(value);
}
