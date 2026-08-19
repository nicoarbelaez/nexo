'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { KanbanItem } from '@/components/reui/kanban';
import { cn } from '@/lib/utils';
import { FieldError } from '@/components/ui/field';
import {
  insertItemAfter,
  removeItem,
  sanitizeItemText,
} from '@/shared/forms/sortable-item-list/sortable-item-ops';
import { SortableItemRow } from '@/shared/forms/sortable-item-list/sortable-item-row';

type SortableListItem = { key: string; text: string };

type SortableItemListProps<T extends SortableListItem> = {
  items: T[];
  maxItems: number;
  maxChars: number;
  onChange: (items: T[]) => void;
  /** Key prefix for items created by this list (composer slots). UI-only. */
  keyPrefix?: string;
  placeholder?: string;
  itemAriaLabel?: (index: number) => string;
  renderLeadingIcon?: (item: T, index: number) => ReactNode;
  className?: string;
  itemClassName?: string;
  /** Per-item error message (e.g. from `errorMap.onSubmit.fields`). */
  getItemError?: (item: T, index: number) => string | undefined;
};

export function SortableItemList<T extends SortableListItem>({
  items,
  maxItems,
  maxChars,
  onChange,
  keyPrefix = 'item',
  placeholder = 'Agregar ítem…',
  itemAriaLabel = (index) => `Ítem ${index + 1}`,
  renderLeadingIcon,
  className,
  itemClassName,
  getItemError,
}: SortableItemListProps<T>) {
  const inputRefs = useRef(new Map<string, HTMLTextAreaElement>());
  const focusKeyRef = useRef<string | null>(null);

  // Runs after every commit that requested a focus target (new/previous row).
  useEffect(() => {
    if (!focusKeyRef.current) return;
    inputRefs.current.get(focusKeyRef.current)?.focus();
    focusKeyRef.current = null;
  }, [items]);

  const isComposer = (index: number) => index === items.length - 1 && items[index]?.text === '';

  function updateText(key: string, raw: string) {
    const text = sanitizeItemText(raw, maxChars);
    onChange(items.map((item) => (item.key === key ? { ...item, text } : item)));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>, index: number) {
    const item = items[index];
    if (!item) return;

    if (event.key === 'Enter') {
      event.preventDefault();
      const nextItem = items[index + 1];

      if (items.length >= maxItems) {
        // No room to create another slot — just hop to the last (still
        // empty) one instead of doing nothing.
        if (nextItem) inputRefs.current.get(nextItem.key)?.focus();
        return;
      }

      const next = insertItemAfter(items, index, maxItems, keyPrefix);
      focusKeyRef.current = next[index + 1]?.key ?? null;
      onChange(next);
      return;
    }

    if (event.key === 'Backspace' && item.text === '' && !isComposer(index)) {
      event.preventDefault();
      const next = removeItem(items, item.key, maxItems, keyPrefix);
      focusKeyRef.current = next[Math.max(index - 1, 0)]?.key ?? null;
      onChange(next);
    }
  }

  function deleteItem(key: string, index: number) {
    const next = removeItem(items, key, maxItems, keyPrefix);
    focusKeyRef.current = next[Math.max(index - 1, 0)]?.key ?? null;
    onChange(next);
  }

  return (
    <div className={cn('space-y-1', className)}>
      {items.map((item, index) => {
        const composer = isComposer(index);
        const error = getItemError?.(item, index);
        return (
          <KanbanItem
            key={item.key}
            value={item.key}
            disabled={composer ? { draggable: true, droppable: true } : false}
            // The composer (trailing empty) row must stay typeable — only
            // drag/drop are meant to be disabled for it, never general
            // interactivity. `KanbanItem` collapses the partial-disable
            // object to `Boolean(disabled) === true` internally and spreads
            // dnd-kit's resulting `aria-disabled` onto this wrapper, which
            // makes its child textarea unreachable by Tab and unclickable
            // via normal (non-forced) clicks — a real keyboard/mouse dead
            // end, not just a Playwright actionability quirk (verified with
            // a forced click: typing does work once the ARIA barrier is
            // bypassed). Overriding it back to "false" here, after
            // `KanbanItem`'s own props, restores normal interactivity while
            // `disabled.draggable`/`disabled.droppable` still keep the row
            // out of actual drag-and-drop.
            aria-disabled={composer ? 'false' : undefined}
          >
            <SortableItemRow
              ref={(node) => {
                if (node) inputRefs.current.set(item.key, node);
                else inputRefs.current.delete(item.key);
              }}
              text={item.text}
              placeholder={placeholder}
              ariaLabel={itemAriaLabel(index)}
              maxLength={maxChars}
              leadingIcon={renderLeadingIcon?.(item, index)}
              className={itemClassName}
              invalid={Boolean(error)}
              onChange={(text) => updateText(item.key, text)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onDelete={composer ? undefined : () => deleteItem(item.key, index)}
            />
            {error ? <FieldError errors={[{ message: error }]} className="ml-1" /> : null}
          </KanbanItem>
        );
      })}
    </div>
  );
}
