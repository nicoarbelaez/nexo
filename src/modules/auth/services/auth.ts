import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { admin } from 'better-auth/plugins/admin';

import { prisma } from '@/lib/prisma';
import { AUTH_APP_NAME } from '@/modules/auth/constants/auth';
import {
  authSecurityOptions,
  resolveTrustedOrigins,
} from '@/modules/auth/lib/security/auth-security-options';
import { redisSecondaryStorage } from '@/modules/auth/lib/redis-secondary-storage';
import { createUsernamePlugin } from '@/modules/auth/lib/username/username-plugin';
import { env } from '@/shared/config/env';

export const auth = betterAuth({
  appName: AUTH_APP_NAME,
  secret: env.betterAuthSecret,
  baseURL: env.betterAuthUrl,
  trustedOrigins: resolveTrustedOrigins(),
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  secondaryStorage: redisSecondaryStorage,
  emailAndPassword: authSecurityOptions.emailAndPassword,
  session: authSecurityOptions.session,
  rateLimit: authSecurityOptions.rateLimit,
  advanced: {
    cookiePrefix: authSecurityOptions.cookiePrefix,
    useSecureCookies: authSecurityOptions.useSecureCookies,
  },
  experimental: {
    joins: true,
  },
  plugins: [createUsernamePlugin(), admin(), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
