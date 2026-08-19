import { describe, expect, it } from 'vitest';

import { formatListDate } from '@/shared/table/entity-data-grid/query/format-list-date';

describe('formatListDate', () => {
  it('renders an ISO timestamp in the Colombian numeric format', () => {
    expect(formatListDate('2026-08-14T15:04:05.000Z')).toBe('14/08/2026');
  });

  it('reads the date in UTC so a row does not shift a day by viewer timezone', () => {
    // 00:30 UTC is still the previous evening in Bogota (UTC-5); the list must
    // show the stored date, not the reader's local rendering of it.
    expect(formatListDate('2026-01-01T00:30:00.000Z')).toBe('1/01/2026');
  });

  it('returns a dash for an empty value', () => {
    expect(formatListDate(null)).toBe('—');
  });

  it('returns a dash for an unparseable value instead of "Invalid Date"', () => {
    expect(formatListDate('not-a-date')).toBe('—');
  });
});
