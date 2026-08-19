import { formatMoney } from '@/shared/money/format-money';
import { taxConfig } from '@/modules/pdf/config/tax';
import type { RecurringItem } from '@/modules/pdf/types/quote';
import { BreakdownCard } from '@/modules/pdf/components/blocks/breakdown-card';

type Props = {
  grossTotal: number;
  discount?: number;
  recurringCosts?: RecurringItem[];
  showRecurringTotal?: boolean;
};

export function ProposalSummary({
  grossTotal,
  discount = 0,
  recurringCosts,
  showRecurringTotal = true,
}: Props) {
  const subtotal = grossTotal - discount;
  const vatAmount = taxConfig.applies
    ? Math.round(subtotal * taxConfig.rate)
    : 0;
  const vatLabel = `IVA ${Math.round(taxConfig.rate * 100)}%`;
  const total = subtotal + vatAmount;
  const recurringTotal =
    recurringCosts?.reduce((acc, r) => acc + r.value, 0) ?? 0;

  return (
    <BreakdownCard>
      <BreakdownCard.Header>Total de la propuesta</BreakdownCard.Header>
      <BreakdownCard.Content>
        <BreakdownCard.Items className="text-slate-600">
          <div className="flex justify-between">
            <span>Total bruto</span>
            <span>{formatMoney(grossTotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Descuentos</span>
            <span>
              {discount > 0 ? `-${formatMoney(discount)}` : formatMoney(0)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatMoney(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>{vatLabel}</span>
            <span>{formatMoney(vatAmount)}</span>
          </div>
        </BreakdownCard.Items>

        <BreakdownCard.Totals>
          <div className="flex items-baseline justify-between text-xl font-bold text-slate-900">
            <span>Total:</span>
            <span className="text-brand-600">{formatMoney(total)}</span>
          </div>
        </BreakdownCard.Totals>

        {recurringCosts && recurringCosts.length > 0 && (
          <BreakdownCard.Footer>
            <div className="text-2xs space-y-1 text-slate-500">
              {recurringCosts.map((r, i) => (
                <div key={i} className="flex justify-between">
                  <span>{r.concept}</span>
                  <span>{formatMoney(r.value)}</span>
                </div>
              ))}
              {showRecurringTotal && (
                <div className="flex justify-between pt-1 font-bold text-slate-700">
                  <span>Total recurrente estimado</span>
                  <span>{formatMoney(recurringTotal)}</span>
                </div>
              )}
            </div>
          </BreakdownCard.Footer>
        )}
      </BreakdownCard.Content>
    </BreakdownCard>
  );
}
