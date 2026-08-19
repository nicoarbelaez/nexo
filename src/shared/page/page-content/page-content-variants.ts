import { cn } from '@/lib/utils';

export type PageContentVariant = 'full' | 'centered';

type PageContentClassNameInput = {
  variant?: PageContentVariant;
  /** When false, only width + flex — for nesting inside the shell canvas. */
  padded?: boolean;
  className?: string;
};

const BASE = 'mx-auto flex w-full min-w-0 flex-1 flex-col gap-4';

const VARIANT_MAX: Record<PageContentVariant, string> = {
  full: 'max-w-[96rem]',
  centered: 'max-w-3xl',
};

const PADDED = 'px-4 pt-4 pb-4';

/**
 * Global page canvas classes. Shell mounts `full`; forms/narrow detail nest
 * `centered` with `padded: false` so margins are not doubled.
 */
export function pageContentClassName(input: PageContentClassNameInput = {}): string {
  const variant = input.variant ?? 'full';
  const padded = input.padded ?? true;

  return cn(BASE, VARIANT_MAX[variant], padded && PADDED, input.className);
}
