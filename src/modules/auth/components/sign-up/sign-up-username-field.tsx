'use client';

import type { AnyFieldApi } from '@tanstack/react-form';
import { AtSignIcon } from 'lucide-react';

import { FieldDescription, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { validateUsernameAvailability } from '@/modules/auth/lib/username/fetch-username-available';
import {
  AUTH_USERNAME_AVAILABILITY_DEBOUNCE_MS,
  usernameAvailabilityQueryKey,
} from '@/modules/auth/lib/username/username-availability';
import {
  AUTH_USERNAME_MAX_LENGTH,
  AUTH_USERNAME_MIN_LENGTH,
  isValidUsernameFormat,
} from '@/modules/auth/lib/username/username';
import { fieldHasError, toFieldErrors } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';
import { getQueryClient } from '@/shared/lib/query-client';

type SignUpFormWithUsernameField = {
  Field: React.ComponentType<{
    name: 'username';
    validators?: {
      onChangeAsyncDebounceMs?: number;
      onChangeAsync?: (props: { value: string }) => Promise<string | undefined>;
    };
    children: (field: AnyFieldApi) => React.ReactNode;
  }>;
};

type SignUpUsernameFieldProps = {
  form: SignUpFormWithUsernameField;
};

function UsernameFieldFooter({ field, isInvalid }: { field: AnyFieldApi; isInvalid: boolean }) {
  const value = String(field.state.value ?? '');
  const isValidating = field.state.meta.isValidating;
  const formatOk = isValidUsernameFormat(value);

  if (isValidating) {
    return (
      <FieldDescription className="flex min-h-5 items-center gap-2">
        <Spinner className="size-3.5 shrink-0" aria-label="Comprobando" />
        <span>Comprobando disponibilidad…</span>
      </FieldDescription>
    );
  }

  if (isInvalid) {
    return <FieldError errors={toFieldErrors(field.state.meta.errors)} />;
  }

  if (formatOk) {
    const cached = getQueryClient().getQueryData<boolean>(usernameAvailabilityQueryKey(value));

    if (cached === true) {
      return <FieldDescription className="text-tertiary">Usuario disponible</FieldDescription>;
    }
  }

  return (
    <FieldDescription>
      {AUTH_USERNAME_MIN_LENGTH}–{AUTH_USERNAME_MAX_LENGTH} caracteres: letras, números, _ y .
    </FieldDescription>
  );
}

function UsernameInput({ field }: { field: AnyFieldApi }) {
  const isInvalid = fieldHasError(field.state.meta.errors);

  return (
    <FormField
      htmlFor={field.name}
      label="Usuario"
      required
      errors={field.state.meta.errors}
      showError={false}
      labelClassName="text-xs font-semibold"
    >
      <Input
        id={field.name}
        name={field.name}
        type="text"
        autoComplete="username"
        spellCheck={false}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(event) => field.handleChange(event.target.value)}
        aria-invalid={isInvalid}
        aria-required
        aria-busy={field.state.meta.isValidating || undefined}
        required
        minLength={AUTH_USERNAME_MIN_LENGTH}
        maxLength={AUTH_USERNAME_MAX_LENGTH}
        placeholder="ada_lovelace"
        leadingIcon={<AtSignIcon aria-hidden className="size-4" />}
      />
      <UsernameFieldFooter field={field} isInvalid={isInvalid} />
    </FormField>
  );
}

export function SignUpUsernameField({ form }: SignUpUsernameFieldProps) {
  return (
    <form.Field
      name="username"
      validators={{
        onChangeAsyncDebounceMs: AUTH_USERNAME_AVAILABILITY_DEBOUNCE_MS,
        onChangeAsync: async ({ value }) => validateUsernameAvailability(value),
      }}
    >
      {(field) => <UsernameInput field={field} />}
    </form.Field>
  );
}
