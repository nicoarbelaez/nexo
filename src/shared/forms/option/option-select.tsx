'use client';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';

export type SelectOption = {
  value: string;
  label: string;
};

export type OptionSelectProps = {
  id?: string;
  name?: string;
  label: string;
  required?: boolean;
  options: ReadonlyArray<SelectOption>;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  errors?: unknown[];
  disabled?: boolean;
  className?: string;
};

/**
 * ReUI c-select-1 pattern: fixed-option Select + FormField shell.
 * Prefer this over Combobox when the list is small and not searchable.
 */
export function OptionSelect({
  id,
  name,
  label,
  required = false,
  options,
  value,
  onChange,
  onBlur,
  placeholder = 'Seleccionar…',
  errors,
  disabled,
  className,
}: OptionSelectProps) {
  const isInvalid = fieldHasError(errors);
  const items = options.map((option) => ({
    label: option.label,
    value: option.value,
  }));

  return (
    <FormField
      htmlFor={id ?? name ?? 'option-select'}
      label={label}
      required={required}
      errors={errors}
      className={className}
    >
      <Select
        items={items}
        value={value || null}
        onValueChange={(next) => {
          onChange(next ?? '');
        }}
        onOpenChange={(open) => {
          if (!open) onBlur?.();
        }}
        disabled={disabled}
        // Nested inside Sheet: avoid double-modal pointer lock.
        modal={false}
        name={name}
      >
        <SelectTrigger
          id={id}
          aria-invalid={isInvalid || undefined}
          aria-required={required || undefined}
          className="w-full"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="start">
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </FormField>
  );
}
