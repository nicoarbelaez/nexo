'use client';

import { Trash2Icon } from 'lucide-react';

import {
  Frame,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from '@/components/reui/frame';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { FormCardHeader } from '@/shared/forms/card-header/form-card-header';
import { BreakdownTable } from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-table';
import {
  emptyBreakdownParent,
  type BreakdownLeafForm,
  type BreakdownParentForm,
  type BreakdownTableForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';
import {
  addChildToParent,
  insertParentAfter,
  removeChildRow,
  removeParentRow,
  updateChildRow,
  updateParentRow,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-rows';

type BreakdownCardProps = {
  table: BreakdownTableForm;
  onChange: (table: BreakdownTableForm) => void;
  /** Omitted when this is the last remaining table (minimum 1). */
  onRemove?: () => void;
  /** `errorMap.onSubmit.fields`, read once by the section and passed down. */
  fieldErrors: Record<string, string>;
  /** This table's index in the validated `items` array, or `null` if it won't submit. */
  itemIndex: number | null;
};

export function BreakdownCard({
  table,
  onChange,
  onRemove,
  fieldErrors,
  itemIndex,
}: BreakdownCardProps) {
  function setRows(rows: BreakdownParentForm[]) {
    onChange({ ...table, rows });
  }

  const titleError =
    itemIndex != null ? fieldErrors[`items[${itemIndex}].name`] : undefined;

  return (
    <Frame spacing="sm" stacked className="w-full">
      <FrameHeader>
        <FormCardHeader
          icon={table.icon}
          title={table.title}
          onIconChange={(icon) => onChange({ ...table, icon })}
          onTitleChange={(title) => onChange({ ...table, title })}
          titleAriaLabel="Título del desglose"
          titleInvalid={Boolean(titleError)}
          actions={
            onRemove ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={onRemove}
                      aria-label="Eliminar tabla"
                    >
                      <Trash2Icon />
                    </Button>
                  }
                />
                <TooltipContent>Eliminar tabla</TooltipContent>
              </Tooltip>
            ) : null
          }
        />
        {titleError ? <FieldError errors={[{ message: titleError }]} /> : null}
      </FrameHeader>
      <FramePanel className="w-full overflow-visible p-0">
        <BreakdownTable
          rows={table.rows}
          fieldErrors={fieldErrors}
          itemIndex={itemIndex}
          onRowsChange={setRows}
          onAddParent={() => setRows([...table.rows, emptyBreakdownParent()])}
          onAddChild={(parentKey) =>
            setRows(addChildToParent(table.rows, parentKey))
          }
          onRemoveParent={(key) => setRows(removeParentRow(table.rows, key))}
          onRemoveChild={(parentKey, childKey) =>
            setRows(removeChildRow(table.rows, parentKey, childKey))
          }
          onInsertParentAfter={(index) =>
            setRows(insertParentAfter(table.rows, index))
          }
          onUpdateParent={(key, patch) =>
            setRows(updateParentRow(table.rows, key, patch))
          }
          onUpdateChild={(parentKey, childKey, patch: Partial<BreakdownLeafForm>) =>
            setRows(updateChildRow(table.rows, parentKey, childKey, patch))
          }
        />
      </FramePanel>
      <FrameFooter>
        <Input
          variant="ghost"
          placeholder="Descripción de la tabla (opcional)"
          value={table.description}
          onChange={(event) =>
            onChange({ ...table, description: event.target.value })
          }
          maxLength={2000}
          aria-label="Descripción del desglose"
        />
      </FrameFooter>
    </Frame>
  );
}
