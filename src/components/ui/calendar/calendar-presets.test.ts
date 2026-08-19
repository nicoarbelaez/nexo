import { describe, expect, it } from 'vitest';

import {
  applyCalendarPreset,
  CALENDAR_PRESETS,
  isCalendarPresetEnabled,
} from '@/components/ui/calendar/calendar-presets';

describe('CALENDAR_PRESETS', () => {
  it('lists Hoy through 2 semanas as offsets from the base date', () => {
    expect(CALENDAR_PRESETS.map((preset) => [preset.label, preset.days])).toEqual([
      ['Hoy', 0],
      ['Mañana', 1],
      ['3 días', 3],
      ['Semana', 7],
      ['2 semanas', 14],
    ]);
  });
});

describe('applyCalendarPreset', () => {
  it('adds days onto the start of the base date', () => {
    const base = new Date(2026, 7, 16, 18, 30);

    expect(applyCalendarPreset(0, base)).toEqual(new Date(2026, 7, 16));
    expect(applyCalendarPreset(1, base)).toEqual(new Date(2026, 7, 17));
    expect(applyCalendarPreset(14, base)).toEqual(new Date(2026, 7, 30));
  });
});

describe('isCalendarPresetEnabled', () => {
  it('enables every preset when no allowlist is given', () => {
    expect(isCalendarPresetEnabled(0)).toBe(true);
    expect(isCalendarPresetEnabled(14)).toBe(true);
  });

  it('disables presets outside the allowlist', () => {
    expect(isCalendarPresetEnabled(0, [0])).toBe(true);
    expect(isCalendarPresetEnabled(1, [0])).toBe(false);
    expect(isCalendarPresetEnabled(7, [0])).toBe(false);
  });
});
