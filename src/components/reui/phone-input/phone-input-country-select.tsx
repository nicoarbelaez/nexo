'use client';

import { useContext } from 'react';
import * as BasePhoneInput from 'react-phone-number-input';
import flags from 'react-phone-number-input/flags';
import { GlobeIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from '@/components/ui/combobox';
import { PhoneInputContext } from '@/components/reui/phone-input/phone-input-context';
import { cn } from '@/lib/utils';

type CountryEntry = {
  label: string;
  value: BasePhoneInput.Country | undefined;
};

type CountrySelectProps = {
  disabled?: boolean;
  value: BasePhoneInput.Country;
  options: CountryEntry[];
  onChange: (country: BasePhoneInput.Country) => void;
};

function FlagComponent({ country, countryName }: BasePhoneInput.FlagProps) {
  const Flag = flags[country];

  return (
    <span className="flex size-4 overflow-hidden rounded-sm bg-muted [&_svg:not([class*='size-'])]:size-full [&_svg]:size-full">
      {Flag ? (
        <Flag title={countryName} />
      ) : (
        <GlobeIcon className="size-4 opacity-60" aria-hidden />
      )}
    </span>
  );
}

function CountrySelect({
  disabled,
  value: selectedCountry,
  options: countryList,
  onChange,
}: CountrySelectProps) {
  const { variant, popupClassName, onCountrySelect } =
    useContext(PhoneInputContext);
  const items = countryList.filter(
    (item): item is { label: string; value: BasePhoneInput.Country } =>
      Boolean(item.value),
  );
  const selected =
    items.find((item) => item.value === selectedCountry) ?? null;

  return (
    <Combobox
      items={items}
      value={selected}
      onValueChange={(next) => {
        if (!next?.value) return;
        if (onCountrySelect) {
          // Parent remounts + clears; skip library onChange to avoid migrating
          // old national digits into a mangled E.164 on the dying instance.
          onCountrySelect(next.value);
          return;
        }
        onChange(next.value);
      }}
      itemToStringLabel={(item) => item.label}
      isItemEqualToValue={(a, b) => a.value === b.value}
      autoHighlight
      disabled={disabled}
    >
      <ComboboxTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size={variant}
            disabled={disabled}
            className={cn(
              'relative z-0 shrink-0 rounded-e-none border-e-0 px-2.5 hover:bg-transparent data-pressed:bg-transparent',
              disabled && 'opacity-50',
            )}
            aria-label="País"
          />
        }
      >
        <FlagComponent
          country={selectedCountry}
          countryName={selectedCountry}
        />
      </ComboboxTrigger>
      <ComboboxContent
        className={cn('min-w-72 p-0', popupClassName)}
        sideOffset={8}
      >
        <div className="border-b border-border p-2">
          <ComboboxInput
            placeholder="Buscar país o código…"
            showTrigger={false}
            className="border-0 shadow-none"
          />
        </div>
        <ComboboxEmpty>No se encontró el país.</ComboboxEmpty>
        <ComboboxList className="max-h-60 gap-1.5">
          {(item) => (
            <ComboboxItem key={item.value} value={item} className="gap-2.5">
              <FlagComponent country={item.value} countryName={item.label} />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                +{BasePhoneInput.getCountryCallingCode(item.value)}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

const PhoneInputCountrySelect = Object.assign(CountrySelect, {
  Flag: FlagComponent,
});

export { PhoneInputCountrySelect };
