'use client';

import { DataGridContainer, useDataGrid } from '@/components/reui/data-grid/data-grid';
import { DataGridScrollArea } from '@/components/reui/data-grid/data-grid-scroll-area';
import { DataGridTable } from '@/components/reui/data-grid/data-grid-table';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { EntityTableSkeleton } from '@/shared/table/entity-data-grid/render/entity-table-skeleton';
import { shouldRevealDataGridTable } from '@/shared/table/entity-data-grid/render/should-reveal-data-grid-table';

type EntityDataGridTablePaneProps = {
  isLoading?: boolean;
  /** false when an ancestor already renders the surrounding card (avoids card-in-card). */
  nested?: boolean;
};

/**
 * Mounts the table so global column-fit can measure, but keeps it invisible
 * under the skeleton until widths have settled. Horizontal overflow uses the
 * DataGrid ScrollArea (same primitive family as `ui/scroll-area`).
 */
export function EntityDataGridTablePane({
  isLoading = false,
  nested = true,
}: EntityDataGridTablePaneProps) {
  const { columnsSettled } = useDataGrid();
  const reveal = shouldRevealDataGridTable({
    isLoading,
    columnsSettled: columnsSettled ?? false,
  });

  const content = (
    <>
      {reveal ? null : (
        <div className="bg-card absolute inset-0 z-10">
          <EntityTableSkeleton />
        </div>
      )}
      <div className={cn(!reveal && 'invisible')} aria-hidden={!reveal}>
        <DataGridContainer>
          <DataGridScrollArea orientation="both">
            <DataGridTable />
          </DataGridScrollArea>
        </DataGridContainer>
      </div>
    </>
  );

  if (!nested) {
    return <div className="relative min-w-0">{content}</div>;
  }

  return <Card className="relative min-w-0 p-0 shadow-xs">{content}</Card>;
}
