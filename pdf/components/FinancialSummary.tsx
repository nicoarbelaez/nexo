import type { CollectionItem } from '@/pdf/schemas/collection';
import { formatCOP, computeTotals } from '@/pdf/utils/format';

type Props = { items: CollectionItem[] };

export function FinancialSummary({ items }: Props) {
  const { projectTotal, subtotal, outstandingBalance } = computeTotals(items);

  return (
    <div className="border-t-brand-600 rounded-xl border border-t-4 border-slate-200 bg-white p-4 shadow-sm">
      <h4 className="mb-2 border-b border-slate-200 pb-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
        Saldo Pendiente
      </h4>
      <div className="space-y-1">
        <div className="flex justify-between py-0.5 text-xs text-slate-500">
          <span>Valor Total Proyecto:</span>
          <span>{formatCOP(projectTotal)}</span>
        </div>
        <div className="text-brand-600 flex justify-between py-0.5 text-xs">
          <span>Anticipo a Cancelar:</span>
          <span>− {formatCOP(subtotal)}</span>
        </div>
        <div className="mt-1 flex items-end gap-2 border-t border-slate-200 pt-2">
          <span className="text-3xl font-bold tracking-tighter text-slate-900">
            {formatCOP(outstandingBalance)}
          </span>
          <span className="mb-1 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
            COP
          </span>
        </div>
      </div>
    </div>
  );
}
