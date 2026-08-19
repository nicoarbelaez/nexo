/**
 * Fail fast when HMR/global Prisma singleton predates the Document model
 * (INC-008: /api/quotes 500 on document.findMany).
 */
export function assertDocumentDelegate(db: {
  document?: { findMany?: unknown } | null;
}): void {
  if (
    db.document == null ||
    typeof db.document.findMany !== 'function'
  ) {
    throw new Error(
      'Prisma client stale: missing document. Run `pnpm db:generate` and restart `pnpm dev`.',
    );
  }
}
