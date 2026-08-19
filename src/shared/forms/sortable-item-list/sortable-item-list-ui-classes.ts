/** Shared layout / chrome classes for sortable item list rows. */

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Gap for any row mixing ghost (borderless) controls — card header, item
 * row. Ghost fields have no visual box, so they need visible breathing room;
 * gap-2 (8px) is tight-but-readable. Single source so every ghost-control
 * row stays in sync, not tuned per file.
 */
export const sortableItemRowGapClassName = 'gap-2';

/** Item grip: only the hovered row (not the whole card). */
export const sortableItemHandleClassName = cn(
  buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
  'text-muted-foreground hover:text-foreground opacity-0 transition-opacity duration-150 group-hover/sortable-item:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100',
);

/**
 * Item delete button: only the hovered row (not the whole card).
 * Applied as `className` on a `<Button variant="ghost" size="icon-sm">`,
 * which already supplies the button chrome — this only adds the hover reveal.
 */
export const sortableItemDeleteClassName = cn(
  'text-muted-foreground hover:text-destructive opacity-0 transition-opacity duration-150 group-hover/sortable-item:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100',
);
