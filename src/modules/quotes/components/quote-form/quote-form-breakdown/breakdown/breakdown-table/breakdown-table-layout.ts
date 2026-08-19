import { isCurrencyAmountAllowed, MAX_CURRENCY_MAJOR_AMOUNT } from '@/shared/money/format-money';

export const BREAKDOWN_MAX_QUANTITY = 999;
export const BREAKDOWN_MAX_UNIT_PRICE = MAX_CURRENCY_MAJOR_AMOUNT;
export const BREAKDOWN_MAX_TAX_RATE = 100;
export const BREAKDOWN_MAX_DISCOUNT_RATE = 100;

export const breakdownColClassName = {
  /**
   * Share of `table-fixed` width so Concepto stays readable on a full card
   * without raising the table `min-w` (that forced native overflow).
   */
  name: 'min-w-0 w-[32%]',
  quantity: 'w-20',
  unitPrice: 'w-40',
  taxRate: 'w-20',
  discountRate: 'w-20',
  actions: 'w-16',
} as const;

export function breakdownColWidthClass(columnId: string): string | undefined {
  if (columnId === 'name') return breakdownColClassName.name;
  if (columnId === 'quantity') return breakdownColClassName.quantity;
  if (columnId === 'unitPrice') return breakdownColClassName.unitPrice;
  if (columnId === 'taxRate') return breakdownColClassName.taxRate;
  if (columnId === 'discountRate') return breakdownColClassName.discountRate;
  if (columnId === 'actions') return breakdownColClassName.actions;
  return undefined;
}

export const isBreakdownUnitPriceAllowed = isCurrencyAmountAllowed;
