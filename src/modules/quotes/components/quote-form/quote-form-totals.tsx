'use client';

import { computeDocumentTotals } from '@/modules/documents/lib/totals/compute/compute-document-totals';
import { formatMoney } from '@/shared/money/format-money';
import { useQuoteBreakdownStore } from '@/shared/stores/quote-breakdown-store';

export function QuoteFormTotals() {
  const breakdownLines = useQuoteBreakdownStore((state) => state.lines);
  const totals = computeDocumentTotals({ lines: breakdownLines });

  return (
    <div className="rounded-xl border border-border bg-muted/30 p-4">
      <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="font-mono tabular-nums">
            {formatMoney(totals.subtotal)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">IVA</dt>
          <dd className="font-mono tabular-nums">
            {formatMoney(totals.taxTotal)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Descuento</dt>
          <dd className="font-mono tabular-nums">
            {formatMoney(totals.discountTotal)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Total</dt>
          <dd className="font-mono text-base font-semibold tabular-nums">
            {formatMoney(totals.total)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
