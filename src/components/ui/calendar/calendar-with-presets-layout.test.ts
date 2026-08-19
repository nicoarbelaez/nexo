import { describe, expect, it } from 'vitest';

import {
  calendarWithPresetsButtonClassName,
  calendarWithPresetsCardClassName,
  calendarWithPresetsFooterClassName,
  calendarWithPresetsMonthClassName,
} from '@/components/ui/calendar/calendar-with-presets-layout';

describe('calendarWithPresets layout', () => {
  it('lets the month grid define card width (not wrapping flex presets)', () => {
    expect(calendarWithPresetsCardClassName).toContain('w-fit');
    expect(calendarWithPresetsCardClassName).toContain('max-w-75');
    expect(calendarWithPresetsMonthClassName).toContain('w-full');
    expect(calendarWithPresetsMonthClassName).toContain(
      '[--cell-size:--spacing(9.5)]',
    );
  });

  it('places presets in a 3-col grid instead of flex-1 wrap', () => {
    expect(calendarWithPresetsFooterClassName).toContain('grid-cols-3');
    expect(calendarWithPresetsFooterClassName).not.toContain('flex-wrap');
    expect(calendarWithPresetsButtonClassName).toContain('w-full');
    expect(calendarWithPresetsButtonClassName).not.toContain('flex-1');
  });
});
