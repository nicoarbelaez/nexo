import {
  formatTaxIdDisplay,
} from '@/modules/clients/lib/tax-id/normalize-tax-id';
import type { TextInputFormatter } from '@/shared/forms/formatted-input/formatted-input';

export const TAX_ID_MAX_DIGITS = 15;

export type ColombianTaxIdFormatterOptions = {
  /**
   * NIT: last digit is DV → `900.123.456-8`.
   * CC/CE/other: only thousands grouping → `900.123.456`.
   */
  withCheckDigit?: boolean;
  /** Cap typed digits (default 15). */
  maxDigits?: number;
};

/**
 * Digits-only input formatter for Colombian tax IDs (NIT / CC / CE).
 * Plug into `FormattedInput` via `formatter={createColombianTaxIdFormatter(...)}`.
 */
export function createColombianTaxIdFormatter(
  options: ColombianTaxIdFormatterOptions = {},
): TextInputFormatter {
  const withCheckDigit = options.withCheckDigit ?? false;
  const maxDigits = options.maxDigits ?? TAX_ID_MAX_DIGITS;

  return {
    format(numericValue) {
      const digits = numericValue.replace(/\D/g, '').slice(0, maxDigits);
      if (!digits) return '';
      if (withCheckDigit && digits.length >= 2) {
        return formatTaxIdDisplay(digits.slice(0, -1), digits.slice(-1));
      }
      return formatTaxIdDisplay(digits);
    },
    removeFormatting(formattedValue) {
      return formattedValue.replace(/\D/g, '').slice(0, maxDigits);
    },
  };
}
