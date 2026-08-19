import { headers } from 'next/headers';

import type { ActorContext } from '@/lib/prisma/actor/actor-context';
import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import { requireApiSession } from '@/shared/auth/require-api-session';

export type ActorSession = {
  session: NonNullable<Awaited<ReturnType<typeof requireApiSession>>>;
  actor: ActorContext;
  run: <T>(fn: () => Promise<T>) => Promise<T>;
};

/**
 * Composes `requireApiSession()` + `runWithActorContext()` so every
 * mutating controller gets the actor frame `withActor()` requires for free,
 * instead of each one remembering to open one by hand. Returns `null` when
 * there is no session — the caller responds 401.
 */
export async function requireActorSession(): Promise<ActorSession | null> {
  const session = await requireApiSession();
  if (!session) return null;

  const requestHeaders = await headers();
  const actor: ActorContext = {
    userId: session.user.id,
    ip: requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || undefined,
    userAgent: requestHeaders.get('user-agent') ?? undefined,
  };

  return {
    session,
    actor,
    run: (fn) => runWithActorContext(actor, fn),
  };
}
