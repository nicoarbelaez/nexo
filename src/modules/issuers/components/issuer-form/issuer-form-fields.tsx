'use client';

import type { AnyFieldApi } from '@tanstack/react-form';

import { Input } from '@/components/ui/input';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';

type TextFieldProps = {
  field: AnyFieldApi;
  label: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
};

export function IssuerTextField({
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
