'use client';

import { FunnelXIcon, ListFilterIcon } from 'lucide-react';

import { DEFAULT_I18N, Filters, type FilterFieldConfig } from '@/components/reui/filters';
import { Button } from '@/components/ui/button';
import type { ListFilterQuery } from '@/shared/table/entity-data-grid/query/list-filters-query';
import type { ListFilterUrlPatch } from '@/shared/table/entity-data-grid/list-filter/list-filter-url-patch';
import { useListGridFilters } from '@/shared/table/entity-data-grid/query/use-list-grid-filters';

const FILTERS_I18N = {
  addFilter: 'Filtro',
  addFilterTitle: 'Agregar filtro',
  searchFields: 'Buscar filtro...',
  noFieldsFound: 'No hay filtros.',
  noResultsFound: 'Sin resultados.',
  select: 'Seleccionar...',
  true: 'Sí',
  false: 'No',
  min: 'Mín',
  max: 'Máx',
  to: 'a',
  selected: 'seleccionados',
  selectedCount: 'seleccionados',
  loadingOptions: 'Cargando...',
  errorLoadingOptions: 'No se pudieron cargar las opciones.',
  operators: {
    ...DEFAULT_I18N.operators,
    is: 'es',
    isNot: 'no es',
    isAnyOf: 'es alguno de',
    isNotAnyOf: 'no es ninguno de',
    contains: 'contiene',
    notContains: 'no contiene',
    startsWith: 'empieza por',
    endsWith: 'termina en',
    isExactly: 'es exactamente',
    before: 'antes de',
    after: 'después de',
    between: 'entre',
    notBetween: 'fuera de',
    equals: 'igual a',
    notEquals: 'distinto de',
    greaterThan: 'mayor que',
    lessThan: 'menor que',
    empty: 'está vacío',
    notEmpty: 'no está vacío',
  },
} as const;

type EntityDataGridFiltersProps = {
  fields: FilterFieldConfig[];
  query: ListFilterQuery;
  onQueryChange: (patch: ListFilterUrlPatch) => void;
};

/**
 * Owns filter draft state so keystrokes do not re-render the DataGrid.
 * Text chips debounce into the URL; status/dates and clear write immediately.
 */
export function EntityDataGridFilters({
  fields,
  query,
  onQueryChange,
}: EntityDataGridFiltersProps) {
  const { filters, onFiltersChange, hasChipFilters } = useListGridFilters({
    query,
    onQueryChange,
  });

  return (
    <Filters
      className="w-full min-w-0"
      filters={filters}
      fields={fields}
      onChange={onFiltersChange}
      i18n={FILTERS_I18N}
      allowMultiple
      trigger={
        <Button type="button" variant="outline" size="icon" aria-label="Filtros">
          <ListFilterIcon className="size-4" aria-hidden />
        </Button>
      }
      actions={
        hasChipFilters ? (
          <Button
            type="button"
            variant="outline"
            className="w-auto shrink-0"
            onClick={() => onFiltersChange([])}
          >
            <FunnelXIcon className="size-4" aria-hidden />
            Limpiar
          </Button>
        ) : null
      }
    />
  );
}
