import { describe, expect, it } from 'vitest';

import {
  emptyBreakdownParent,
  emptyBreakdownTable,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';
import {
  breakdownTablesLines,
  parentRowTotal,
  tableTotal,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-totals';

describe('breakdown-totals', () => {
  it('sums parent from children and table from parents', () => {
    const parent = emptyBreakdownParent({
      name: 'Grupo',
      children: [
        {
          key: 'a',
          name: 'A',
          quantity: 1,
          unitPrice: 100_000,
          taxRate: 0,
          discountRate: null,
        },
        {
          key: 'b',
          name: 'B',
          quantity: 2,
          unitPrice: 50_000,
          taxRate: 0,
          discountRate: null,
        },
      ],
    });
    expect(parentRowTotal(parent)).toBe(200_000);

    const rows = [
      parent,
      emptyBreakdownParent({
        name: 'Solo',
        quantity: 1,
        unitPrice: 10_000,
        taxRate: 0,
      }),
    ];
    expect(tableTotal(rows)).toBe(210_000);
  });

  it('falls back to the parent row itself when it has no children', () => {
    const solo = emptyBreakdownParent({
      name: 'Solo',
      quantity: 3,
      unitPrice: 1_000,
      taxRate: 0,
    });
    expect(parentRowTotal(solo)).toBe(3_000);
  });
});

describe('breakdownTablesLines', () => {
  it('flattens every row across every table into LineTotalResult[]', () => {
    const tables = [
      emptyBreakdownTable({
        rows: [
          emptyBreakdownParent({
            name: '',
            quantity: 1,
            unitPrice: 1_000_000,
            taxRate: 19,
          }),
        ],
      }),
    ];
    const lines = breakdownTablesLines(tables);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toEqual({
      gross: 1_000_000,
      lineSubtotal: 1_000_000,
      taxAmount: 190_000,
      withholdingAmount: 0,
      lineTotal: 1_190_000,
    });
  });

  it('counts a row even when its Concepto (name) is blank', () => {
    const tables = [
      emptyBreakdownTable({
        rows: [emptyBreakdownParent({ name: '', quantity: 2, unitPrice: 500 })],
      }),
    ];
    expect(breakdownTablesLines(tables)).toHaveLength(1);
  });

  it('expands a parent with children into one line per child', () => {
    const tables = [
      emptyBreakdownTable({
        rows: [
          emptyBreakdownParent({
            name: 'Grupo',
            children: [
              { key: 'a', name: 'A', quantity: 1, unitPrice: 100, taxRate: 0, discountRate: null },
              { key: 'b', name: 'B', quantity: 1, unitPrice: 200, taxRate: 0, discountRate: null },
            ],
          }),
        ],
      }),
    ];
    expect(breakdownTablesLines(tables)).toHaveLength(2);
  });

  it('returns an empty array for no tables', () => {
    expect(breakdownTablesLines([])).toEqual([]);
  });
});
