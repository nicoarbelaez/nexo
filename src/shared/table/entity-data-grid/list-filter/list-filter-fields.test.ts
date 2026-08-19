import { describe, expect, it } from 'vitest';

import {
  createListFilterFields,
  formatFilterOptionLabel,
} from '@/shared/table/entity-data-grid/list-filter/list-filter-fields';

describe('formatFilterOptionLabel', () => {
  it('keeps the label when there is no count', () => {
    expect(formatFilterOptionLabel('Activos')).toBe('Activos');
  });

  it('appends the server count', () => {
    expect(formatFilterOptionLabel('Activos', 4)).toBe('Activos (4)');
  });
});

describe('createListFilterFields', () => {
  it('exposes search, phone, NIT, status and created date', () => {
    const fields = createListFilterFields({
      searchPlaceholder: 'Nombre...',
      statusOptions: [{ value: 'active', label: 'Activo' }],
    });

    expect(fields.map((field) => field.key)).toEqual([
      'search',
      'phone',
      'taxId',
      'status',
      'createdAt',
    ]);
    expect(fields[0]?.className).toContain('min-w-0');
    expect(fields[3]?.type).toBe('select');
    expect(fields[4]?.type).toBe('custom');
    expect(fields[4]?.operators?.map((operator) => operator.value)).toEqual(['between']);
  });

  it('restricts text fields (search, phone, taxId) to contains/notContains only', () => {
    const fields = createListFilterFields({
      searchPlaceholder: 'Nombre...',
      statusOptions: [{ value: 'active', label: 'Activo' }],
    });

    for (const key of ['search', 'phone', 'taxId']) {
      const field = fields.find((f) => f.key === key);
      expect(field?.operators?.map((operator) => operator.value)).toEqual([
        'contains',
        'notContains',
      ]);
    }
  });

  it('restricts the status field to is/isNot only (regression: isAnyOf/before/after/empty were exposed but never implemented)', () => {
    const fields = createListFilterFields({
      searchPlaceholder: 'Nombre...',
      statusOptions: [{ value: 'active', label: 'Activo' }],
    });

    const status = fields.find((f) => f.key === 'status');
    expect(status?.operators?.map((operator) => operator.value)).toEqual(['is', 'isNot']);
  });
});
