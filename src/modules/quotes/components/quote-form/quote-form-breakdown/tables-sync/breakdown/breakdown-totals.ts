import {
  computeLineTotal,
  type LineTotalResult,
} from '@/modules/documents/lib/totals/compute/compute-line-total';
import type {
  BreakdownLeafForm,
  BreakdownParentForm,
  BreakdownTableForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';

function leafLineTotalResult(leaf: BreakdownLeafForm): LineTotalResult {
  return computeLineTotal({
    quantity: Number(leaf.quantity) || 0,
    unitPrice: Number(leaf.unitPrice) || 0,
    taxRate: Number(leaf.taxRate) || 0,
    discountRate:
      leaf.discountRate == null ? null : Number(leaf.discountRate),
  });
}

function leafLineTotal(leaf: BreakdownLeafForm): number {
  return leafLineTotalResult(leaf).lineTotal;
}

/** Parent total: sum of children when nested; else own line total. */
export function parentRowTotal(row: BreakdownParentForm): number {
  if (row.children.length > 0) {
    return row.children.reduce((sum, child) => sum + leafLineTotal(child), 0);
  }
  return leafLineTotal(row);
}

export function tableTotal(rows: BreakdownParentForm[]): number {
  return rows.reduce((sum, row) => sum + parentRowTotal(row), 0);
}

function rowLineTotals(row: BreakdownParentForm): LineTotalResult[] {
  return row.children.length > 0
    ? row.children.map(leafLineTotalResult)
    : [leafLineTotalResult(row)];
}

/**
 * Every breakdown row across every table as a flat `LineTotalResult[]` —
 * live UI values, independent of the name-required persistence filter in
 * `tablesToItems`. Feed straight into `computeDocumentTotals` for a
 * reference total (see `useQuoteBreakdownStore`).
 */
export function breakdownTablesLines(
  tables: BreakdownTableForm[],
): LineTotalResult[] {
  return tables.flatMap((table) => table.rows.flatMap(rowLineTotals));
}
