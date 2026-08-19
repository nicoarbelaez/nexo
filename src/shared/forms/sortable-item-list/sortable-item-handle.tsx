'use client';

import { GripVerticalIcon } from 'lucide-react';

import { KanbanColumnHandle, KanbanItemHandle } from '@/components/reui/kanban';
import { sortableItemHandleClassName } from '@/shared/forms/sortable-item-list/sortable-item-list-ui-classes';

type SortableHandleProps = {
  label: string;
};

export function SortableColumnHandle({
  label,
  className,
}: SortableHandleProps & { className: string }) {
  return (
    <KanbanColumnHandle className={className}>
      <GripVerticalIcon className="size-3.5" aria-hidden />
      <span className="sr-only">{label}</span>
    </KanbanColumnHandle>
  );
}

export function SortableItemHandle({ label }: SortableHandleProps) {
  return (
    <KanbanItemHandle className={sortableItemHandleClassName}>
      <GripVerticalIcon className="size-3.5" aria-hidden />
      <span className="sr-only">{label}</span>
    </KanbanItemHandle>
  );
}
