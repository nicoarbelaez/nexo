'use client';

import type { ReactNode } from 'react';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type {
  PaymentPlanBasis,
  PaymentPlanCellForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import { shouldShowPaymentPlanCellHint } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-row-remaining';
import { formatMoney } from '@/shared/money/format-money';

function remainingHintLabel(
  basis: PaymentPlanBasis,
  remaining: number,
): string {
  if (basis === 'percent') {
    if (remaining > 0) {
      return `Faltan ${remaining}% para completar el 100% de la fila`;
    }
    return `Sobran ${Math.abs(remaining)}% del total de la fila`;
  }
  if (remaining > 0) {
    return `Faltan ${formatMoney(remaining)} para completar la fila`;
  }
  return `Sobran ${formatMoney(Math.abs(remaining))} del total de la fila`;
}

type PaymentPlanCellHintProps = {
  basis: PaymentPlanBasis;
  cell: PaymentPlanCellForm;
  remaining: number;
  children: ReactNode;
};

/**
 * The trigger tree (`Tooltip` > `TooltipTrigger` > `children`) always
 * mounts, even when there's no hint to show. `shouldShowPaymentPlanCellHint`
 * flips on every keystroke (empty cell vs. filled cell) — conditionally
 * mounting a differently-shaped tree around `children` would remount the
 * input on that flip and drop focus mid-typing. Only `TooltipContent`
 * (portal-rendered, not an ancestor of `children`) is conditional.
 */
export function PaymentPlanCellHint({
  basis,
  cell,
  remaining,
  children,
}: PaymentPlanCellHintProps) {
  const showHint = shouldShowPaymentPlanCellHint(cell, basis, remaining);

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className={cn(
              'block w-full min-w-0 outline-none',
              showHint && 'cursor-help',
            )}
          />
        }
      >
        {children}
      </TooltipTrigger>
      {showHint ? (
        <TooltipContent side="top">
          {remainingHintLabel(basis, remaining)}
        </TooltipContent>
      ) : null}
    </Tooltip>
  );
}
