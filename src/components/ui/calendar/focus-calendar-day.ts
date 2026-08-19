export const CALENDAR_DAY_FOCUS_OPTIONS = { preventScroll: true } as const;

export function focusCalendarDay(element: HTMLElement | null) {
  element?.focus(CALENDAR_DAY_FOCUS_OPTIONS);
}
