// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { Kanban, KanbanColumnContent } from '@/components/reui/kanban';
import { SortableItemList } from '@/shared/forms/sortable-item-list/sortable-item-list';

afterEach(() => {
  cleanup();
});

// INC-029: the trailing "composer" row (type here to add a new item) was
// rendered inside a `KanbanItem` whose partial drag/drop `disabled` object
// got collapsed to `aria-disabled="true"` on the wrapper — making the
// composer's own textarea unreachable by keyboard Tab and refused by
// Playwright's/real assistive-tech actionability checks, even though drag
// was the only thing that should have been disabled. This blocked adding
// ANY feature-card item through the UI, which in turn blocked creating a
// quote at all (the schema requires at least one non-empty feature group).
describe('SortableItemList composer row stays interactive (INC-029)', () => {
  it('does not mark the composer row aria-disabled', () => {
    render(
      <Kanban
        value={{ col: [{ key: 'item-1', text: '' }] }}
        onValueChange={() => {}}
        getItemValue={(item: { key: string }) => item.key}
      >
        <KanbanColumnContent value="col">
          <SortableItemList
            items={[{ key: 'item-1', text: '' }]}
            maxItems={7}
            maxChars={80}
            onChange={() => {}}
          />
        </KanbanColumnContent>
      </Kanban>,
    );

    const item = screen.getByRole('textbox', { name: 'Ítem 1' });
    expect(item.closest('[aria-disabled]')?.getAttribute('aria-disabled')).toBe('false');
  });
});
