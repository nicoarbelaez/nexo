/**
 * Detects a PrismaClient singleton created before a schema migration
 * (e.g. Document added) — `globalThis.prisma` keeps the old instance without
 * the new delegates until process restart.
 */
export const REQUIRED_PRISMA_DELEGATES = ['user', 'client', 'document'] as const;

export type PrismaDelegateHost = Record<string, unknown>;

export function missingPrismaDelegates(client: PrismaDelegateHost): string[] {
  return REQUIRED_PRISMA_DELEGATES.filter((name) => {
    const delegate = client[name];
    return delegate == null || typeof delegate !== 'object';
  });
}

export function assertPrismaDelegates(client: PrismaDelegateHost): void {
  const missing = missingPrismaDelegates(client);
  if (missing.length === 0) return;
  throw new Error(
    `Prisma client stale: missing ${missing.join(', ')}. ` +
      'Run `pnpm db:generate` and restart `pnpm dev` after schema changes.',
  );
}
