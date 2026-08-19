/** Shared layout / chrome classes for feature cards UI. */

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * `KanbanBoard`'s own default className hardcodes `auto-rows-fr` (every
 * implicit row shares the tallest row's height — right for kanban columns,
 * wrong here: cards wrap into independent rows). `auto-rows-auto` overrides
 * it via twMerge so each row sizes to its own tallest card only.
 */
export const featureCardsGridClassName =
  'grid auto-rows-auto grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3';

/**
 * Matches Button `icon-sm` (theme-toggle density).
 * Hover-only on pointer; always visible on touch.
 * `!` beats KanbanColumnHandle’s built-in group-hover/kanban-column.
 */
export const featureColumnHandleClassName = cn(
  buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
  'text-muted-foreground hover:text-foreground opacity-0! transition-opacity duration-150 group-hover/feature-header:opacity-100! focus-visible:opacity-100! [@media(hover:none)]:opacity-100!',
);
