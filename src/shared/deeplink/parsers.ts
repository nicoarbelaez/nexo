import {
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  type HistoryOptions,
} from 'nuqs/server';

import {
  DEFAULT_SELECT_OPERATOR,
  DEFAULT_TEXT_OPERATOR,
  SELECT_FILTER_OPERATORS,
  TEXT_FILTER_OPERATORS,
} from '@/shared/table/entity-data-grid/query/filter-operator';

/** Shared URL write policy: replace history, drop keys that match defaults. */
export const DEEP_LINK_WRITE_OPTIONS = {
  history: 'replace' as HistoryOptions,
  clearOnDefault: true,
};

export function createTabParser<T extends string>(values: readonly T[], defaultValue: T) {
  return parseAsStringEnum<T>([...values]).withDefault(defaultValue);
}

/** Open/closed overlay (`?edit=true`). Pair with a tab parser on the same view. */
export function createOpenFlagParser(defaultOpen = false) {
  return parseAsBoolean.withDefault(defaultOpen);
}

/** Defaults shared by the URL parsers and the server-side list query schema. */
export const LIST_QUERY_DEFAULTS = {
  page: 1,
  perPage: 20,
  order: 'desc',
  search: '',
} as const;

/**
 * URL state for a paginated list (`?page=&perPage=&sort=&order=&search=`).
 *
 * `sortFields` is an allowlist: anything else in the address bar collapses to
 * `defaultSort`, so a hand-edited URL can never reach a column the server does
 * not accept. Spread it into a view's parser map alongside its own tab parser.
 */
export function createListQueryParsers<TSort extends string>(
  sortFields: readonly TSort[],
  defaultSort: TSort,
) {
  return {
    page: parseAsInteger.withDefault(LIST_QUERY_DEFAULTS.page),
    perPage: parseAsInteger.withDefault(LIST_QUERY_DEFAULTS.perPage),
    sort: parseAsStringEnum<TSort>([...sortFields]).withDefault(defaultSort),
    order: parseAsStringEnum<'asc' | 'desc'>(['asc', 'desc']).withDefault(
      LIST_QUERY_DEFAULTS.order,
    ),
    search: parseAsString.withDefault(LIST_QUERY_DEFAULTS.search),
    searchOp: parseAsStringEnum([...TEXT_FILTER_OPERATORS]).withDefault(DEFAULT_TEXT_OPERATOR),
    phone: parseAsString.withDefault(''),
    phoneOp: parseAsStringEnum([...TEXT_FILTER_OPERATORS]).withDefault(DEFAULT_TEXT_OPERATOR),
    taxId: parseAsString.withDefault(''),
    taxIdOp: parseAsStringEnum([...TEXT_FILTER_OPERATORS]).withDefault(DEFAULT_TEXT_OPERATOR),
    status: parseAsString.withDefault(''),
    statusOp: parseAsStringEnum([...SELECT_FILTER_OPERATORS]).withDefault(DEFAULT_SELECT_OPERATOR),
    createdFrom: parseAsString.withDefault(''),
    createdTo: parseAsString.withDefault(''),
  };
}
