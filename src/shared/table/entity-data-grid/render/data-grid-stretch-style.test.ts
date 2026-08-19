import { describe, expect, it } from 'vitest';

import { dataGridStretchStyle } from '@/shared/table/entity-data-grid/render/data-grid-stretch-style';
import { shouldRevealDataGridTable } from '@/shared/table/entity-data-grid/render/should-reveal-data-grid-table';

describe('dataGridStretchStyle', () => {
  it('fills the card before autoSize instead of locking to column sum', () => {
    expect(dataGridStretchStyle(840)).toEqual({
      width: '100%',
      minWidth: 'calc(840px + var(--data-grid-fill-size, 0px))',
    });
  });
});

describe('shouldRevealDataGridTable', () => {
  it('keeps the table covered until autoSize has measured', () => {
    expect(shouldRevealDataGridTable({ isLoading: false, columnsSettled: false })).toBe(false);
    expect(shouldRevealDataGridTable({ isLoading: true, columnsSettled: true })).toBe(false);
    expect(shouldRevealDataGridTable({ isLoading: false, columnsSettled: true })).toBe(true);
  });
});
