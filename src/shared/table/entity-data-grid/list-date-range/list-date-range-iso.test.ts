import { describe, expect, it } from 'vitest';

import {
  fromIsoDate,
  toIsoDate,
} from '@/shared/table/entity-data-grid/list-date-range/list-date-range-iso';

describe('list-date-range-iso', () => {
  it('round-trips calendar days in local time so the chip matches the URL', () => {
    const parsed = fromIsoDate('2026-08-08');

    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(7);
    expect(parsed?.getDate()).toBe(8);
    expect(toIsoDate(parsed)).toBe('2026-08-08');
  });

  it('returns undefined for empty or invalid values', () => {
    expect(fromIsoDate('')).toBeUndefined();
    expect(fromIsoDate('not-a-date')).toBeUndefined();
    expect(toIsoDate(undefined)).toBe('');
  });
});
