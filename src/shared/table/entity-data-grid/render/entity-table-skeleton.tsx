import { Skeleton } from '@/components/ui/skeleton';

/** ReUI `c-skeleton-5`: header + compact rows, full width of the inner card. */
export const ENTITY_TABLE_SKELETON_ROW_COUNT = 8;

export function EntityTableSkeleton() {
  return (
    <div
      className="flex w-full max-w-none flex-col gap-4 p-4"
      role="status"
      aria-label="Cargando listado"
    >
      <div className="flex gap-4 border-b pb-2">
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-20" />
      </div>
      {Array.from({ length: ENTITY_TABLE_SKELETON_ROW_COUNT }).map((_, index) => (
        <div key={index} className="flex gap-4">
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

export function EntityCardListSkeleton() {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label="Cargando listado">
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-20 w-full rounded-lg" />
      ))}
    </div>
  );
}
