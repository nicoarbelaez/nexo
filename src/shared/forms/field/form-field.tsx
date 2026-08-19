'use client';

import type { ReactNode } from 'react';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { fieldHasError, toFieldErrors } from '@/shared/forms/field/field-errors';

export type FormFieldProps = {
  /** Control id / htmlFor for the label. */
  htmlFor: string;
  label: string;
  /**
   * Required marker: red `*` via `Label` (`required` on FieldLabel).
   * Do NOT write "(opcional)" in the label — omit `required` instead.
   */
  required?: boolean;
  /** Raw TanStack `field.state.meta.errors` (or equivalent). */
  errors?: unknown[];
  /** Optional node on the label row (e.g. char counter, forgot-password). */
  labelAccessory?: ReactNode;
  /** Help text when the field is valid. Hidden while showing FieldError. */
  description?: ReactNode;
  /**
   * When false, still sets `data-invalid` from `errors` but does not render
   * FieldError (caller owns the footer, e.g. username availability).
   */
  showError?: boolean;
  children: ReactNode;
  className?: string;
  labelClassName?: string;
};

/**
 * Canonical form field shell: Field + FieldLabel(+required) + children + FieldError.
 * Do not reimplement the required marker — `Label required` owns the glyph.
 */
export function FormField({
  htmlFor,
  label,
  required = false,
  errors,
  labelAccessory,
  description,
  showError = true,
  children,
  className,
  labelClassName,
}: FormFieldProps) {
  const isInvalid = fieldHasError(errors);
  const labelNode = (
    <FieldLabel htmlFor={htmlFor} required={required || undefined} className={labelClassName}>
      {label}
    </FieldLabel>
  );

  return (
    <Field data-invalid={isInvalid || undefined} className={className}>
      {labelAccessory ? (
        <div className="flex items-center justify-between gap-3">
          {labelNode}
          {labelAccessory}
        </div>
      ) : (
        labelNode
      )}
      {children}
      {isInvalid && showError ? (
        <FieldError errors={toFieldErrors(errors)} />
      ) : !isInvalid && description ? (
        <FieldDescription>{description}</FieldDescription>
      ) : null}
    </Field>
  );
}
