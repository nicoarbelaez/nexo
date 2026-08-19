/**
 * Accepts same-origin relative paths (optional query/hash).
 * Rejects open-redirect vectors: protocol-relative, absolute, schemes.
 */
export function sanitizeCallbackUrl(raw: string | null | undefined): string | null {
  if (raw == null) {
    return null;
  }

  const value = raw.trim();
  if (!value) {
    return null;
  }

  if (!value.startsWith('/') || value.startsWith('//')) {
    return null;
  }

  if (value.includes('://') || value.includes('\\')) {
    return null;
  }

  if (/[\u0000-\u001F\u007F\s<>'"]/.test(value)) {
    return null;
  }

  if (!/^\/[\w\-._~!$&'()*+,;=:@%/?#]*$/i.test(value)) {
    return null;
  }

  return value;
}
