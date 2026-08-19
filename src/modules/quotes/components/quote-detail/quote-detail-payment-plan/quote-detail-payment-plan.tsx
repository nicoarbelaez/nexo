'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import {
  toPaymentPlanColumnForms,
  toPaymentPlanRowForms,
} from '@/modules/quotes/components/quote-detail/quote-detail-payment-plan/quote-detail-payment-plan-adapter';
import {
  paymentPlanColumnSum,
  paymentPlanHitoColumnsGrandTotal,
  paymentPlanRowsTotalSum,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-sums';
import { PaymentPlanReferenceDelta } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-reference-delta';
import { formatMoney } from '@/shared/money/format-money';
import { moneyFromWire } from '@/shared/money/money-serialization';

type QuoteDetailPaymentPlanProps = {
  paymentPlan: DocumentDto['paymentPlan'];
  /** "Desglose de la cotización" total (subtotal + IVA, pre-descuento) — same reference the live form compares against. */
  breakdownReferenceTotal: number;
};

/** Read-only render of the concept-rows x hito-columns matrix. */
export function QuoteDetailPaymentPlan({
  paymentPlan,
  breakdownReferenceTotal,
}: QuoteDetailPaymentPlanProps) {
  if (paymentPlan.rows.length === 0) return null;

  const columns = toPaymentPlanColumnForms(paymentPlan.columns);
  const rows = toPaymentPlanRowForms(paymentPlan.rows);
  const rowsTotalSum = paymentPlanRowsTotalSum(rows);
  const hitoColumnsGrandTotal = paymentPlanHitoColumnsGrandTotal(rows, columns);

  return (
    <section className="space-y-3">
      <h2 className="font-sans text-lg font-semibold tracking-tight">
        Plan de pagos
      </h2>
      <div className="overflow-x-auto rounded-lg border border-border">
        <Table className="min-w-160">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="text-muted-foreground">Concepto</TableHead>
              {paymentPlan.columns.map((column) => (
                <TableHead
                  key={column.id}
                  className="text-right text-muted-foreground"
                >
                  {column.header}
                </TableHead>
              ))}
              <TableHead className="text-right text-muted-foreground">
                Total
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paymentPlan.rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-medium">{row.concept}</TableCell>
                {paymentPlan.columns.map((column) => {
                  const cell = row.cells.find(
                    (c) => c.columnKey === column.key,
                  );
                  return (
                    <TableCell
                      key={column.id}
                      className="text-right font-mono tabular-nums text-muted-foreground"
                    >
                      {column.basis === 'percent'
                        ? `${cell?.percent ?? 0}%`
                        : formatMoney(
                            cell ? moneyFromWire(cell.amount).toNumber() : 0,
                          )}
                    </TableCell>
                  );
                })}
                <TableCell className="text-right font-mono tabular-nums">
                  {formatMoney(moneyFromWire(row.total).toNumber())}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow className="bg-muted/20 hover:bg-muted/20">
              <TableCell className="text-xs font-medium text-muted-foreground">
                Sumas
              </TableCell>
              {columns.map((column) => {
                const columnSum = paymentPlanColumnSum(rows, column);
                return (
                  <TableCell key={column.key} className="align-top text-right">
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {formatMoney(columnSum)}
                      </span>
                      <PaymentPlanReferenceDelta
                        referenceTotal={breakdownReferenceTotal}
                        amount={hitoColumnsGrandTotal}
                      />
                    </div>
                  </TableCell>
                );
              })}
              <TableCell className="align-top text-right">
                <div className="flex flex-col items-end gap-0.5">
                  <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                    {formatMoney(rowsTotalSum)}
                  </span>
                  <PaymentPlanReferenceDelta
                    referenceTotal={breakdownReferenceTotal}
                    amount={rowsTotalSum}
                  />
                </div>
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </section>
  );
}
