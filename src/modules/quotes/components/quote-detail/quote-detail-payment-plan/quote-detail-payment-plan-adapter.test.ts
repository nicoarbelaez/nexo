import { describe, expect, it } from 'vitest';

import {
  toPaymentPlanColumnForms,
  toPaymentPlanRowForms,
} from '@/modules/quotes/components/quote-detail/quote-detail-payment-plan/quote-detail-payment-plan-adapter';
import type {
  DocumentPaymentPlanColumnDto,
  DocumentPaymentPlanRowDto,
} from '@/modules/documents/mappers/document-mapper';

describe('toPaymentPlanColumnForms', () => {
  it('maps DTO columns to the UI form shape, key = domain key', () => {
    const columns: DocumentPaymentPlanColumnDto[] = [
      { id: 'db-1', position: 0, key: 'col-a', header: 'Anticipo', basis: 'amount' },
    ];
    expect(toPaymentPlanColumnForms(columns)).toEqual([
      { key: 'col-a', header: 'Anticipo', basis: 'amount' },
    ]);
  });
});

describe('toPaymentPlanRowForms', () => {
  it('maps DTO rows to the UI form shape, key = row id, cells keyed by columnKey', () => {
    const rows: DocumentPaymentPlanRowDto[] = [
      {
        id: 'row-1',
        position: 0,
        concept: 'Diseño',
        total: '1000.0000',
        cells: [
          { id: 'cell-1', columnKey: 'col-a', percent: null, amount: '600.0000' },
        ],
      },
    ];
    expect(toPaymentPlanRowForms(rows)).toEqual([
      {
        key: 'row-1',
        concept: 'Diseño',
        total: 1000,
        cells: { 'col-a': { percent: null, amount: 600 } },
      },
    ]);
  });

  it('handles a row with no cells', () => {
    const rows: DocumentPaymentPlanRowDto[] = [
      { id: 'row-1', position: 0, concept: 'Diseño', total: '0.0000', cells: [] },
    ];
    expect(toPaymentPlanRowForms(rows)[0]?.cells).toEqual({});
  });
});
