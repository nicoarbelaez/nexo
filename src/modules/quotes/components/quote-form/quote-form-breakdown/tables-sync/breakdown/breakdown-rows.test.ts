import { beforeEach, describe, expect, it } from 'vitest';

import {
  emptyBreakdownParent,
  resetBreakdownKeySeqForTests,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';
import {
  addChildToParent,
  insertParentAfter,
  removeChildRow,
  removeParentRow,
  updateChildRow,
  updateParentRow,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-rows';

describe('breakdown-rows', () => {
  beforeEach(() => {
    resetBreakdownKeySeqForTests();
  });

  it('inserts parent after index and adds/removes children', () => {
    let rows = [emptyBreakdownParent({ name: 'P1' })];
    rows = insertParentAfter(rows, 0);
    expect(rows).toHaveLength(2);

    rows = addChildToParent(rows, rows[0]!.key);
    expect(rows[0]!.children).toHaveLength(1);

    const childKey = rows[0]!.children[0]!.key;
    rows = removeChildRow(rows, rows[0]!.key, childKey);
    expect(rows[0]!.children).toHaveLength(0);

    rows = removeParentRow(rows, rows[1]!.key);
    expect(rows).toHaveLength(1);
  });

  it('does not remove the last parent row', () => {
    const rows = [emptyBreakdownParent({ name: 'Only' })];
    const next = removeParentRow(rows, rows[0]!.key);
    expect(next).toEqual(rows);
  });

  it('patches a parent row by key, leaving others untouched', () => {
    const rows = [
      emptyBreakdownParent({ name: 'A' }),
      emptyBreakdownParent({ name: 'B' }),
    ];
    const next = updateParentRow(rows, rows[0]!.key, { name: 'A2' });
    expect(next[0]!.name).toBe('A2');
    expect(next[1]!.name).toBe('B');
  });

  it('patches a child row by parent+child key', () => {
    let rows = [emptyBreakdownParent({ name: 'P' })];
    rows = addChildToParent(rows, rows[0]!.key);
    const childKey = rows[0]!.children[0]!.key;

    const next = updateChildRow(rows, rows[0]!.key, childKey, {
      name: 'Child renamed',
    });
    expect(next[0]!.children[0]!.name).toBe('Child renamed');
  });
});
