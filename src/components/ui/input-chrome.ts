import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

export const inputVariants = cva(
  'h-(--control-height) w-full min-w-0 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:ring-destructive/40',
  {
    variants: {
      variant: {
        default:
          'rounded-lg border border-input bg-transparent px-2.5 py-1 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:bg-input/50 aria-invalid:border-destructive dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50',
        /** No box at rest — inline editable text. Pair with `underline` for a bottom rule. */
        ghost:
          'border-none bg-transparent p-0 shadow-none focus-visible:ring-0 aria-invalid:border-none',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type InputChromeOptions = VariantProps<typeof inputVariants> & {
  /** Bottom-only border; top/sides transparent. Default false. */
  underline?: boolean;
  /** Wrapper standing in for `<input>` (InputGroup / NumberField shell). */
  asWrap?: boolean;
  className?: string;
};

/**
 * Chrome classes `Input` renders — shared with `InputGroup` / currency / quantity
 * so variant + underline are not re-derived by feature wrappers.
 */
export function inputChromeClassName({
  variant,
  underline = false,
  asWrap = false,
  className,
}: InputChromeOptions = {}) {
  return cn(
    inputVariants({ variant }),
    asWrap && 'flex items-center',
    asWrap &&
      !underline &&
      'focus-visible:ring-0 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
    underline &&
      cn(
        // `border-solid` + `border-b` beat ghost `border-none` (style/width).
        'rounded-none border-x-0 border-t-0 border-b border-solid border-b-input bg-transparent px-0 shadow-none dark:bg-transparent',
        asWrap
          ? 'focus-visible:ring-0 focus-within:border-b-ring focus-within:ring-0'
          : 'focus-visible:border-b-ring focus-visible:ring-0',
      ),
    className,
  );
}
