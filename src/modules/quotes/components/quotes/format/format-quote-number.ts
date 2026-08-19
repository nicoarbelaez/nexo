/**
 * Display document number with a leading hash, or a draft placeholder when
 * `number` is null — the spec's "number assigned only at issuance" means a
 * draft quote's number is always null, never `#null`.
 */
export function formatQuoteNumber(n: number | null): string {
  if (n == null) return 'Borrador';
  return `#${n}`;
}
