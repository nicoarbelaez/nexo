import { cn } from '@/lib/utils';
import type { Advance, CollectionItem } from '@/modules/pdf/types/collection';
import { formatMoney } from '@/shared/money/format-money';
import { BreakdownCard } from '@/modules/pdf/components/blocks/breakdown-card';
import { taxConfig } from '@/modules/pdf/config/tax';

type Props = { items: CollectionItem[]; advances?: Advance[] };

type Summary = {
  projectTotal: number;
  advancesPaid: Advance[];
  vatAmount: number;
  pendingAdvance: number;
  balance: number;
  isPositive: boolean;
};

function resolveVal(item: CollectionItem): number {
  if (item.subItems?.length) {
    return item.subItems.reduce((acc, s) => acc + (s.val ?? 0), 0);
  }
  return item.val ?? 0;
}

function resolvePayment(item: CollectionItem): number {
  if (item.subItems?.length) {
    return item.subItems.reduce((acc, s) => acc + (s.payment ?? 0), 0);
  }
  return item.payment ?? 0;
}

function computeFinancialSummary(
  items: CollectionItem[],
  advances: Advance[] = [],
): Summary {
  const projectTotal = items.reduce((acc, item) => acc + resolveVal(item), 0);
  const advancesTotal = advances.reduce((acc, a) => acc + a.value, 0);
  const subtotal = projectTotal - advancesTotal;
  const vatAmount = taxConfig.applies
    ? Math.round(subtotal * taxConfig.rate)
    : 0;
  const pendingAdvance = items.reduce(
    (acc, item) => acc + resolvePayment(item),
    0,
  );
  const balance = projectTotal - advancesTotal - pendingAdvance;

  return {
    projectTotal,
    advancesPaid: advances,
    vatAmount,
    pendingAdvance,
    balance,
    isPositive: balance > 0,
  };
}

export function FinancialSummary({ items, advances }: Props) {
  const summary = computeFinancialSummary(items, advances);
  const vatLabel = `IVA ${Math.round(taxConfig.rate * 100)}%`;

  return (
    <BreakdownCard className="p-4 shadow-sm">
      <BreakdownCard.Header className="mb-2 border-slate-200">
        Resumen de pagos
      </BreakdownCard.Header>
      <BreakdownCard.Content>
        <BreakdownCard.Items className="text-slate-500">
          <div className="flex justify-between">
            <span>Valor total del proyecto:</span>
            <span>{formatMoney(summary.projectTotal)}</span>
          </div>
          {summary.advancesPaid.map((adv, i) => (
            <div key={i} className="flex justify-between">
              <span>{adv.label}:</span>
              <span>− {formatMoney(adv.value)}</span>
            </div>
          ))}
          <div className="flex justify-between">
            <span>{vatLabel}</span>
            <span>{formatMoney(summary.vatAmount)}</span>
          </div>
        </BreakdownCard.Items>

        <BreakdownCard.Totals>
          <div className="flex items-baseline justify-between text-xl font-bold text-slate-900">
            <span>Pago primer pago:</span>
            <span className="text-brand-600">
              {formatMoney(summary.pendingAdvance)}
            </span>
          </div>
        </BreakdownCard.Totals>

        <BreakdownCard.Footer>
          <div className="text-2xs space-y-1 text-slate-500">
            <div
              className={cn('flex justify-between font-bold text-slate-700')}
            >
              <span>{summary.isPositive ? 'Saldo' : 'Saldo a favor'}</span>
              <span>{formatMoney(Math.abs(summary.balance))}</span>
            </div>
          </div>
        </BreakdownCard.Footer>
      </BreakdownCard.Content>
    </BreakdownCard>
  );
}
