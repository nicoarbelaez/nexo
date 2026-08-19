const LIST_DATE_FORMATTER = new Intl.DateTimeFormat('es-CO', {
  // Numeric (`14/08/2026`) rather than spelled out: it stays narrow in a
  // column and lines up under `tabular-nums`.
  dateStyle: 'medium',
  // Dates in a list are calendar facts, not moments: rendering them in the
  // reader's timezone would slide an early-morning UTC row to the day before.
  timeZone: 'UTC',
});

/** Shared date cell rendering. Never shows "Invalid Date" to a user. */
export function formatListDate(value: string | null | undefined): string {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return LIST_DATE_FORMATTER.format(date);
}
