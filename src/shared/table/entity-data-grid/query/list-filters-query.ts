import type { Filter } from '@/components/reui/filters';
import {
  DEFAULT_SELECT_OPERATOR,
  DEFAULT_TEXT_OPERATOR,
  isSelectFilterOperator,
  isTextFilterOperator,
  type SelectFilterOperator,
  type TextFilterOperator,
} from '@/shared/table/entity-data-grid/query/filter-operator';

export type ListFilterQuery = {
  search: string;
  searchOp: TextFilterOperator;
  phone: string;
  phoneOp: TextFilterOperator;
  taxId: string;
  taxIdOp: TextFilterOperator;
  status: string;
  statusOp: SelectFilterOperator;
  createdFrom: string;
  createdTo: string;
};

export const EMPTY_LIST_FILTER_QUERY: ListFilterQuery = {
  search: '',
  searchOp: DEFAULT_TEXT_OPERATOR,
  phone: '',
  phoneOp: DEFAULT_TEXT_OPERATOR,
  taxId: '',
  taxIdOp: DEFAULT_TEXT_OPERATOR,
  status: '',
  statusOp: DEFAULT_SELECT_OPERATOR,
  createdFrom: '',
  createdTo: '',
};

export function pickListFilterQuery(query: ListFilterQuery): ListFilterQuery {
  return {
    search: query.search,
    searchOp: query.searchOp,
    phone: query.phone,
    phoneOp: query.phoneOp,
    taxId: query.taxId,
    taxIdOp: query.taxIdOp,
    status: query.status,
    statusOp: query.statusOp,
    createdFrom: query.createdFrom,
    createdTo: query.createdTo,
  };
}

function firstString(values: unknown[] | undefined): string {
  const value = values?.[0];
  return typeof value === 'string' ? value : '';
}

function secondString(values: unknown[] | undefined): string {
  const value = values?.[1];
  return typeof value === 'string' ? value : '';
}

function toTextOperator(operator: string | undefined): TextFilterOperator {
  return operator != null && isTextFilterOperator(operator) ? operator : DEFAULT_TEXT_OPERATOR;
}

function toSelectOperator(operator: string | undefined): SelectFilterOperator {
  return operator != null && isSelectFilterOperator(operator) ? operator : DEFAULT_SELECT_OPERATOR;
}

export function filtersToListQuery(filters: Filter[]): ListFilterQuery {
  const byField = (field: string) => filters.find((filter) => filter.field === field);

  const search = byField('search');
  const phone = byField('phone');
  const taxId = byField('taxId');
  const status = byField('status');
  const created = byField('createdAt');

  return {
    search: firstString(search?.values),
    searchOp: toTextOperator(search?.operator),
    phone: firstString(phone?.values),
    phoneOp: toTextOperator(phone?.operator),
    taxId: firstString(taxId?.values),
    taxIdOp: toTextOperator(taxId?.operator),
    status: firstString(status?.values),
    statusOp: toSelectOperator(status?.operator),
    createdFrom: firstString(created?.values),
    createdTo: secondString(created?.values),
  };
}

function textChip(
  field: 'search' | 'phone' | 'taxId',
  value: string,
  operator: TextFilterOperator,
): Filter<string> {
  return {
    id: field,
    field,
    operator,
    values: [value],
  };
}

export function listQueryToFilters(query: ListFilterQuery): Filter<string>[] {
  const filters: Filter<string>[] = [textChip('search', query.search, query.searchOp)];

  if (query.phone.trim()) {
    filters.push(textChip('phone', query.phone, query.phoneOp));
  }
  if (query.taxId.trim()) {
    filters.push(textChip('taxId', query.taxId, query.taxIdOp));
  }
  if (query.status.trim()) {
    filters.push({
      id: 'status',
      field: 'status',
      operator: query.statusOp,
      values: [query.status],
    });
  }
  if (query.createdFrom.trim() || query.createdTo.trim()) {
    filters.push({
      id: 'createdAt',
      field: 'createdAt',
      operator: 'between',
      values: [query.createdFrom, query.createdTo],
    });
  }

  return filters;
}

export function listHasChipFilters(query: ListFilterQuery): boolean {
  return (
    query.search.trim() !== '' ||
    query.phone.trim() !== '' ||
    query.taxId.trim() !== '' ||
    query.status.trim() !== '' ||
    query.createdFrom.trim() !== '' ||
    query.createdTo.trim() !== ''
  );
}

export function listHasActiveFilters(
  query: ListFilterQuery & { tab: string },
  defaultStatus: string,
): boolean {
  return listHasChipFilters(query) || query.tab !== defaultStatus;
}

export function ensureSearchChip(filters: Filter[]): Filter[] {
  if (filters.some((filter) => filter.field === 'search')) return filters;
  return [
    {
      id: 'search',
      field: 'search',
      operator: DEFAULT_TEXT_OPERATOR,
      values: [''],
    },
    ...filters,
  ];
}
