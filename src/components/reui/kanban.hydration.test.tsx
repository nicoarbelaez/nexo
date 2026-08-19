// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';

import {
  Kanban,
  KanbanColumnContent,
  KanbanItem,
} from '@/components/reui/kanban';

describe('Kanban DndContext id (INC-020)', () => {
  it('does not emit dnd-kit module-counter DndDescribedBy ids', () => {
    const { container } = render(
      <Kanban
        value={{ notes: [{ key: 'a' }] }}
        onValueChange={() => {}}
        getItemValue={(item: { key: string }) => item.key}
      >
        <KanbanColumnContent value="notes">
          <KanbanItem value="a">row</KanbanItem>
        </KanbanColumnContent>
      </Kanban>,
    );

    const described = container.querySelector('[aria-describedby]');
    expect(described).not.toBeNull();
    expect(described?.getAttribute('aria-describedby')).not.toMatch(
      /^DndDescribedBy-\d+$/,
    );
  });
});
