import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import type { DocumentItemCreateRow } from '@/modules/documents/lib/build-nested-document-data';

/** Persist a flat item tree in parent-before-child order. */
export async function createDocumentItemRows(
  db: ActorTx,
  documentId: string,
  itemRows: DocumentItemCreateRow[],
): Promise<void> {
  const idByIndex: string[] = [];
  for (const [index, row] of itemRows.entries()) {
    const created = await db.documentItem.create({
      data: {
        documentId,
        parentItemId:
          row.parentIndex == null ? null : idByIndex[row.parentIndex]!,
        position: row.position,
        name: row.name,
        description: row.description,
        quantity: row.quantity,
        unit: row.unit,
        unitPrice: row.unitPrice,
        discountRate: row.discountRate,
        taxRate: row.taxRate,
        taxAmount: row.taxAmount,
        lineSubtotal: row.lineSubtotal,
        lineTotal: row.lineTotal,
        withholdingRate: row.withholdingRate,
        icon: row.icon,
      },
    });
    idByIndex[index] = created.id;
  }
}
