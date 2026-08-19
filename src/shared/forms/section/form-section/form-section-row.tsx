'use client';

import type { ReactNode } from 'react';

import { FieldError, FieldLabel } from '@/components/ui/field';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { fieldHasError, toFieldErrors } from '@/shared/forms/field/field-errors';

type FormSectionRowProps = {
  htmlFor: string;
  label: string;
  required?: boolean;
  errors?: unknown[];
  labelAccessory?: ReactNode;
  showSeparator?: boolean;
  /** Merged onto the label|control grid (e.g. desktop stack in a pair). */
  className?: string;
  children: ReactNode;
};

export function FormSectionRow({
  htmlFor,
  label,
  required = false,
  errors,
  labelAccessory,
  showSeparator = true,
  className,
  children,
}: FormSectionRowProps) {
  const isInvalid = fieldHasError(errors);

  return (
    <div>
      <div
        data-invalid={isInvalid || undefined}
        className={cn(
          'grid gap-1 px-4 py-3 sm:grid-cols-[minmax(10rem,0.95fr)_minmax(0,1.35fr)] sm:items-start sm:gap-5',
          className,
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5 sm:pt-2">
          <FieldLabel
            htmlFor={htmlFor}
            required={required || undefined}
            className="text-muted-foreground"
          >
            {label}
          </FieldLabel>
          {labelAccessory}
        </div>
        <div className="min-w-0">
          {children}
          {isInvalid ? (
            <div className="mt-1.5">
              <FieldError errors={toFieldErrors(errors)} />
            </div>
          ) : null}
        </div>
      </div>
      {showSeparator ? <Separator /> : null}
    </div>
  );
}
