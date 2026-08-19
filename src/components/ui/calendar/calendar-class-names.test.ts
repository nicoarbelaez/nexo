import { describe, expect, it } from 'vitest';

import { calendarClassNames } from '@/components/ui/calendar/calendar-class-names';

describe('calendarClassNames', () => {
  it('maps selection chrome to design tokens instead of DayPicker defaults', () => {
    const names = calendarClassNames();

    expect(names.range_start).toContain('bg-accent');
    expect(names.range_start).toContain('rounded-l-md');
    expect(names.range_middle).toContain('rounded-none');
    expect(names.range_middle).toContain('bg-accent');
    expect(names.range_end).toContain('bg-accent');
    expect(names.range_end).toContain('rounded-r-md');
    expect(names.day_button).toContain('rounded-none');
    expect('selected' in names).toBe(false);
    expect(names.weekday).toContain('text-muted-foreground');
    expect(names.outside).toContain('text-muted-foreground');
    expect(names.button_previous).toContain('hover:bg-muted');
    expect(names.chevron).toContain('text-foreground');
  });

  it('aligns month caption and nav chevrons on one h-8 strip', () => {
    const names = calendarClassNames();

    expect(names.month_caption).toContain('h-(--cell-size)');
    expect(names.month_caption).toContain('justify-center');
    expect(names.nav).toContain('h-(--cell-size)');
    expect(names.nav).toContain('justify-between');
    expect(names.nav).toContain('absolute');
    expect(names.button_previous).not.toContain('absolute');
    expect(names.button_next).not.toContain('absolute');
  });

  it('keeps weeks tight so the range band reads continuous', () => {
    const names = calendarClassNames();

    expect(names.week).toContain('flex');
    expect(names.week).not.toContain('mt-2');
    expect(names.weeks).toContain('gap-0');
    expect(names.day).toContain('p-0');
  });

  it('sizes weekdays and days from --cell-size so presets cannot leave a dead column', () => {
    const names = calendarClassNames();

    expect(names.root).toContain('[--cell-size:--spacing(8)]');
    expect(names.weekday).toContain('w-(--cell-size)');
    expect(names.weekday).not.toContain('flex-1');
    expect(names.day).toContain('size-(--cell-size)');
    expect(names.day_button).toContain('size-(--cell-size)');
  });
});
