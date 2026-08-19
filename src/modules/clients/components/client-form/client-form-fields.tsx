'use client';

import { useMemo } from 'react';
import type { AnyFieldApi } from '@tanstack/react-form';

import { PhoneInput } from '@/components/reui/phone-input';
import { Input } from '@/components/ui/input';
import { TAX_ID_MAX_DIGITS } from '@/modules/clients/lib/tax-id/tax-id-input-formatter';
import { normalizeTaxIdInput } from '@/modules/clients/lib/tax-id/normalize-tax-id';
import { createColombianTaxIdFormatter } from '@/modules/clients/lib/tax-id/tax-id-input-formatter';
import { CharacterCountTextarea } from '@/shared/forms/character-count-textarea';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormattedInput } from '@/shared/forms/formatted-input/formatted-input';
import { FormField } from '@/shared/forms/field/form-field';
import { OptionSelect } from '@/shared/forms/option/option-select';

type TextFieldProps = {
  field: AnyFieldApi;
  label: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
};

export function ClientTextField({
  field,
  label,
  required = false,
  type = 'text',
  placeholder,
}: TextFieldProps) {
  const isInvalid = fieldHasError(field.state.meta.errors);

  return (
    <FormField
      htmlFor={field.name}
      label={label}
      required={required}
      errors={field.state.meta.errors}
    >
      <Input
        id={field.name}
        name={field.name}
        type={type}
        placeholder={placeholder}
        value={(field.state.value as string | undefined) ?? ''}
        onBlur={field.handleBlur}
        onChange={(event) => field.handleChange(event.target.value)}
        aria-invalid={isInvalid || undefined}
        aria-required={required || undefined}
        required={required || undefined}
        leadingIcon={false}
      />
    </FormField>
  );
}

type TaxIdFieldProps = {
  field: AnyFieldApi;
  label: string;
  required?: boolean;
  withCheckDigit?: boolean;
  placeholder?: string;
};

export function ClientTaxIdField({
  field,
  label,
  required = false,
  withCheckDigit = false,
  placeholder,
}: TaxIdFieldProps) {
  const isInvalid = fieldHasError(field.state.meta.errors);
  const numericValue = normalizeTaxIdInput(String(field.state.value ?? ''));
  const formatter = useMemo(
    () =>
      createColombianTaxIdFormatter({
        withCheckDigit,
        maxDigits: TAX_ID_MAX_DIGITS,
      }),
    [withCheckDigit],
  );

  return (
    <FormField
      htmlFor={field.name}
      label={label}
      required={required}
      errors={field.state.meta.errors}
    >
      <FormattedInput
        id={field.name}
        name={field.name}
        value={numericValue}
        valueIsNumericString
        formatter={formatter}
        placeholder={placeholder}
        onBlur={field.handleBlur}
        onValueChange={({ value }) => {
          // Persist digits; display formatting is UI-only.
          field.handleChange(value);
        }}
        aria-invalid={isInvalid || undefined}
        aria-required={required || undefined}
        required={required || undefined}
        className="font-mono tabular-nums"
        leadingIcon={false}
      />
    </FormField>
  );
}

type PhoneFieldProps = {
  field: AnyFieldApi;
  label: string;
  required?: boolean;
  placeholder?: string;
};

export function ClientPhoneField({
  field,
  label,
  required = false,
  placeholder = '300 1234567',
}: PhoneFieldProps) {
  const isInvalid = fieldHasError(field.state.meta.errors);
  const value = String(field.state.value ?? '');

  return (
    <FormField
      htmlFor={field.name}
      label={label}
      required={required}
      errors={field.state.meta.errors}
    >
      <PhoneInput
        id={field.name}
        name={field.name}
        defaultCountry="CO"
        placeholder={placeholder}
        value={value}
        onChange={(next) => field.handleChange(next ?? '')}
        onBlur={field.handleBlur}
        aria-invalid={isInvalid || undefined}
        aria-required={required || undefined}
      />
    </FormField>
  );
}

type SelectFieldProps = {
  field: AnyFieldApi;
  label: string;
  required?: boolean;
  options: ReadonlyArray<{ value: string; label: string }>;
  placeholder?: string;
};

export function ClientSelectField({
  field,
  label,
  required = false,
  options,
  placeholder,
}: SelectFieldProps) {
  return (
    <OptionSelect
      id={field.name}
      name={field.name}
      label={label}
      required={required}
      options={options}
      value={(field.state.value as string | undefined) ?? ''}
      onChange={(next) => field.handleChange(next)}
      onBlur={field.handleBlur}
      placeholder={placeholder}
      errors={field.state.meta.errors}
    />
  );
}

type AreaFieldProps = {
  field: AnyFieldApi;
  label: string;
  required?: boolean;
  maxChars: number;
  rows?: number;
};

export function ClientTextareaField({
  field,
  label,
  required = false,
  maxChars,
  rows = 4,
}: AreaFieldProps) {
  return (
    <CharacterCountTextarea
      id={field.name}
      name={field.name}
      label={label}
      required={required}
      maxChars={maxChars}
      softLimit
      rows={rows}
      value={(field.state.value as string | undefined) ?? ''}
      onChange={(next) => field.handleChange(next)}
      onBlur={field.handleBlur}
      errors={field.state.meta.errors}
    />
  );
}

export const KIND_OPTIONS = [
  { value: 'individual', label: 'Persona natural' },
  { value: 'company', label: 'Empresa' },
] as const;

export const TAX_ID_TYPE_OPTIONS = [
  { value: 'nit', label: 'NIT' },
  { value: 'cc', label: 'Cédula (CC)' },
  { value: 'ce', label: 'Cédula extranjería' },
  { value: 'other', label: 'Otro' },
] as const;

export const STATUS_OPTIONS = [
  { value: 'prospect', label: 'Prospecto' },
  { value: 'active', label: 'Activo' },
  { value: 'archived', label: 'Archivado' },
] as const;

export const CLIENT_NOTES_MAX_CHARS = 5000;
