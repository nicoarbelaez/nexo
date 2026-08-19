/** Roster floating chrome: elevation lives on the positioner, not the scroller. */
export const popoverElevationClass =
  'rounded-lg shadow-md ring-1 ring-foreground/10';

/**
 * `absolute` positions against a containing block. Frame/ScrollArea overflow
 * then becomes a clipping ancestor and Base UI can reflow the anchor's layout
 * while measuring the popup. `fixed` is viewport-relative.
 */
export const popoverPositionMethod = 'fixed' as const;

/**
 * Base UI injects focus-guard spans as in-place siblings of the trigger
 * (not inside the portal). Take them out of flow so `space-y` / row height
 * does not jump when the popup opens.
 */
export const popoverInFlowGuardClass =
  'relative [&>[data-base-ui-focus-guard]]:absolute [&>[data-base-ui-focus-guard]]:size-px [&>[data-base-ui-focus-guard]]:overflow-hidden';
