'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const REQUIRED_FIELD_MARK = '*';

const labelVariants = cva(
  'flex items-center select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'gap-2 text-sm leading-none font-medium',
        /** Column headers / chrome next to a title input — inherit table/header type. */
        table: 'inline-flex w-fit gap-0.5 text-inherit font-inherit leading-none',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function RequiredMarker() {
  return (
    <>
      <span className="text-destructive" aria-hidden="true">
        {REQUIRED_FIELD_MARK}
      </span>
      <span className="sr-only">(obligatorio)</span>
    </>
  );
}

function Label({
  className,
  variant,
  required,
  children,
  ...props
}: React.ComponentProps<'label'> &
  VariantProps<typeof labelVariants> & {
    required?: boolean;
  }) {
  return (
    <label
      data-slot="label"
      data-required={required || undefined}
      className={cn(labelVariants({ variant }), className)}
      {...props}
    >
      {children}
      {required ? <RequiredMarker /> : null}
    </label>
  );
}

export { Label };
