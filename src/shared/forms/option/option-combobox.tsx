'use client';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { cn } from '@/lib/utils';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';

export type ComboboxOption = {
  value: string;
  label: string;
};

export type OptionComboboxProps = {
  id?: string;
  label: string;
  required?: boolean;
  options: ReadonlyArray<ComboboxOption>;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  emptyText?: string;
  errors?: unknown[];
  disabled?: boolean;
  className?: string;
  name?: string;
  /**
   * When false, render only the combobox so a parent (FormSectionRow) owns
   * the label and FieldError.
   */
  includeField?: boolean;
};

/**
 * ReUI c-combobox-5 pattern: searchable single-select for `{ value, label }` options.
 */
export function OptionCombobox({
  id,
  label,
  required = false,
  options,
  value,
  onChange,
  onBlur,
  placeholder = 'Seleccionar…',
  emptyText = 'Sin resultados',
  errors,
  disabled,
  className,
  name,
  includeField = true,
}: OptionComboboxProps) {
  const selected = options.find((option) => option.value === value) ?? null;
  const isInvalid = fieldHasError(errors);

  const control = (
    <Combobox
      items={[...options]}
      value={selected}
      onValueChange={(next) => {
        onChange(next?.value ?? '');
      }}
      onOpenChange={(open) => {
        if (!open) onBlur?.();
      }}
      itemToStringLabel={(item) => item.label}
      isItemEqualToValue={(a, b) => a.value === b.value}
      autoHighlight
      disabled={disabled}
    >
      <ComboboxInput
        id={id}
        name={name}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={isInvalid || undefined}
        aria-required={required || undefined}
        className={cn('w-full')}
      />
      <ComboboxContent>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );

  if (!includeField) {
    return className ? <div className={className}>{control}</div> : control;
  }

  return (
    <FormField
      htmlFor={id ?? name ?? 'option-combobox'}
      label={label}
      required={required}
      errors={errors}
      className={className}
    >
      {control}
    </FormField>
  );
}
