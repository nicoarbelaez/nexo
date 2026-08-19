import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';

import { AUTH_COOKIE_PREFIX } from '@/modules/auth/constants/auth';
import { resolveProxyAuthGuard } from '@/modules/auth/lib/session-gate/proxy-auth-guard';

export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request, {
    cookiePrefix: AUTH_COOKIE_PREFIX,
  });
  const { pathname, search } = request.nextUrl;
  const decision = resolveProxyAuthGuard({
    pathname,
    search,
    hasSessionCookie: Boolean(sessionCookie),
    callbackUrlParam: request.nextUrl.searchParams.get('callbackURL'),
  });

  if (decision.type === 'unauthorized') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (decision.type === 'redirect') {
    return NextResponse.redirect(new URL(decision.location, request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
