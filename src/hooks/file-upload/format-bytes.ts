const BYTE_UNITS = [
  'Bytes',
  'KB',
  'MB',
  'GB',
  'TB',
  'PB',
  'EB',
  'ZB',
  'YB',
] as const;

/** Human-readable byte size (e.g. `2 MB`). */
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';

  const base = 1024;
  const precision = decimals < 0 ? 0 : decimals;
  const unitIndex = Math.floor(Math.log(bytes) / Math.log(base));
  const unit = BYTE_UNITS[unitIndex] ?? 'Bytes';
  const value = Number.parseFloat(
    (bytes / base ** unitIndex).toFixed(precision),
  );

  return `${value} ${unit}`;
}
