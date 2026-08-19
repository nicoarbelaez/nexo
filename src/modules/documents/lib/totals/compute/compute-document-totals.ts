import { addMoney, toMoney } from '@/shared/money/money-decimal';

export type LineTotals = {
  /** qty * unitPrice, before the item's own discount. */
  gross: number;
  lineSubtotal: number;
  taxAmount: number;
  withholdingAmount: number;
  lineTotal: number;
};

export type DocumentTotalsInput = {
  lines: LineTotals[];
};

export type DocumentTotals = {
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  withholdingTotal: number;
  total: number;
};

function sumBy(lines: LineTotals[], pick: (line: LineTotals) => number): number {
  return addMoney(...lines.map((line) => toMoney(pick(line)))).toNumber();
}

/**
 * Document total = sum(lineTotal) − withholdingTotal. There is no
 * document-level discount anymore — every discount lives on the item
 * (`discountRate`) and is already baked into `lineSubtotal`/`lineTotal`.
 * `discountTotal` is derived for display: sum(gross) − sum(lineSubtotal),
 * i.e. the actual pesos shaved off by the per-item discounts.
 *
 * Sums already-rounded, stored line values via `Decimal` (task 6.5) — never
 * recomputes or re-rounds from raw quantities (design §9.2, rule 5).
 */
export function computeDocumentTotals(
  input: DocumentTotalsInput,
): DocumentTotals {
  const subtotal = sumBy(input.lines, (line) => line.lineSubtotal);
  const taxTotal = sumBy(input.lines, (line) => line.taxAmount);
  const withholdingTotal = sumBy(input.lines, (line) => line.withholdingAmount);
  const linesGross = sumBy(input.lines, (line) => line.lineTotal);
  const grossTotal = sumBy(input.lines, (line) => line.gross);

  const discountTotal = Math.max(
    0,
    toMoney(grossTotal).minus(toMoney(subtotal)).toNumber(),
  );
  const total = Math.max(
    0,
    toMoney(linesGross).minus(toMoney(withholdingTotal)).toNumber(),
  );

  return {
    subtotal,
    discountTotal,
    taxTotal,
    withholdingTotal,
    total,
  };
}
