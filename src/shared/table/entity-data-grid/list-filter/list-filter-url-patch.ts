import type { ListFilterQuery } from '@/shared/table/entity-data-grid/query/list-filters-query';

export type ListFilterUrlPatch = Partial<ListFilterQuery> & { page?: number };

export function immediateListFilterPatch(
  mapped: ListFilterQuery,
  committed: ListFilterQuery,
): ListFilterUrlPatch | null {
  const chipsChanged =
    mapped.status !== committed.status ||
    mapped.statusOp !== committed.statusOp ||
    mapped.createdFrom !== committed.createdFrom ||
    mapped.createdTo !== committed.createdTo;
  const textOperatorChanged =
    mapped.searchOp !== committed.searchOp ||
    mapped.phoneOp !== committed.phoneOp ||
    mapped.taxIdOp !== committed.taxIdOp;
  const clearedText =
    mapped.search === '' &&
    mapped.phone === '' &&
    mapped.taxId === '' &&
    (committed.search !== '' || committed.phone !== '' || committed.taxId !== '');

  if (!chipsChanged && !textOperatorChanged && !clearedText) return null;

  return {
    ...(chipsChanged
      ? {
          status: mapped.status,
          statusOp: mapped.statusOp,
          createdFrom: mapped.createdFrom,
          createdTo: mapped.createdTo,
        }
      : {}),
    ...(textOperatorChanged
      ? {
          searchOp: mapped.searchOp,
          phoneOp: mapped.phoneOp,
          taxIdOp: mapped.taxIdOp,
        }
      : {}),
    ...(clearedText ? { search: '', phone: '', taxId: '' } : {}),
    page: 1,
  };
}

export function debouncedListFilterPatch(
  mapped: ListFilterQuery,
  committed: ListFilterQuery,
): ListFilterUrlPatch | null {
  if (
    mapped.search === committed.search &&
    mapped.phone === committed.phone &&
    mapped.taxId === committed.taxId
  ) {
    return null;
  }

  return {
    search: mapped.search,
    searchOp: mapped.searchOp,
    phone: mapped.phone,
    phoneOp: mapped.phoneOp,
    taxId: mapped.taxId,
    taxIdOp: mapped.taxIdOp,
    page: 1,
  };
}
