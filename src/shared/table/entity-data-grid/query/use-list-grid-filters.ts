'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import type { Filter } from '@/components/reui/filters';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import {
  ensureSearchChip,
  filtersToListQuery,
  listHasChipFilters,
  listQueryToFilters,
  type ListFilterQuery,
} from '@/shared/table/entity-data-grid/query/list-filters-query';
import {
  debouncedListFilterPatch,
  immediateListFilterPatch,
  type ListFilterUrlPatch,
} from '@/shared/table/entity-data-grid/list-filter/list-filter-url-patch';

type ListGridFiltersResult = {
  filters: Filter<string>[];
  onFiltersChange: (filters: Filter[]) => void;
  hasChipFilters: boolean;
};

export function useListGridFilters(options: {
  query: ListFilterQuery;
  onQueryChange: (patch: ListFilterUrlPatch) => void;
}): ListGridFiltersResult {
  const { query, onQueryChange } = options;
  const [filters, setFilters] = useState(() => listQueryToFilters(query));
  const parsed = useMemo(() => filtersToListQuery(filters), [filters]);
  const debouncedSearch = useDebouncedValue(parsed.search);
  const debouncedPhone = useDebouncedValue(parsed.phone);
  const debouncedTaxId = useDebouncedValue(parsed.taxId);
  const onQueryChangeRef = useRef(onQueryChange);
  const queryRef = useRef(query);

  useEffect(() => {
    onQueryChangeRef.current = onQueryChange;
  }, [onQueryChange]);

  useEffect(() => {
    queryRef.current = query;
  }, [query]);

  useEffect(() => {
    if (
      debouncedSearch !== parsed.search ||
      debouncedPhone !== parsed.phone ||
      debouncedTaxId !== parsed.taxId
    ) {
      return;
    }
    const patch = debouncedListFilterPatch(parsed, queryRef.current);
    if (!patch) return;
    onQueryChangeRef.current(patch);
  }, [debouncedPhone, debouncedSearch, debouncedTaxId, parsed]);

  function onFiltersChange(next: Filter[]) {
    const withSearch = ensureSearchChip(next) as Filter<string>[];
    setFilters(withSearch);
    const mapped = filtersToListQuery(withSearch);
    const patch = immediateListFilterPatch(mapped, queryRef.current);
    if (patch) onQueryChangeRef.current(patch);
  }

  return {
    filters,
    onFiltersChange,
    hasChipFilters: listHasChipFilters(parsed),
  };
}
