'use client';

import { CalendarIcon, HashIcon, PhoneIcon, SearchIcon, CircleDotIcon } from 'lucide-react';

import type { FilterFieldConfig, FilterOperator } from '@/components/reui/filters';
import { ListDateRangeField } from '@/shared/table/entity-data-grid/list-date-range/list-date-range-field';

/**
 * Only the operators actually implemented end to end (see filter-operator.ts)
 * may be exposed in the UI dropdown. Do not add more entries here until the
 * corresponding backend where-builder implements that semantics AND has a
 * test asserting it.
 */
const TEXT_FILTER_OPERATOR_OPTIONS: FilterOperator[] = [
  { value: 'contains', label: 'contiene' },
  { value: 'notContains', label: 'no contiene' },
];

const SELECT_FILTER_OPERATOR_OPTIONS: FilterOperator[] = [
  { value: 'is', label: 'es' },
  { value: 'isNot', label: 'no es' },
];

export function formatFilterOptionLabel(label: string, count?: number): string {
  if (count == null) return label;
  return `${label} (${count})`;
}

export function createListFilterFields(input: {
  searchPlaceholder: string;
  statusOptions: { value: string; label: string }[];
}): FilterFieldConfig[] {
  return [
    {
      key: 'search',
      label: 'Búsqueda',
      icon: <SearchIcon className="size-3.5" aria-hidden />,
      type: 'text',
      placeholder: input.searchPlaceholder,
      defaultOperator: 'contains',
      operators: TEXT_FILTER_OPERATOR_OPTIONS,
      className: 'min-w-0 w-full sm:w-52',
    },
    {
      key: 'phone',
      label: 'Teléfono',
      icon: <PhoneIcon className="size-3.5" aria-hidden />,
      type: 'text',
      placeholder: '300 1234567',
      defaultOperator: 'contains',
      operators: TEXT_FILTER_OPERATOR_OPTIONS,
      className: 'min-w-0 w-full sm:w-40',
    },
    {
      key: 'taxId',
      label: 'NIT',
      icon: <HashIcon className="size-3.5" aria-hidden />,
      type: 'text',
      placeholder: '900123456',
      defaultOperator: 'contains',
      operators: TEXT_FILTER_OPERATOR_OPTIONS,
      className: 'min-w-0 w-full sm:w-40',
    },
    {
      key: 'status',
      label: 'Estado',
      icon: <CircleDotIcon className="size-3.5" aria-hidden />,
      type: 'select',
      defaultOperator: 'is',
      operators: SELECT_FILTER_OPERATOR_OPTIONS,
      className: 'min-w-0 w-full sm:w-[180px]',
      options: input.statusOptions,
    },
    {
      key: 'createdAt',
      label: 'Creado',
      icon: <CalendarIcon className="size-3.5" aria-hidden />,
      type: 'custom',
      defaultOperator: 'between',
      operators: [{ value: 'between', label: 'entre' }],
      customRenderer: ({ values, onChange }) => (
        <ListDateRangeField values={values} onChange={onChange} />
      ),
    },
  ];
}
