'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from '@tanstack/react-form';
import { UserIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FieldGroup, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { AuthFormCard } from '@/modules/auth/components/auth-form-card';
import { SignUpPasswordFields } from '@/modules/auth/components/sign-up/sign-up-password-fields';
import { SignUpTermsField } from '@/modules/auth/components/sign-up/sign-up-terms-field';
import { SignUpUsernameField } from '@/modules/auth/components/sign-up/sign-up-username-field';
import { AUTH_SIGN_IN_PATH } from '@/modules/auth/constants/auth';
import { mapAuthApiError } from '@/modules/auth/lib/map-auth-api-error';
import { buildAuthHref } from '@/modules/auth/lib/callback-url/resolve-auth-callback-url';
import { signUpSchema, type SignUpValues } from '@/modules/auth/schemas/sign/sign-up';
import { authClient } from '@/modules/auth/services/auth-client';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';

type SignUpFormProps = {
  callbackURL: string;
};

export function SignUpForm({ callbackURL }: SignUpFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      name: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      terms: false,
    } as SignUpValues,
    validators: {
      onSubmit: signUpSchema,
    },
    onSubmit: async ({ value }) => {
      setFormError(null);

      const { error: signUpError } = await authClient.signUp.email({
        name: value.name,
        email: value.email,
        password: value.password,
        username: value.username,
        callbackURL,
      });

      if (signUpError) {
        setFormError(mapAuthApiError(signUpError, 'No se pudo crear la cuenta'));
        return;
      }

      router.push(callbackURL);
      router.refresh();
    },
  });

  return (
    <AuthFormCard
      tagline="Crea tu cuenta profesional"
      decorative
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link
            href={buildAuthHref(AUTH_SIGN_IN_PATH, callbackURL)}
            className="text-primary font-bold transition-colors duration-200 hover:underline"
          >
            Iniciar sesión
          </Link>
        </>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
        className="flex flex-col gap-4"
        noValidate
      >
        <FieldSet className="w-full gap-4">
          <FieldGroup className="gap-4">
            <form.Field name="name">
              {(field) => {
                const isInvalid = fieldHasError(field.state.meta.errors);

                return (
                  <FormField
                    htmlFor={field.name}
                    label="Nombre completo"
                    required
                    errors={field.state.meta.errors}
                    labelClassName="text-xs font-semibold"
                  >
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      autoComplete="name"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      aria-invalid={isInvalid}
                      aria-required
                      required
                      placeholder="Juan Pérez"
                      leadingIcon={<UserIcon aria-hidden className="size-4" />}
                    />
                  </FormField>
                );
              }}
            </form.Field>

            <SignUpUsernameField form={form} />

            <form.Field name="email">
              {(field) => {
                const isInvalid = fieldHasError(field.state.meta.errors);

                return (
                  <FormField
                    htmlFor={field.name}
                    label="Correo electrónico"
                    required
                    errors={field.state.meta.errors}
                    labelClassName="text-xs font-semibold"
                  >
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      aria-invalid={isInvalid}
                      aria-required
                      required
                      placeholder="juan@ejemplo.com"
                    />
                  </FormField>
                );
              }}
            </form.Field>

            <SignUpPasswordFields form={form} />

            <form.Field name="terms">{(field) => <SignUpTermsField field={field} />}</form.Field>
          </FieldGroup>
        </FieldSet>

        {formError ? (
          <p className="text-destructive text-sm" role="alert">
            {formError}
          </p>
        ) : null}

        <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="mt-2 h-11 w-full transition-transform duration-200 active:scale-[0.98] motion-reduce:transform-none"
            >
              {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
            </Button>
          )}
        </form.Subscribe>
      </form>
    </AuthFormCard>
  );
}
