'use client';

import {
  NumericFormat,
  type NumberFormatValues,
  type NumericFormatProps,
  type OnValueChange,
} from 'react-number-format';

import { Input, type InputProps } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  getCurrencyPolicy,
  toMajorUnits,
  toMinorUnits,
  type CurrencyCode,
} from '@/shared/money/format-money';

type CurrencyNumericProps = Pick<
  NumericFormatProps,
  'isAllowed' | 'allowLeadingZeros' | 'placeholder'
>;

export type CurrencyInputProps = Omit<
  InputProps,
  'value' | 'defaultValue' | 'type' | 'onChange' | 'leadingIcon'
> &
  CurrencyNumericProps & {
    /** Integer minor units for `currency` (COP pesos / USD cents). */
    value: number;
    currency?: CurrencyCode;
    /**
     * Emits integer minor units after each edit.
     * Empty / invalid input emits `0`.
     */
    onValueChange: (amountMinor: number) => void;
    allowNegative?: boolean;
  };

/**
 * Live currency field: Input chrome + NumericFormat mask (`prefix` from policy).
 * Store minor units; display major units with locale separators.
 */
export function CurrencyInput({
  value,
  currency = 'COP',
  onValueChange,
  allowNegative = false,
  className,
  variant = 'default',
  underline = false,
  isAllowed,
  allowLeadingZeros,
  placeholder,
  ...inputProps
}: CurrencyInputProps) {
  const policy = getCurrencyPolicy(currency);
  const safeMinor = Number.isFinite(value) ? value : 0;
  const majorValue = toMajorUnits(safeMinor, currency);

  const handleValueChange: OnValueChange = (values: NumberFormatValues) => {
    const major = values.floatValue;
    if (major == null || !Number.isFinite(major)) {
      onValueChange(0);
      return;
    }
    onValueChange(toMinorUnits(major, currency));
  };

  return (
    <NumericFormat
      {...inputProps}
      customInput={Input}
      leadingIcon={false}
      variant={variant}
      underline={underline}
      type="text"
      inputMode="decimal"
      value={majorValue}
      thousandSeparator={policy.thousandSeparator}
      decimalSeparator={policy.decimalSeparator}
      decimalScale={policy.fractionDigits}
      fixedDecimalScale={policy.fractionDigits > 0}
      allowNegative={allowNegative}
      allowLeadingZeros={allowLeadingZeros}
      isAllowed={isAllowed}
      placeholder={placeholder}
      prefix={policy.prefix}
      onValueChange={handleValueChange}
      className={cn('text-right', className)}
    />
  );
}
