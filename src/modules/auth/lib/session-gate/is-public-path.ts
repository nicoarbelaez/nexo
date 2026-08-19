import { AUTH_SIGN_IN_PATH, AUTH_SIGN_UP_PATH } from '@/modules/auth/constants/auth';

export function isPublicPath(pathname: string): boolean {
  if (pathname === AUTH_SIGN_IN_PATH || pathname === AUTH_SIGN_UP_PATH) {
    return true;
  }

  if (pathname === '/api/health') {
    return true;
  }

  return pathname === '/api/auth' || pathname.startsWith('/api/auth/');
}

export function isApiPath(pathname: string): boolean {
  return pathname === '/api' || pathname.startsWith('/api/');
}

export function isAuthPagePath(pathname: string): boolean {
  return pathname === AUTH_SIGN_IN_PATH || pathname === AUTH_SIGN_UP_PATH;
}
