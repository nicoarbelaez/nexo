/**
 * Global column-fit policy for EntityDataGrid / ReUI DataGrid.
 *
 * Distributes leftover card width across all visible columns in proportion to
 * their preferred size, clamped by a shared min/max so no column collapses or
 * swallows the row. When preferred widths exceed the card, keep preferred and
 * let the horizontal ScrollArea handle overflow.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/table-layout
 */

export const COLUMN_FIT_DEFAULTS = {
  minWidth: 96,
  maxWidth: 420,
} as const;

export type ColumnFitInput = {
  id: string;
  preferred: number;
  min?: number;
  max?: number;
};

export type ColumnBounds = {
  preferred: number;
  min: number;
  max: number;
};

export function resolveColumnBounds(
  preferred: number,
  overrides?: { min?: number; max?: number },
): ColumnBounds {
  const preferredSafe = Math.max(1, Math.round(preferred));
  const min = Math.max(
    COLUMN_FIT_DEFAULTS.minWidth,
    overrides?.min ?? Math.round(preferredSafe * 0.75),
  );
  const max = Math.min(
    COLUMN_FIT_DEFAULTS.maxWidth,
    overrides?.max ?? Math.max(preferredSafe, Math.round(preferredSafe * 1.75)),
  );
  const safeMax = Math.max(min, max);
  const safeMin = Math.min(min, safeMax);

  return {
    preferred: Math.min(safeMax, Math.max(safeMin, preferredSafe)),
    min: safeMin,
    max: safeMax,
  };
}

export function distributeColumnWidths(
  containerWidth: number,
  columns: ColumnFitInput[],
): { widths: Record<string, number>; overflows: boolean } {
  if (columns.length === 0) {
    return { widths: {}, overflows: false };
  }

  const resolved = columns.map((column) => ({
    id: column.id,
    ...resolveColumnBounds(column.preferred, {
      min: column.min,
      max: column.max,
    }),
  }));

  const preferredTotal = resolved.reduce((sum, column) => sum + column.preferred, 0);

  if (containerWidth <= 0 || preferredTotal >= containerWidth) {
    return {
      widths: Object.fromEntries(resolved.map((column) => [column.id, column.preferred])),
      overflows: true,
    };
  }

  const widths: Record<string, number> = Object.fromEntries(
    resolved.map((column) => [column.id, column.preferred]),
  );
  let free = containerWidth - preferredTotal;
  let expandable = resolved.filter((column) => (widths[column.id] ?? 0) < column.max);

  while (free > 0.5 && expandable.length > 0) {
    const weightSum = expandable.reduce((sum, column) => sum + column.preferred, 0);
    let used = 0;
    const stillExpandable = [];

    for (const column of expandable) {
      const share = (column.preferred / weightSum) * free;
      const room = column.max - (widths[column.id] ?? 0);
      const add = Math.min(room, share);
      widths[column.id] = (widths[column.id] ?? 0) + add;
      used += add;
      if ((widths[column.id] ?? 0) < column.max - 0.5) {
        stillExpandable.push(column);
      }
    }

    if (used < 0.5) break;
    free -= used;
    expandable = stillExpandable;
  }

  const rounded: Record<string, number> = {};
  let allocated = 0;
  for (let index = 0; index < resolved.length; index += 1) {
    const column = resolved[index]!;
    if (index === resolved.length - 1) {
      const remainder = Math.round(containerWidth - allocated);
      rounded[column.id] = Math.min(column.max, Math.max(column.min, remainder));
    } else {
      rounded[column.id] = Math.round(widths[column.id] ?? column.preferred);
      allocated += rounded[column.id]!;
    }
  }

  const total = Object.values(rounded).reduce((sum, value) => sum + value, 0);
  return {
    widths: rounded,
    overflows: total > containerWidth + 1,
  };
}
