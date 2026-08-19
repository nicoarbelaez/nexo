'use client';

import type { AnyFieldApi } from '@tanstack/react-form';

import { PasswordInput } from '@/components/ui/password/password-input';
import { PasswordStrengthMeter } from '@/components/ui/password/password-strength-meter';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';

type PasswordFieldsForm = {
  Field: React.ComponentType<{
    name: 'password' | 'confirmPassword';
    children: (field: AnyFieldApi) => React.ReactNode;
  }>;
};

type SignUpPasswordFieldsProps = {
  form: PasswordFieldsForm;
};

export function SignUpPasswordFields({ form }: SignUpPasswordFieldsProps) {
  return (
    <>
      <form.Field name="password">
        {(field) => {
          const isInvalid = fieldHasError(field.state.meta.errors);

          return (
            <FormField
              htmlFor={field.name}
              label="Contraseña"
              required
              errors={field.state.meta.errors}
              labelClassName="text-xs font-semibold"
            >
              <PasswordInput
                id={field.name}
                name={field.name}
                autoComplete="new-password"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                aria-invalid={isInvalid}
                aria-required
                aria-describedby={`${field.name}-strength-description`}
                required
                placeholder="Crea una contraseña segura"
              />
              <PasswordStrengthMeter id={field.name} password={field.state.value} />
            </FormField>
          );
        }}
      </form.Field>

      <form.Field name="confirmPassword">
        {(field) => {
          const isInvalid = fieldHasError(field.state.meta.errors);

          return (
            <FormField
              htmlFor={field.name}
              label="Confirmar contraseña"
              required
              errors={field.state.meta.errors}
              labelClassName="text-xs font-semibold"
            >
              <PasswordInput
                id={field.name}
                name={field.name}
                autoComplete="new-password"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                aria-invalid={isInvalid}
                aria-required
                required
                placeholder="••••••••"
              />
            </FormField>
          );
        }}
      </form.Field>
    </>
  );
}
