import { describe, expect, it, vi } from 'vitest';

import {
  CALENDAR_DAY_FOCUS_OPTIONS,
  focusCalendarDay,
} from '@/components/ui/calendar/focus-calendar-day';

describe('focusCalendarDay', () => {
  it('focuses without scrolling ancestors (popover inside a scroll area)', () => {
    expect(CALENDAR_DAY_FOCUS_OPTIONS.preventScroll).toBe(true);

    const focus = vi.fn();
    focusCalendarDay({ focus } as unknown as HTMLElement);

    expect(focus).toHaveBeenCalledWith(CALENDAR_DAY_FOCUS_OPTIONS);
  });

  it('no-ops when the day button is missing', () => {
    expect(() => focusCalendarDay(null)).not.toThrow();
  });
});
