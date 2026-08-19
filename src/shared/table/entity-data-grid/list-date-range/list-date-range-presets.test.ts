import { startOfMonth, subDays } from 'date-fns';
import { describe, expect, it } from 'vitest';

import {
  matchingPresetId,
  presetRange,
} from '@/shared/table/entity-data-grid/list-date-range/list-date-range-presets';

describe('matchingPresetId', () => {
  it('matches last 7 days against the same local bounds', () => {
    const today = new Date(2026, 7, 14);
    const range = presetRange('last7', today);

    expect(matchingPresetId(range, today)).toBe('last7');
  });

  it('returns null when the range is a custom span', () => {
    const today = new Date(2026, 7, 14);

    expect(
      matchingPresetId({ from: subDays(today, 3), to: startOfMonth(today) }, today),
    ).toBeNull();
  });
});
