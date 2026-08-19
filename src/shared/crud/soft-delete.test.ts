import { describe, expect, it } from 'vitest';

import { isNotDeletedWhere, softDeleteData, softRestoreData } from '@/shared/crud/soft-delete';

describe('soft-delete helpers', () => {
  it('builds not-deleted filter', () => {
    expect(isNotDeletedWhere()).toEqual({ deletedAt: null });
  });

  it('builds soft-delete stamp', () => {
    const at = new Date('2026-08-10T12:00:00.000Z');
    expect(softDeleteData({ at })).toEqual({
      deletedAt: at,
    });
  });

  it('builds restore stamp clearing tombstone', () => {
    expect(softRestoreData()).toEqual({
      deletedAt: null,
    });
  });
});
