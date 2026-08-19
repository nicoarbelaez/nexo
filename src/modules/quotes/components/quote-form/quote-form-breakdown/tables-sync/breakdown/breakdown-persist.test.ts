import { beforeEach, describe, expect, it } from 'vitest';

import type { QuoteFormItem } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import {
  emptyBreakdownParent,
  emptyBreakdownTable,
  resetBreakdownKeySeqForTests,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';
import {
  itemsToTables,
  tablesToItems,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-persist';

describe('breakdown-persist', () => {
  beforeEach(() => {
    resetBreakdownKeySeqForTests();
  });

  it('maps legacy flat items to one untitled table of parent rows', () => {
    const items: QuoteFormItem[] = [
      {
        name: 'Hosting',
        quantity: 1,
        unitPrice: 100_000,
        taxRate: 19,
        discountRate: null,
      },
      {
        name: 'SSL',
        quantity: 2,
        unitPrice: 50_000,
        taxRate: 19,
        discountRate: null,
      },
    ];

    const tables = itemsToTables(items);
    expect(tables).toHaveLength(1);
    expect(tables[0]!.title).toBe('');
    expect(tables[0]!.icon).toBe('');
    expect(tables[0]!.rows).toHaveLength(2);
    expect(tables[0]!.rows[0]!.name).toBe('Hosting');
    expect(tables[0]!.rows[0]!.children).toEqual([]);
    expect(tables[0]!.rows[1]!.name).toBe('SSL');
  });

  it('round-trips nested groups with parent children', () => {
    const tables = [
      emptyBreakdownTable({
        icon: 'wallet',
        title: 'Inversión inicial',
        rows: [
          {
            ...emptyBreakdownParent({
              name: 'Costos iniciales',
              quantity: 1,
              unitPrice: 0,
              taxRate: 0,
            }),
            children: [
              {
                key: 'c1',
                name: 'Tokens IA',
                quantity: 1,
                unitPrice: 1_000_000,
                taxRate: 0,
                discountRate: null,
              },
              {
                key: 'c2',
                name: 'Setup',
                quantity: 1,
                unitPrice: 500_000,
                taxRate: 0,
                discountRate: null,
              },
            ],
          },
        ],
      }),
    ];

    const items = tablesToItems(tables);
    expect(items).toHaveLength(1);
    expect(items[0]!.name).toBe('Inversión inicial');
    expect(items[0]!.icon).toBe('wallet');
    expect(items[0]!.children).toHaveLength(1);
    expect(items[0]!.children![0]!.name).toBe('Costos iniciales');
    expect(items[0]!.children![0]!.children).toHaveLength(2);

    const back = itemsToTables(items);
    expect(back).toHaveLength(1);
    expect(back[0]!.title).toBe('Inversión inicial');
    expect(back[0]!.icon).toBe('wallet');
    expect(back[0]!.rows[0]!.children).toHaveLength(2);
  });

  it('strips blank composers and empty parent names without children', () => {
    const tables = [
      emptyBreakdownTable({
        title: 'Grupo',
        rows: [
          emptyBreakdownParent({ name: '  ' }),
          emptyBreakdownParent({
            name: 'OK',
            quantity: 1,
            unitPrice: 10_000,
            taxRate: 0,
          }),
        ],
      }),
    ];

    const items = tablesToItems(tables);
    expect(items[0]!.children).toHaveLength(1);
    expect(items[0]!.children![0]!.name).toBe('OK');
  });
});
