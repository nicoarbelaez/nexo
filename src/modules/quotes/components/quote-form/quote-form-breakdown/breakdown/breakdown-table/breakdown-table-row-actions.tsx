'use client';

import { PlusIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type {
  BreakdownFlatRow,
  BreakdownTableMeta,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-flat-rows';
import { MIN_BREAKDOWN_PARENT_ROWS } from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';

type BreakdownTableRowActionsProps = {
  item: BreakdownFlatRow;
  meta: BreakdownTableMeta;
};

export function BreakdownTableRowActions({
  item,
  meta,
}: BreakdownTableRowActionsProps) {
  const canRemoveParent =
    item.depth === 0 && meta.getRows().length > MIN_BREAKDOWN_PARENT_ROWS;
  const canRemoveChild = item.depth === 1 && Boolean(item.parentKey);
  const canRemove = canRemoveParent || canRemoveChild;

  return (
    <div className="flex items-center justify-end gap-0.5">
      {item.depth === 0 ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Agregar subítem"
          onClick={() => meta.onAddChild(item.key)}
        >
          <PlusIcon />
        </Button>
      ) : null}
      {canRemove ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Eliminar fila"
          className="text-muted-foreground hover:text-destructive"
          onClick={() => {
            if (item.depth === 0) meta.onRemoveParent(item.key);
            else if (item.parentKey)
              meta.onRemoveChild(item.parentKey, item.key);
          }}
        >
          <Trash2Icon />
        </Button>
      ) : null}
    </div>
  );
}
