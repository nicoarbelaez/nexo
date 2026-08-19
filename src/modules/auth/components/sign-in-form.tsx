'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from '@tanstack/react-form';
import { ArrowRightIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FieldGroup, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password/password-input';
import { AuthFormCard } from '@/modules/auth/components/auth-form-card';
import { AUTH_SIGN_UP_PATH } from '@/modules/auth/constants/auth';
import { isEmailIdentifier } from '@/modules/auth/lib/username/username';
import { mapAuthApiError } from '@/modules/auth/lib/map-auth-api-error';
import { buildAuthHref } from '@/modules/auth/lib/callback-url/resolve-auth-callback-url';
import { signInSchema, type SignInValues } from '@/modules/auth/schemas/sign/sign-in';
import { authClient } from '@/modules/auth/services/auth-client';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';

type SignInFormProps = {
  callbackURL: string;
};

export function SignInForm({ callbackURL }: SignInFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      identifier: '',
      password: '',
    } satisfies SignInValues,
    validators: {
      onSubmit: signInSchema,
    },
    onSubmit: async ({ value }) => {
      setFormError(null);
      const identifier = value.identifier.trim();

      const { error: signInError } = isEmailIdentifier(identifier)
        ? await authClient.signIn.email({
            email: identifier,
            password: value.password,
            callbackURL,
          })
        : await authClient.signIn.username({
            username: identifier,
            password: value.password,
          });

      if (signInError) {
        setFormError(mapAuthApiError(signInError, 'No se pudo iniciar sesión'));
        return;
      }

      router.push(callbackURL);
      router.refresh();
    },
  });

  return (
    <AuthFormCard
      tagline="Finanzas claras. Decisiones inteligentes."
      className="shadow-md"
      footer={
        <>
          ¿No tienes una cuenta?{' '}
          <Link
            href={buildAuthHref(AUTH_SIGN_UP_PATH, callbackURL)}
            className="text-primary font-bold transition-colors duration-200 hover:underline"
          >
            Regístrate aquí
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
            <form.Field name="identifier">
              {(field) => {
                const isInvalid = fieldHasError(field.state.meta.errors);

                return (
                  <FormField
                    htmlFor={field.name}
                    label="Correo o usuario"
                    required
                    errors={field.state.meta.errors}
                    labelClassName="text-xs font-semibold text-muted-foreground"
                  >
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      autoComplete="username"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      aria-invalid={isInvalid}
                      aria-required
                      required
                      placeholder="tu@correo.com o usuario"
                    />
                  </FormField>
                );
              }}
            </form.Field>

            <form.Field name="password">
              {(field) => {
                const isInvalid = fieldHasError(field.state.meta.errors);

                return (
                  <FormField
                    htmlFor={field.name}
                    label="Contraseña"
                    required
                    errors={field.state.meta.errors}
                    labelClassName="text-xs font-semibold text-muted-foreground"
                    labelAccessory={
                      <span className="text-tertiary text-xs font-semibold">
                        ¿Olvidaste tu contraseña?
                      </span>
                    }
                  >
                    <PasswordInput
                      id={field.name}
                      name={field.name}
                      autoComplete="current-password"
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
              className="mt-2 h-11 w-full gap-2 transition-transform duration-200 active:scale-[0.98] motion-reduce:transform-none"
            >
              <span>{isSubmitting ? 'Entrando…' : 'Ingresar a NEXO'}</span>
              {isSubmitting ? null : <ArrowRightIcon data-icon="inline-end" className="size-4" />}
            </Button>
          )}
        </form.Subscribe>
      </form>
    </AuthFormCard>
  );
}
