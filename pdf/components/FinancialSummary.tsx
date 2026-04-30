import { cn } from '@/lib/utils';
import type { Advance, CollectionItem } from '@/pdf/schemas/collection';
import { formatCOP } from '@/pdf/utils/format';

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
    <div className="border-t-brand-600 rounded-xl border border-t-4 border-slate-200 bg-white p-4 text-slate-500 shadow-sm">
      <h4 className="mb-2 border-b border-slate-200 pb-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
        Resumen de pagos
      </h4>

      <div className="space-y-1 text-xs">
        <div className="flex justify-between text-slate-500">
          <span>Valor total del proyecto:</span>
          <span>{formatCOP(summary.projectTotal)}</span>
        </div>

        {summary.advancesPaid.map((adv, i) => (
          <div key={i} className="flex justify-between">
            <span>{adv.label}:</span>
            <span className="text-brand-600">− {formatCOP(adv.value)}</span>
          </div>
        ))}

        {summary.pendingAdvance > 0 && (
          <div className="mt-2 border-t border-slate-200 pt-2">
            <div className="flex justify-between text-lg font-semibold text-slate-900">
              <span>Anticipo pendiente:</span>
              <span className="text-brand-600">
                {formatCOP(summary.pendingAdvance)}
              </span>
            </div>
          </div>
        )}

        <div className="mt-2 flex items-end gap-2 border-t border-slate-200 pt-2">
          <span
            className={cn(
              'text-sm font-semibold tracking-tight text-slate-400',
              summary.isPositive ?? 'text-brand-600',
            )}
          >
            {formatCOP(Math.abs(summary.balance))}
          </span>

          <span className="mb-1 text-[9px] font-semibold tracking-widest text-slate-400 uppercase">
            {summary.isPositive ? 'Por pagar' : 'Saldo a favor'}
          </span>
        </div>
      </div>
    </div>
  );
}
