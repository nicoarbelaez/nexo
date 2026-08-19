// @vitest-environment jsdom

import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

import { TooltipProvider } from '@/components/ui/tooltip';
import { BreakdownTable } from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-table';
import {
  addChildToParent,
  insertParentAfter,
  removeChildRow,
  removeParentRow,
  updateChildRow,
  updateParentRow,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-rows';
import {
  emptyBreakdownParent,
  type BreakdownLeafForm,
  type BreakdownParentForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';

afterEach(() => {
  cleanup();
});

function Harness({
  initialRows = [emptyBreakdownParent()],
}: {
  initialRows?: BreakdownParentForm[];
}) {
  const [rows, setRows] = useState(initialRows);
  return (
    <TooltipProvider>
      <BreakdownTable
        rows={rows}
        fieldErrors={{}}
        itemIndex={0}
        onRowsChange={setRows}
        onAddParent={() => setRows([...rows, emptyBreakdownParent()])}
        onAddChild={(parentKey) => setRows(addChildToParent(rows, parentKey))}
        onRemoveParent={(key) => setRows(removeParentRow(rows, key))}
        onRemoveChild={(parentKey, childKey) => setRows(removeChildRow(rows, parentKey, childKey))}
        onInsertParentAfter={(index) => setRows(insertParentAfter(rows, index))}
        onUpdateParent={(key, patch) => setRows(updateParentRow(rows, key, patch))}
        onUpdateChild={(parentKey, childKey, patch: Partial<BreakdownLeafForm>) =>
          setRows(updateChildRow(rows, parentKey, childKey, patch))
        }
      />
    </TooltipProvider>
  );
}

describe('breakdown table: hide delete on the last parent row', () => {
  it('hides Eliminar fila when there is a single parent, and shows it once there are two', async () => {
    render(<Harness />);

    expect(screen.queryByRole('button', { name: 'Eliminar fila' })).toBeNull();

    await act(async () => {
      screen.getByRole('button', { name: 'Agregar fila' }).click();
    });
    expect(screen.getAllByRole('button', { name: 'Eliminar fila' })).toHaveLength(2);

    await act(async () => {
      screen.getAllByRole('button', { name: 'Eliminar fila' })[0]!.click();
    });
    expect(screen.queryByRole('button', { name: 'Eliminar fila' })).toBeNull();
  });

  it('still shows Eliminar fila on a nested child when there is only one parent', async () => {
    render(<Harness />);

    await act(async () => {
      screen.getByRole('button', { name: 'Agregar subítem' }).click();
    });

    expect(screen.getAllByRole('button', { name: 'Eliminar fila' })).toHaveLength(1);
  });
});
