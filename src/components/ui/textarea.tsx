import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';
import { inputChromeClassName } from '@/components/ui/input-chrome';

const textareaVariants = cva(
  'flex field-sizing-content min-h-16 w-full text-base transition-colors outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:ring-destructive/40',
  {
    variants: {
      variant: {
        default:
          'rounded-lg border border-input bg-transparent px-2.5 py-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:bg-input/50 aria-invalid:border-destructive dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50',
        /** No border/bg/shadow at rest — reads as inline editable text, not a form field. */
        ghost:
          'border-none bg-transparent p-0 shadow-none focus-visible:ring-0 aria-invalid:border-none',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

type TextareaProps = React.ComponentProps<'textarea'> &
  VariantProps<typeof textareaVariants> & {
    /**
     * Renders with `Input`'s single-line chrome instead of a multi-line box.
     * Height still grows on a real `\n` in the value — off by default.
     */
    asInput?: boolean;
    /** Bottom-only border; only applies with `asInput`. Default false. */
    underline?: boolean;
  };

function Textarea({
  className,
  variant,
  asInput = false,
  underline = false,
  rows,
  ...props
}: TextareaProps) {
  if (asInput) {
    return (
      <textarea
        data-slot="textarea"
        rows={rows ?? 1}
        className={cn(
          inputChromeClassName({ variant, underline }),
          'field-sizing-content h-auto! min-h-(--control-height) resize-none overflow-y-hidden whitespace-pre-wrap wrap-break-word',
          className,
        )}
        {...props}
      />
    );
  }

  return (
    <textarea
      data-slot="textarea"
      rows={rows}
      className={cn(textareaVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Textarea, textareaVariants };
export type { TextareaProps };
