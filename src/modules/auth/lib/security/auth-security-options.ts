import { AUTH_COOKIE_PREFIX } from '@/modules/auth/constants/auth';
import { env } from '@/shared/config/env';

/** Pure security options shared by Better Auth wiring — unit-testable. */
export const authSecurityOptions = {
  cookiePrefix: AUTH_COOKIE_PREFIX,
  useSecureCookies: env.isProd,
  trustedOriginsFallback: [env.betterAuthUrl] as const,
  disableCSRFCheck: false as const,
  rateLimit: {
    enabled: true as const,
    window: 60,
    max: 100,
    storage: 'secondary-storage' as const,
    customRules: {
      '/sign-in/email': { window: 60, max: 5 },
      '/sign-in/username': { window: 60, max: 5 },
      '/sign-up/email': { window: 60, max: 3 },
      '/is-username-available': { window: 60, max: 20 },
    },
  },
  session: {
    storeSessionInDatabase: true as const,
    cookieCache: {
      enabled: true as const,
      maxAge: 5 * 60,
      strategy: 'compact' as const,
    },
  },
  emailAndPassword: {
    enabled: true as const,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
} as const;

export function resolveTrustedOrigins(
  envValue = process.env.BETTER_AUTH_TRUSTED_ORIGINS,
): string[] {
  const fromEnv = envValue
    ?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (fromEnv && fromEnv.length > 0) {
    return fromEnv;
  }

  return [...authSecurityOptions.trustedOriginsFallback];
}
