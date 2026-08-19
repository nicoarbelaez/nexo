import { describe, expect, it } from 'vitest';

import {
  sortableItemDeleteClassName,
  sortableItemHandleClassName,
  sortableItemRowGapClassName,
} from '@/shared/forms/sortable-item-list/sortable-item-list-ui-classes';

describe('sortable item list UI classes', () => {
  it('shares one visible gap token for every ghost-control row', () => {
    expect(sortableItemRowGapClassName).toBe('gap-2');
  });

  it('scopes item handle hover to the row only at icon-sm density', () => {
    expect(sortableItemHandleClassName).toContain('size-7');
    expect(sortableItemHandleClassName).toContain('group-hover/sortable-item:opacity-100');
    expect(sortableItemHandleClassName).not.toContain('feature-card');
  });

  it('scopes item delete hover to the row only, styled as a destructive hint', () => {
    expect(sortableItemDeleteClassName).toContain('group-hover/sortable-item:opacity-100');
    expect(sortableItemDeleteClassName).toContain('hover:text-destructive');
  });
});
