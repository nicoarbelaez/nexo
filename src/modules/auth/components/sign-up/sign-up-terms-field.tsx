'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldContent, FieldError } from '@/components/ui/field';
import { fieldHasError, toFieldErrors } from '@/shared/forms/field/field-errors';

type TermsFieldApi = {
  name: string;
  state: {
    value: unknown;
    meta: { errors: unknown[] };
  };
  handleChange: (value: boolean) => void;
  handleBlur: () => void;
};

type SignUpTermsFieldProps = {
  field: TermsFieldApi;
};

export function SignUpTermsField({ field }: SignUpTermsFieldProps) {
  const isInvalid = fieldHasError(field.state.meta.errors);

  return (
    <Field
      orientation="horizontal"
      data-invalid={isInvalid || undefined}
      className="items-start gap-3"
    >
      <Checkbox
        id={field.name}
        name={field.name}
        checked={field.state.value === true}
        onCheckedChange={(checked) => field.handleChange(checked === true)}
        onBlur={field.handleBlur}
        aria-invalid={isInvalid}
        aria-required
        required
        className="mt-0.5 shrink-0"
      />
      <FieldContent className="min-w-0 flex-1 gap-1">
        <label
          htmlFor={field.name}
          className="text-muted-foreground block text-sm leading-5 font-normal"
        >
          Acepto los <span className="text-primary font-medium">Términos y Condiciones</span> y la{' '}
          <span className="text-primary font-medium">Política de Privacidad</span>.
        </label>
        {isInvalid ? <FieldError errors={toFieldErrors(field.state.meta.errors)} /> : null}
      </FieldContent>
    </Field>
  );
}
