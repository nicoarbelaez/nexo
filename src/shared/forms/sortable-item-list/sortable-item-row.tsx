'use client';

import type { ReactNode } from 'react';
import { XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { SortableItemHandle } from '@/shared/forms/sortable-item-list/sortable-item-handle';
import {
  sortableItemDeleteClassName,
  sortableItemRowGapClassName,
} from '@/shared/forms/sortable-item-list/sortable-item-list-ui-classes';
import { MarkdownHighlightTextarea } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-textarea';

type SortableItemRowProps = {
  text: string;
  ariaLabel: string;
  placeholder?: string;
  editable?: boolean;
  maxLength?: number;
  /** Rendered verbatim, first child, no wrapper styling added. Omit for no icon. */
  leadingIcon?: ReactNode;
  onChange?: (text: string) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  /** Shown as a hover/focus "×" affordance; omitted for the trailing composer. */
  onDelete?: () => void;
  ref?: React.Ref<HTMLTextAreaElement>;
  className?: string;
  invalid?: boolean;
};

/** Single item row: shared between the editable list and the drag overlay. */
export function SortableItemRow({
  text,
  ariaLabel,
  placeholder,
  editable = true,
  maxLength,
  leadingIcon,
  onChange,
  onKeyDown,
  onDelete,
  ref,
  className,
  invalid,
}: SortableItemRowProps) {
  return (
    <div
      className={cn('group/sortable-item flex items-start', sortableItemRowGapClassName, className)}
    >
      {leadingIcon}
      <MarkdownHighlightTextarea
        ref={ref}
        asInput
        variant="ghost"
        value={text}
        maxLength={maxLength}
        placeholder={placeholder}
        readOnly={!editable}
        onChange={editable ? (event) => onChange?.(event.target.value) : undefined}
        onKeyDown={editable ? onKeyDown : undefined}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
      />
      {onDelete ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={sortableItemDeleteClassName}
          onClick={onDelete}
          aria-label={`Eliminar ${ariaLabel.toLowerCase()}`}
        >
          <XIcon className="size-3.5" aria-hidden />
        </Button>
      ) : null}
      <SortableItemHandle label="Reordenar ítem" />
    </div>
  );
}
