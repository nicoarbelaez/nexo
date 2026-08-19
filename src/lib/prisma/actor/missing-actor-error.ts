/**
 * Thrown when a mutating write reaches an audited model without a resolved
 * actor context (D8: fail loudly in the app, log NULL in the DB). Maps to
 * 500, not 401 — a request that passed `requireApiSession()` and then lost
 * its actor is a server defect (missing `withActor()` wiring), not a client
 * auth problem.
 */
export class MissingActorError extends Error {
  constructor(context?: string) {
    super(
      context
        ? `Missing actor context for ${context}. All audited writes must go through withActor().`
        : 'Missing actor context. All audited writes must go through withActor().',
    );
    this.name = 'MissingActorError';
  }
}
