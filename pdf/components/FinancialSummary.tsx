import { cn } from '@/lib/utils';
import type { Advance, CollectionItem } from '@/pdf/schemas/collection';
import { formatCOP } from '@/pdf/utils/format';
import { BreakdownCard } from '@/pdf/components/shared/BreakdownCard';

type Props = { items: CollectionItem[]; advances?: Advance[] };

type Summary = {
  projectTotal: number;
  advancesPaid: Advance[];
  advancesTotal: number;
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
  const pendingAdvance = items.reduce(
    (acc, item) => acc + resolvePayment(item),
    0,
  );
  const balance = projectTotal - advancesTotal - pendingAdvance;

  return {
    projectTotal,
    advancesPaid: advances,
    advancesTotal,
    pendingAdvance,
    balance,
    isPositive: balance > 0,
  };
}

export function FinancialSummary({ items, advances }: Props) {
  const summary = computeFinancialSummary(items, advances);

  return (
    <BreakdownCard className="p-4 shadow-sm">
      <BreakdownCard.Header className="mb-2 border-slate-200">
        Resumen de pagos
      </BreakdownCard.Header>
      <BreakdownCard.Content>
        <BreakdownCard.Items className="text-slate-500">
          <div className="flex justify-between">
            <span>Valor total del proyecto:</span>
            <span>{formatCOP(summary.projectTotal)}</span>
          </div>
          {summary.advancesPaid.map((adv, i) => (
            <div key={i} className="flex justify-between">
              <span>{adv.label}:</span>
              <span>− {formatCOP(adv.value)}</span>
            </div>
          ))}
        </BreakdownCard.Items>

        {summary.pendingAdvance > 0 && (
          <BreakdownCard.Totals>
            <div className="flex justify-between text-lg font-semibold text-slate-900">
              <span>Anticipo pendiente:</span>
              <span className="text-brand-600">
                {formatCOP(summary.pendingAdvance)}
              </span>
            </div>
          </BreakdownCard.Totals>
        )}

        <BreakdownCard.Footer>
          <div className="flex items-end gap-2">
            <span
              className={cn(
                'text-sm font-semibold tracking-tight text-slate-400',
                summary.isPositive && 'text-brand-600',
              )}
            >
              {formatCOP(Math.abs(summary.balance))}
            </span>
            <span className="mb-1 text-[9px] font-semibold tracking-widest text-slate-400 uppercase">
              {summary.isPositive ? 'Por pagar' : 'Saldo a favor'}
            </span>
          </div>
        </BreakdownCard.Footer>
      </BreakdownCard.Content>
    </BreakdownCard>
  );
}
