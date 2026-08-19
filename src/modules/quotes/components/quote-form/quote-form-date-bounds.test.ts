import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  formatValidityDayCount,
  maxIssueDateIso,
  maxValidUntilIso,
  minValidUntilIso,
  parseIsoDate,
  VALID_UNTIL_PRESET_DAYS,
  validityDayCount,
} from '@/modules/quotes/components/quote-form/quote-form-date-bounds';

describe('maxIssueDateIso', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 16, 18, 45, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('is today in local calendar date', () => {
    expect(maxIssueDateIso()).toBe('2026-08-16');
  });
});

describe('maxValidUntilIso', () => {
  it('caps validity at 10 years after issue date', () => {
    expect(maxValidUntilIso('2026-06-23')).toBe('2036-06-23');
  });

  it('returns undefined for an unparseable date', () => {
    expect(maxValidUntilIso('')).toBeUndefined();
  });
});

describe('parseIsoDate', () => {
  it('parses a calendar date and rejects empty or datetime values', () => {
    expect(parseIsoDate('2026-08-16')).toEqual(new Date(2026, 7, 16));
    expect(parseIsoDate('')).toBeUndefined();
    expect(parseIsoDate('2026-08-16T00:00:00.000Z')).toBeUndefined();
  });
});

describe('minValidUntilIso', () => {
  it('is the day after issue date', () => {
    expect(minValidUntilIso('2026-08-16')).toBe('2026-08-17');
  });

  it('returns undefined for an unparseable date', () => {
    expect(minValidUntilIso('')).toBeUndefined();
  });
});

describe('validityDayCount', () => {
  it('counts whole days from issue to vigencia', () => {
    expect(validityDayCount('2026-08-16', '2026-08-31')).toBe(15);
  });

  it('returns undefined when either date is missing', () => {
    expect(validityDayCount('2026-08-16', '')).toBeUndefined();
    expect(validityDayCount('', '2026-08-31')).toBeUndefined();
  });
});

describe('VALID_UNTIL_PRESET_DAYS', () => {
  it('omits Hoy because vigencia must be after the issue date', () => {
    expect(VALID_UNTIL_PRESET_DAYS).toEqual([1, 3, 7, 14]);
  });
});

describe('formatValidityDayCount', () => {
  it('singularizes one day', () => {
    expect(formatValidityDayCount(1)).toBe('1 día');
  });

  it('pluralizes other counts', () => {
    expect(formatValidityDayCount(15)).toBe('15 días');
  });
});
