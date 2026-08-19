import { describe, expect, it } from 'vitest';

import {
  buildNestedDocumentData,
  flattenItemTree,
} from '@/modules/documents/lib/build-nested-document-data';

describe('buildNestedDocumentData nested items', () => {
  it('totals only leaf lines (ignores group/parent aggregators)', () => {
    const result = buildNestedDocumentData({
      items: [
        {
          name: 'Inversión inicial',
          quantity: 1,
          unitPrice: 0,
          taxRate: 0,
          icon: 'wallet',
          children: [
            {
              name: 'Costos',
              quantity: 1,
              unitPrice: 0,
              taxRate: 0,
              children: [
                {
                  name: 'Tokens',
                  quantity: 1,
                  unitPrice: 1_000_000,
                  taxRate: 0,
                },
                {
                  name: 'Setup',
                  quantity: 1,
                  unitPrice: 500_000,
                  taxRate: 0,
                },
              ],
            },
          ],
        },
      ],
    });

    expect(result.lineTotals).toHaveLength(2);
    expect(result.totals.total).toBe(1_500_000);
    expect(result.children.itemRows).toHaveLength(4);
    expect(result.children.itemRows[0]).toMatchObject({
      name: 'Inversión inicial',
      parentIndex: null,
      icon: 'wallet',
      lineTotal: 0,
    });
    expect(result.children.itemRows[1]).toMatchObject({
      name: 'Costos',
      parentIndex: 0,
    });
    expect(result.children.itemRows[2]).toMatchObject({
      name: 'Tokens',
      parentIndex: 1,
      lineTotal: 1_000_000,
    });
    expect(result.children.itemRows[3]).toMatchObject({
      name: 'Setup',
      parentIndex: 1,
      lineTotal: 500_000,
    });
  });

  it('flattens a simple leaf list with null parents', () => {
    const rows = flattenItemTree([
      {
        name: 'A',
        quantity: 1,
        unitPrice: 100,
        taxRate: 0,
      },
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.parentIndex).toBeNull();
    expect(rows[0]!.lineTotal).toBe(100);
  });
});
