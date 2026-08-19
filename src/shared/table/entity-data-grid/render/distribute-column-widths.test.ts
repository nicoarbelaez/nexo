import { describe, expect, it } from 'vitest';

import {
  COLUMN_FIT_DEFAULTS,
  distributeColumnWidths,
  resolveColumnBounds,
} from '@/shared/table/entity-data-grid/render/distribute-column-widths';

describe('resolveColumnBounds', () => {
  it('clamps preferred between a readable min and a global max', () => {
    expect(resolveColumnBounds(280)).toEqual({
      preferred: 280,
      min: Math.max(COLUMN_FIT_DEFAULTS.minWidth, Math.round(280 * 0.75)),
      max: Math.min(COLUMN_FIT_DEFAULTS.maxWidth, Math.max(280, Math.round(280 * 1.75))),
    });
  });

  it('never lets a narrow column fall below the global floor', () => {
    const bounds = resolveColumnBounds(80);
    expect(bounds.min).toBe(COLUMN_FIT_DEFAULTS.minWidth);
    expect(bounds.preferred).toBeGreaterThanOrEqual(bounds.min);
    expect(bounds.max).toBeLessThanOrEqual(COLUMN_FIT_DEFAULTS.maxWidth);
  });
});

describe('distributeColumnWidths', () => {
  const columns = [
    { id: 'name', preferred: 280 },
    { id: 'taxId', preferred: 160 },
    { id: 'phone', preferred: 150 },
    { id: 'status', preferred: 120 },
    { id: 'createdAt', preferred: 130 },
  ];

  it('grows columns proportionally without dumping all free space into one', () => {
    const { widths, overflows } = distributeColumnWidths(1080, columns);

    expect(overflows).toBe(false);
    const total = Object.values(widths).reduce((sum, value) => sum + value, 0);
    expect(total).toBe(1080);

    expect(widths.name).toBeGreaterThan(280);
    expect(widths.name).toBeLessThanOrEqual(COLUMN_FIT_DEFAULTS.maxWidth);
    expect(widths.status).toBeGreaterThanOrEqual(120);
    expect(widths.status).toBeLessThan(widths.name!);
  });

  it('keeps preferred widths and marks overflow when the table cannot fit', () => {
    const { widths, overflows } = distributeColumnWidths(500, columns);

    expect(overflows).toBe(true);
    expect(widths.name).toBe(280);
    expect(widths.taxId).toBe(160);
    expect(Object.values(widths).reduce((sum, value) => sum + value, 0)).toBe(840);
  });

  it('respects the global max so one column never becomes huge', () => {
    const { widths } = distributeColumnWidths(2000, [
      { id: 'name', preferred: 280 },
      { id: 'status', preferred: 120 },
    ]);

    expect(widths.name).toBeLessThanOrEqual(COLUMN_FIT_DEFAULTS.maxWidth);
    expect(widths.status).toBeLessThanOrEqual(COLUMN_FIT_DEFAULTS.maxWidth);
  });
});
