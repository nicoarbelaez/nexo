import { PrismaClient } from '@/generated/prisma';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

import { requireActorExtension } from '@/lib/prisma/actor/require-actor-extension';
import { assertPrismaDelegates, missingPrismaDelegates } from '@/lib/prisma/prisma-delegates';
import { env } from '@/shared/config/env';

function createBasePrismaClient(): PrismaClient {
  const pool = new Pool({ connectionString: env.databaseUrl });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

type GuardedPrismaClient = ReturnType<typeof extendWithActorGuard>;

function extendWithActorGuard(base: PrismaClient) {
  return base.$extends(requireActorExtension());
}

const globalForPrisma = globalThis as unknown as {
  prismaBase: PrismaClient | undefined;
  prismaGuarded: GuardedPrismaClient | undefined;
};

function resolvePrismaClients(): {
  base: PrismaClient;
  guarded: GuardedPrismaClient;
} {
  const existingGuarded = globalForPrisma.prismaGuarded;
  if (existingGuarded && missingPrismaDelegates(existingGuarded as never).length > 0) {
    // Drop HMR/global singleton from before the latest generate (INC-008).
    void globalForPrisma.prismaBase?.$disconnect().catch(() => undefined);
    globalForPrisma.prismaBase = undefined;
    globalForPrisma.prismaGuarded = undefined;
  }

  const base = globalForPrisma.prismaBase ?? createBasePrismaClient();
  const guarded = globalForPrisma.prismaGuarded ?? extendWithActorGuard(base);
  assertPrismaDelegates(guarded as never);

  if (!env.isProd) {
    globalForPrisma.prismaBase = base;
    globalForPrisma.prismaGuarded = guarded;
  }

  return { base, guarded };
}

const { base, guarded } = resolvePrismaClients();

/**
 * Guarded singleton for ambient (non-transactional) use across the app.
 * Any audited write issued directly on this client without going through
 * `withActor()` throws `MissingActorError` (INC-027).
 *
 * `withActor()` does NOT open its transactions on this client — see
 * `rawPrisma` below for why.
 */
export const prisma = guarded;

/**
 * Unextended client. `withActor()` derives its `tx` from THIS client so
 * every operation inside an actor-scoped transaction skips the Node-level
 * actor guard entirely.
 *
 * Why: the guard's `$allOperations` interceptor reads the actor from
 * `AsyncLocalStorage`, and that propagates reliably across the FIRST
 * awaited query in a transaction but was observed to silently lose the
 * store after a SECOND sequential query inside the same interactive
 * transaction, specifically under Next.js/Turbopack dev — never under
 * Vitest (INC-027). Guarding `tx` writes on that ALS read is therefore
 * unsound. The actual, ALS-independent source of truth for audit
 * attribution inside a transaction is the Postgres-side
 * `SET LOCAL app.user_id` (`withActor()`'s first statement, a real
 * transaction-scoped session GUC) that the audit triggers read — so
 * `tx` operations don't need a second, Node-level check at all.
 */
export const rawPrisma = base;
