import type { QuoteFormItem } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import {
  createBreakdownKey,
  emptyBreakdownLeaf,
  emptyBreakdownParent,
  emptyBreakdownTable,
  MAX_BREAKDOWN_CHILD_ROWS,
  MAX_BREAKDOWN_PARENT_ROWS,
  MAX_BREAKDOWN_TABLES,
  type BreakdownLeafForm,
  type BreakdownParentForm,
  type BreakdownTableForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';

function leafToPersist(leaf: BreakdownLeafForm): QuoteFormItem {
  return {
    name: leaf.name.trim(),
    quantity: Number(leaf.quantity) || 0,
    unitPrice: Number(leaf.unitPrice) || 0,
    taxRate: Number(leaf.taxRate) || 0,
    discountRate:
      leaf.discountRate == null || leaf.discountRate === ('' as never)
        ? null
        : Number(leaf.discountRate),
    children: undefined,
  };
}

function isRowUntouched(row: BreakdownParentForm): boolean {
  const defaults = emptyBreakdownParent();
  return (
    row.name.trim().length === 0 &&
    row.quantity === defaults.quantity &&
    row.unitPrice === defaults.unitPrice &&
    row.discountRate === defaults.discountRate
  );
}

function isLeafUntouched(leaf: BreakdownLeafForm): boolean {
  const defaults = emptyBreakdownLeaf();
  return (
    leaf.name.trim().length === 0 &&
    leaf.quantity === defaults.quantity &&
    leaf.unitPrice === defaults.unitPrice &&
    leaf.discountRate === defaults.discountRate
  );
}

function parentToPersist(row: BreakdownParentForm): QuoteFormItem | null {
  const name = row.name.trim();
  const children = row.children
    .filter((child) => !isLeafUntouched(child))
    .map(leafToPersist)
    .slice(0, MAX_BREAKDOWN_CHILD_ROWS);

  if (children.length > 0) {
    return {
      name,
      quantity: 1,
      unitPrice: 0,
      taxRate: 0,
      discountRate: null,
      children,
    };
  }

  if (isRowUntouched(row)) return null;
  return leafToPersist(row);
}

/**
 * "min 1 item per table": when every row in `rows` is untouched (all
 * filtered out), keep ALL of them anyway instead of collapsing to just the
 * first — each visible empty row gets its own `name` required-check
 * ("El concepto es obligatorio") instead of every untouched row after the
 * first silently vanishing from the payload.
 */
function persistedRows(rows: BreakdownParentForm[]): QuoteFormItem[] {
  const sliced = rows.slice(0, MAX_BREAKDOWN_PARENT_ROWS);
  const persisted = sliced
    .map(parentToPersist)
    .filter((row): row is QuoteFormItem => row != null);
  if (persisted.length === 0 && sliced.length > 0) {
    return sliced.map((row) => leafToPersist(row));
  }
  return persisted;
}

function tableRows(table: BreakdownTableForm): QuoteFormItem[] {
  return persistedRows(table.rows);
}

/** Whether `table` survives `tablesToItems`'s virgin-table skip. */
export function tableProducesItem(table: BreakdownTableForm): boolean {
  return !(
    tableRows(table).length === 0 &&
    !table.title.trim() &&
    !table.icon &&
    !table.description.trim()
  );
}

/**
 * Local table index → its index in `tablesToItems`'s output (skips virgin
 * tables). `null` when this table itself won't produce an item.
 */
export function breakdownItemSubmitIndex(
  tables: BreakdownTableForm[],
  tableIndex: number,
): number | null {
  const target = tables[tableIndex];
  if (!target || !tableProducesItem(target)) return null;
  let index = 0;
  for (let i = 0; i < tableIndex; i++) {
    if (tableProducesItem(tables[i]!)) index++;
  }
  return index;
}

/**
 * Local row index (within one table) → its index among that table's
 * persisted children (skips untouched rows). `null` when this row itself
 * won't be persisted. Mirrors `persistedRows`'s "min 1 item" fallback: when
 * every row is untouched, all of them map 1:1 to the same submit index.
 */
export function breakdownRowSubmitIndex(
  rows: BreakdownParentForm[],
  rowIndex: number,
): number | null {
  const target = rows[rowIndex];
  if (!target) return null;

  const anyTouched = rows.some((row) => parentToPersist(row) != null);
  if (!anyTouched) {
    return rowIndex;
  }

  if (parentToPersist(target) == null) return null;
  let index = 0;
  for (let i = 0; i < rowIndex; i++) {
    if (parentToPersist(rows[i]!) != null) index++;
  }
  return index;
}

/**
 * Local leaf index (within one parent row's children) → its index among
 * that row's persisted children (skips untouched leaves). `null` when this
 * leaf itself won't be persisted.
 */
export function breakdownLeafSubmitIndex(
  children: BreakdownLeafForm[],
  leafIndex: number,
): number | null {
  const target = children[leafIndex];
  if (!target || isLeafUntouched(target)) return null;
  let index = 0;
  for (let i = 0; i < leafIndex; i++) {
    if (!isLeafUntouched(children[i]!)) index++;
  }
  return index;
}

/**
 * UI tables → nested QuoteFormItem tree (group roots with children).
 * Empty composers / blank names are stripped.
 */
export function tablesToItems(tables: BreakdownTableForm[]): QuoteFormItem[] {
  const items: QuoteFormItem[] = [];

  for (const table of tables.slice(0, MAX_BREAKDOWN_TABLES)) {
    const rows = tableRows(table);

    if (!tableProducesItem(table)) {
      continue;
    }

    items.push({
      name: table.title.trim(),
      quantity: 1,
      unitPrice: 0,
      taxRate: 0,
      discountRate: null,
      icon: table.icon || undefined,
      description: table.description.trim() || undefined,
      children: rows,
    });
  }

  return items.length > 0
    ? items
    : [
        {
          name: '',
          quantity: 1,
          unitPrice: 0,
          taxRate: 19,
          discountRate: null,
        },
      ];
}

function itemToLeaf(item: QuoteFormItem): BreakdownLeafForm {
  return emptyBreakdownLeaf({
    key: createBreakdownKey('leaf'),
    name: item.name,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    taxRate: item.taxRate,
    discountRate: item.discountRate,
  });
}

function itemToParent(item: QuoteFormItem): BreakdownParentForm {
  const children = (item.children ?? []).map(itemToLeaf);
  return emptyBreakdownParent({
    key: createBreakdownKey('parent'),
    name: item.name,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    taxRate: item.taxRate,
    discountRate: item.discountRate,
    children,
  });
}

/**
 * Nested (or legacy flat) items → UI tables.
 * Flat legacy list becomes one untitled table of parent-only rows.
 */
export function itemsToTables(items: QuoteFormItem[]): BreakdownTableForm[] {
  if (items.length === 0) {
    return [emptyBreakdownTable()];
  }

  const looksGrouped = items.some(
    (item) => (item.children?.length ?? 0) > 0 || Boolean(item.icon),
  );

  if (!looksGrouped) {
    return [
      emptyBreakdownTable({
        rows: items.map((item) =>
          emptyBreakdownParent({
            key: createBreakdownKey('parent'),
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            taxRate: item.taxRate,
            discountRate: item.discountRate,
            children: [],
          }),
        ),
      }),
    ];
  }

  return items.slice(0, MAX_BREAKDOWN_TABLES).map((group) =>
    emptyBreakdownTable({
      key: createBreakdownKey('table'),
      icon: group.icon ?? '',
      title: group.name,
      description: group.description ?? '',
      rows:
        (group.children?.length ?? 0) > 0
          ? group.children!.slice(0, MAX_BREAKDOWN_PARENT_ROWS).map(itemToParent)
          : [itemToParent(group)],
    }),
  );
}
