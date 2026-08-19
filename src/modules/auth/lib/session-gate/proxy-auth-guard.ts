import { AUTH_DASHBOARD_PATH, AUTH_SIGN_IN_PATH } from '@/modules/auth/constants/auth';
import {
  isApiPath,
  isAuthPagePath,
  isPublicPath,
} from '@/modules/auth/lib/session-gate/is-public-path';
import { sanitizeCallbackUrl } from '@/modules/auth/lib/callback-url/sanitize-callback-url';

export type ProxyAuthDecision =
  { type: 'next' } | { type: 'redirect'; location: string } | { type: 'unauthorized' };

type ResolveProxyAuthGuardInput = {
  pathname: string;
  search: string;
  hasSessionCookie: boolean;
  callbackUrlParam?: string | null;
};

function buildSignInRedirect(pathname: string, search: string): string {
  const returnPath = `${pathname}${search}`;
  return `${AUTH_SIGN_IN_PATH}?callbackURL=${encodeURIComponent(returnPath)}`;
}

function resolveAuthenticatedDestination(callbackUrlParam?: string | null): string {
  return sanitizeCallbackUrl(callbackUrlParam) ?? AUTH_DASHBOARD_PATH;
}

export function resolveProxyAuthGuard(input: ResolveProxyAuthGuardInput): ProxyAuthDecision {
  const { pathname, search, hasSessionCookie, callbackUrlParam } = input;

  if (isPublicPath(pathname)) {
    if (hasSessionCookie && isAuthPagePath(pathname)) {
      return {
        type: 'redirect',
        location: resolveAuthenticatedDestination(callbackUrlParam),
      };
    }

    return { type: 'next' };
  }

  if (!hasSessionCookie) {
    if (isApiPath(pathname)) {
      return { type: 'unauthorized' };
    }

    return {
      type: 'redirect',
      location: buildSignInRedirect(pathname, search),
    };
  }

  return { type: 'next' };
}
