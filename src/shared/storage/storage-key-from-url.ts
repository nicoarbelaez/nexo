const PUBLIC_PREFIX = '/storage/';

/** Maps a public storage URL back to the object key. */
export function storageKeyFromPublicUrl(url: string): string | null {
  if (!url.startsWith(PUBLIC_PREFIX)) return null;
  return url.slice(PUBLIC_PREFIX.length);
}
