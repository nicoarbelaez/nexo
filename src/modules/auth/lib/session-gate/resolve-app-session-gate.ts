import { AUTH_SIGN_IN_PATH } from '@/modules/auth/constants/auth';

/** Shared by (app)/layout — stale/missing session → sign-in. */
export function resolveAppSessionGate(
  session: { user: unknown } | null,
): { type: 'next' } | { type: 'redirect'; location: string } {
  if (!session) {
    return { type: 'redirect', location: AUTH_SIGN_IN_PATH };
  }

  return { type: 'next' };
}
