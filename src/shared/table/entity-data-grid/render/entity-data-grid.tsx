'use client';

import type { ReactNode } from 'react';
import { Settings2Icon } from 'lucide-react';

import {
  DataGrid,
  type DataGridTableInstance,
  useDataGrid,
} from '@/components/reui/data-grid/data-grid';
import { DataGridColumnVisibility } from '@/components/reui/data-grid/data-grid-column-visibility';
import { DataGridPagination } from '@/components/reui/data-grid/data-grid-pagination';
import { Frame, FrameFooter, FrameHeader } from '@/components/reui/frame';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { EntityDataGridTablePane } from '@/shared/table/entity-data-grid/render/entity-data-grid-table-pane';
import { EntityCardListSkeleton } from '@/shared/table/entity-data-grid/render/entity-table-skeleton';

const PAGINATION_LABELS = {
  info: '{from} - {to} de {count}',
  rowsPerPageLabel: 'Filas por página',
  previousPageLabel: 'Ir a la página anterior',
  nextPageLabel: 'Ir a la página siguiente',
} as const;

function GridColumnSettings() {
  const { table } = useDataGrid();

  return (
    <DataGridColumnVisibility
      table={table}
      trigger={
        <Button
          type="button"
          variant="outline"
          className="hidden md:inline-flex"
          aria-label="Columnas"
        >
          <Settings2Icon className="size-4" aria-hidden />
          Columnas
        </Button>
      }
    />
  );
}

type EntityDataGridProps<TData extends object> = {
  table: DataGridTableInstance<TData>;
  recordCount: number;
  isLoading?: boolean;
  tabs?: ReactNode;
  toolbar?: ReactNode;
  createAction?: ReactNode;
  mobileView: ReactNode;
  emptyMessage?: ReactNode;
  /** false when the desktop table should not sit in its own nested card. */
  tableNested?: boolean;
};

export function EntityDataGrid<TData extends object>({
  table,
  recordCount,
  isLoading,
  tabs,
  toolbar,
  createAction,
  mobileView,
  emptyMessage = 'No hay resultados.',
  tableNested = true,
}: EntityDataGridProps<TData>) {
  return (
    <DataGrid
      table={table}
      recordCount={recordCount}
      isLoading={false}
      emptyMessage={emptyMessage}
      tableLayout={{
        dense: true,
        rowBorder: true,
        headerBorder: true,
        headerSticky: true,
        headerBackground: false,
        columnsVisibility: true,
        columnsResizable: true,
      }}
      tableClassNames={{
        headerSticky: 'sticky top-0 z-40 bg-muted/90',
      }}
    >
      <Frame dense className={cn('bg-card w-full')}>
        <FrameHeader className={cn('gap-0 p-0')}>
          {tabs ? (
            <>
              <div className="px-5 pt-3">{tabs}</div>
              <Separator />
            </>
          ) : null}
          <div className="flex min-w-0 flex-col gap-3 px-5 py-3 lg:flex-row lg:items-start lg:justify-between">
            <div className="w-full min-w-0 flex-1">{toolbar}</div>
            <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center lg:w-auto lg:justify-end">
              <GridColumnSettings />
              <div className="w-full *:w-full sm:w-auto sm:*:w-auto">{createAction}</div>
            </div>
          </div>
        </FrameHeader>

        <div className="px-0.75">
          <div className="p-3 md:hidden">{isLoading ? <EntityCardListSkeleton /> : mobileView}</div>
          <div className="hidden md:block">
            <EntityDataGridTablePane isLoading={isLoading} nested={tableNested} />
          </div>
        </div>

        <FrameFooter className={cn('px-5 py-3')}>
          {isLoading ? (
            <div className="flex w-full items-center justify-between gap-2">
              <p className="text-muted-foreground text-sm">Filas por página</p>
              <Skeleton className="h-4 w-32" />
            </div>
          ) : (
            <DataGridPagination {...PAGINATION_LABELS} />
          )}
        </FrameFooter>
      </Frame>
    </DataGrid>
  );
}
