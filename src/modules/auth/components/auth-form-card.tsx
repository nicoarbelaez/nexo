import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AuthFormCardProps = {
  /** Visible supporting line under the NEXO brand. */
  tagline: string;
  children: ReactNode;
  footer: ReactNode;
  className?: string;
  decorative?: boolean;
};

export function AuthFormCard({
  tagline,
  children,
  footer,
  className,
  decorative = false,
}: AuthFormCardProps) {
  return (
    <div
      className={cn(
        'border-border bg-card text-card-foreground relative w-full max-w-md overflow-hidden rounded-xl border p-8 shadow-sm',
        className,
      )}
    >
      {decorative ? (
        <div
          aria-hidden
          className="bg-primary/20 pointer-events-none absolute -top-16 -right-16 size-32 rounded-full blur-3xl"
        />
      ) : null}

      <header className="relative z-10 mb-8 flex flex-col items-center gap-2 text-center">
        <h1 className="text-primary font-sans text-3xl font-bold tracking-tighter sm:text-[2rem] sm:leading-10">
          NEXO
        </h1>
        <p className="text-muted-foreground text-base leading-7">{tagline}</p>
      </header>

      <div className="relative z-10 flex flex-col gap-6">{children}</div>

      <div className="text-muted-foreground relative z-10 mt-8 text-center text-sm">{footer}</div>
    </div>
  );
}
