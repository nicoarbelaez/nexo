import { AUTH_DASHBOARD_PATH } from '@/modules/auth/constants/auth';
import { sanitizeCallbackUrl } from '@/modules/auth/lib/callback-url/sanitize-callback-url';

export function resolveAuthCallbackUrl(raw: string | null | undefined): string {
  return sanitizeCallbackUrl(raw) ?? AUTH_DASHBOARD_PATH;
}

export function buildAuthHref(path: string, callbackURL: string): string {
  if (callbackURL === AUTH_DASHBOARD_PATH) {
    return path;
  }

  return `${path}?callbackURL=${encodeURIComponent(callbackURL)}`;
}
