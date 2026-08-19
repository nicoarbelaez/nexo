/** Card width: fit the 7-cell month grid; presets wrap inside that width. */
export const calendarWithPresetsCardClassName = 'w-fit max-w-75';

/** Stretch the month to the card so days and footer share one column width. */
export const calendarWithPresetsMonthClassName =
  'w-full p-0 [--cell-size:--spacing(9.5)]';

/**
 * 3-column grid keeps Spanish presets even (3 + 2). `flex-1` + wrap lets the
 * longer labels widen the card past the day grid and leave empty space on the right.
 */
export const calendarWithPresetsFooterClassName =
  'grid grid-cols-3 gap-2 border-t';

export const calendarWithPresetsButtonClassName = 'min-w-0 w-full';
