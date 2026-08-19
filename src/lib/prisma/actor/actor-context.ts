import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * Request-scoped actor identity. Set once per request by
 * `runWithActorContext()` (called right after `requireApiSession()`
 * resolves the session), read by `withActor()` when opening a transaction
 * and by `requireActorExtension()` when guarding direct writes.
 */
export type ActorContext = {
  userId: string;
  ip?: string;
  userAgent?: string;
};

const storage = new AsyncLocalStorage<ActorContext>();

/**
 * Runs `fn` with `actor` available to every downstream `currentActor()`
 * call for the lifetime of the async call chain (including awaited
 * promises), without threading the value through every function signature.
 */
export function runWithActorContext<T>(actor: ActorContext, fn: () => Promise<T>): Promise<T> {
  return storage.run(actor, fn);
}

export function currentActor(): ActorContext | undefined {
  return storage.getStore();
}
