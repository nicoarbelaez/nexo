import { currentActor } from '@/lib/prisma/actor/actor-context';
import { MissingActorError } from '@/lib/prisma/actor/missing-actor-error';
import { prisma, rawPrisma } from '@/lib/prisma/prisma';

// Derived from the GUARDED client's `$transaction` signature (not
// `rawPrisma`'s) so every repository's `db: ActorTx = prisma` default
// parameter keeps typechecking. `withActor()` casts its raw `tx` to this
// type below — the two clients' interactive-transaction clients share the
// identical model/method surface at runtime; only Prisma's extension-typing
// machinery makes them structurally diverge for TypeScript (INC-027).
export type ActorTx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/**
 * Opens a transaction whose FIRST statement stamps the actor into the
 * transaction-local GUCs the audit triggers read (`app.user_id`, `app.ip`,
 * `app.user_agent`). Every mutating service path goes through this — there
 * is no second way to write to an audited table.
 *
 * `SET LOCAL app.user_id = $1` cannot be parameterized; `set_config(_, _,
 * true)` is the transaction-scoped, injection-safe equivalent (design §10.1).
 *
 * Opens on `rawPrisma` (unextended), not the guarded `prisma` singleton —
 * see `rawPrisma`'s doc comment in `prisma.ts` (INC-027).
 */
export async function withActor<T>(
  fn: (tx: ActorTx) => Promise<T>,
  options?: { timeout?: number },
): Promise<T> {
  const actor = currentActor();
  if (!actor) throw new MissingActorError();

  return rawPrisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT
        set_config('app.user_id',    ${actor.userId},          true),
        set_config('app.ip',         ${actor.ip ?? ''},        true),
        set_config('app.user_agent', ${actor.userAgent ?? ''}, true)`;
      return fn(tx as unknown as ActorTx);
    },
    { timeout: options?.timeout ?? 10_000, maxWait: 5_000 },
  );
}
