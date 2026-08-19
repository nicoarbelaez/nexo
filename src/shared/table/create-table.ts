import { createTableHook, type RowData } from '@tanstack/react-table';

import { dataGridFeatures, type DataGridFeatures } from '@/components/reui/data-grid/data-grid';

/**
 * Shared table features baseline (v9 opt-in features).
 *
 * There is exactly ONE feature bundle in the app and it is ReUI's
 * `dataGridFeatures`: the DataGrid components are typed against that concrete
 * bundle, and TanStack v9 makes `TFeatures` invariant, so a parallel bundle
 * declared here would not be assignable to them. Need another feature? Add it
 * upstream in `data-grid.tsx` — don't fork the bundle (AGENTS.md §1g).
 */
export const appTableFeatures = dataGridFeatures;

export type AppTableFeatures = DataGridFeatures;

export const { useAppTable, createAppColumnHelper } = createTableHook({
  features: appTableFeatures,
});

export type AppRowData = RowData;
