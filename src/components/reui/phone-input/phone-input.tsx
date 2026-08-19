'use client';

import { useEffect, useRef, useState } from 'react';
import * as BasePhoneInput from 'react-phone-number-input';
import es from 'react-phone-number-input/locale/es.json';

import {
  PhoneInputContext,
  type PhoneInputSize,
} from '@/components/reui/phone-input/phone-input-context';
import { PhoneInputCountrySelect } from '@/components/reui/phone-input/phone-input-country-select';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  applyPhoneCountrySelect,
  countryFromE164,
  controlledPhoneValue,
  DEFAULT_PHONE_COUNTRY,
  type PhoneCountryUiState,
} from '@/shared/forms/e164-phone';

type PhoneInputProps = Omit<
  React.ComponentProps<'input'>,
  'onChange' | 'value' | 'ref'
> &
  Omit<
    BasePhoneInput.Props<typeof Input>,
    'onChange' | 'variant' | 'popupClassName'
  > & {
    onChange?: (value: BasePhoneInput.Value) => void;
    variant?: PhoneInputSize;
    popupClassName?: string;
  };

/**
 * Country pick: remount + pendingClear until the form value is empty.
 * Do not blank E.164 just because parsed region ≠ flag (NANP +1).
 */
function PhoneInput({
  className,
  variant = 'default',
  popupClassName,
  onChange,
  value,
  defaultCountry = DEFAULT_PHONE_COUNTRY,
  ...props
}: PhoneInputProps) {
  const [country, setCountry] = useState<BasePhoneInput.Country>(
    () => countryFromE164(value ? String(value) : undefined) ?? defaultCountry,
  );
  const [instanceKey, setInstanceKey] = useState(0);
  const [pendingClear, setPendingClear] = useState(false);
  const staleE164 = useRef<string | null>(null);

  useEffect(() => {
    const current = value ? String(value) : '';
    if (!pendingClear) return;
    if (!current || current !== staleE164.current) {
      setPendingClear(false);
      staleE164.current = null;
    }
  }, [value, pendingClear]);

  return (
    <PhoneInputContext.Provider
      value={{
        variant,
        popupClassName,
        onCountrySelect: (picked) => {
          const selected = (country ??
            defaultCountry) as PhoneCountryUiState['country'];
          const next = applyPhoneCountrySelect(
            {
              phone: value ? String(value) : '',
              country: selected,
              instanceKey,
            },
            picked as PhoneCountryUiState['country'],
          );
          staleE164.current = value ? String(value) : '';
          setPendingClear(true);
          setCountry(next.country);
          setInstanceKey(next.instanceKey);
          onChange?.('' as BasePhoneInput.Value);
        },
      }}
    >
      <BasePhoneInput.default
        key={instanceKey}
        className={cn(
          'relative z-0 flex w-full min-w-0 isolate',
          props['aria-invalid'] &&
            '[&_*[data-slot=combobox-trigger]]:border-destructive [&_*[data-slot=combobox-trigger]]:ring-destructive/50',
          className,
        )}
        flagComponent={PhoneInputCountrySelect.Flag}
        countrySelectComponent={PhoneInputCountrySelect}
        inputComponent={InputComponent}
        labels={es}
        defaultCountry={country}
        onCountryChange={(next) => {
          if (next) setCountry(next);
        }}
        initialValueFormat="national"
        countryCallingCodeEditable
        limitMaxLength
        autoComplete="tel"
        {...props}
        value={controlledPhoneValue(
          value ? String(value) : undefined,
          pendingClear,
        )}
        onChange={(next) => {
          onChange?.(next || ('' as BasePhoneInput.Value));
        }}
      />
    </PhoneInputContext.Provider>
  );
}

function InputComponent({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      leadingIcon={false}
      className={cn('rounded-s-none', className)}
      {...props}
    />
  );
}

export { PhoneInput };
