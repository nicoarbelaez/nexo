/**
 * Resizable grids used to set `width: calc(totalSize + fill)`.
 * On SSR / first paint `fill` is 0, so the table is only the sum of
 * column `size` (e.g. 840px) and then jumps when column-fit runs.
 * Stretch to the card immediately; minWidth keeps horizontal ScrollArea.
 */
export function dataGridStretchStyle(totalSize: number) {
  return {
    width: '100%',
    minWidth: `calc(${totalSize}px + var(--data-grid-fill-size, 0px))`,
  } as const;
}
