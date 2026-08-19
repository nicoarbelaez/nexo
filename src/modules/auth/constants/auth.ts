export const AUTH_APP_NAME = 'Nexo';
export const AUTH_COOKIE_PREFIX = 'nexo';
export const AUTH_SIGN_IN_PATH = '/sign-in';
export const AUTH_SIGN_UP_PATH = '/sign-up';
export const AUTH_DASHBOARD_PATH = '/dashboard';
export const AUTH_PUBLIC_PATHS = [
  AUTH_SIGN_IN_PATH,
  AUTH_SIGN_UP_PATH,
  '/api/auth',
  '/api/health',
] as const;
