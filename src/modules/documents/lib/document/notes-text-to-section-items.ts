/**
 * Pure mirror of the M2 backfill migration SQL mapping
 * (prisma/migrations/*_backfill_document_notes_to_section/migration.sql):
 * trim, empty -> no item, no icon assigned.
 */
export function notesTextToSectionItems(
  notes: string | null,
): Array<{ icon: null; text: string }> {
  if (!notes) return [];
  const trimmed = notes.trim();
  if (trimmed === '') return [];
  return [{ icon: null, text: trimmed }];
}
