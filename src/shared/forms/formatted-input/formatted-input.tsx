'use client';

import { NumberFormatBase, type NumberFormatValues, type OnValueChange } from 'react-number-format';

import { Input, type InputProps } from '@/components/ui/input';

/**
 * Pluggable digit → display strategy for FormattedInput.
 * Add new formatters (phone, currency, …) by implementing this shape.
 */
export type TextInputFormatter = {
  /** Numeric string (digits, maybe decimal) → displayed value. */
  format: (numericValue: string) => string;
  /** Displayed value → numeric string (digits only for tax IDs). */
  removeFormatting: (formattedValue: string) => string;
};

export type FormattedInputProps = Omit<
  InputProps,
  'value' | 'defaultValue' | 'type' | 'onChange'
> & {
  value: string;
  /**
   * When true, `value` is the unformatted numeric string (recommended).
   * Formatted display is derived via `formatter.format`.
   */
  valueIsNumericString?: boolean;
  formatter: TextInputFormatter;
  onValueChange: (values: { formattedValue: string; value: string }) => void;
};

/**
 * Reusable masked/formatted text input on top of `react-number-format`.
 * Compose with FormField; pass domain formatters (e.g. Colombian tax ID).
 */
export function FormattedInput({
  value,
  valueIsNumericString = true,
  formatter,
  onValueChange,
  leadingIcon = false,
  ...inputProps
}: FormattedInputProps) {
  const handleValueChange: OnValueChange = (values: NumberFormatValues) => {
    onValueChange({
      formattedValue: values.formattedValue,
      value: values.value,
    });
  };

  return (
    <NumberFormatBase
      {...inputProps}
      customInput={Input}
      leadingIcon={leadingIcon}
      type="text"
      inputMode="numeric"
      value={value}
      valueIsNumericString={valueIsNumericString}
      format={formatter.format}
      removeFormatting={formatter.removeFormatting}
      onValueChange={handleValueChange}
    />
  );
}
