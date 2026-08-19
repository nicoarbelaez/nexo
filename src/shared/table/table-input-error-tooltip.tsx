'use client';

import { useState, type ReactNode } from 'react';
import { CircleAlertIcon } from 'lucide-react';

import { FieldError } from '@/components/ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type TableInputErrorTooltipProps = {
  /** Zod message for this cell. Omit or empty → no icon. */
  error?: string;
  /** Optional recovery line inside the popover (e.g. 100% discount). */
  hint?: string;
  children: ReactNode;
  className?: string;
};

const popoverSurfaceClassName =
  'w-fit max-w-xs gap-0.5 border border-border border-l-4 border-l-destructive bg-card p-3 text-left text-xs text-destructive shadow-sm ring-0';

/**
 * Error chrome for **table cell inputs only** (not FormField / sheets).
 * Toggletip: tap/click or hover the icon; also opens when the invalid
 * input is focused. See DESIGN.md → Tables and AGENTS.md §1g.
 */
export function TableInputErrorTooltip({
  error,
  hint,
  children,
  className,
}: TableInputErrorTooltipProps) {
  const [open, setOpen] = useState(false);
  const hasError = Boolean(error);

  if (!hasError && open) {
    setOpen(false);
  }

  return (
    <div className={cn('flex min-w-0 items-center gap-1', className)}>
      <div
        className="min-w-0 flex-1"
        onFocusCapture={() => {
          if (error) setOpen(true);
        }}
      >
        {children}
      </div>
      {hasError && error ? (
        <>
          <FieldError className="sr-only">{hint ? `${error} ${hint}` : error}</FieldError>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              openOnHover
              delay={0}
              closeDelay={100}
              aria-label={error}
              className="text-destructive relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']"
            >
              <CircleAlertIcon aria-hidden />
            </PopoverTrigger>
            <PopoverContent
              side="bottom"
              align="start"
              sideOffset={6}
              className={popoverSurfaceClassName}
            >
              <span className="font-medium">{error}</span>
              {hint ? <span>{hint}</span> : null}
            </PopoverContent>
          </Popover>
        </>
      ) : null}
    </div>
  );
}
