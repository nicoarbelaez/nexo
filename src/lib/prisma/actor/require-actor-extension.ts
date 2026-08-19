import { Prisma } from '@/generated/prisma';
import { currentActor } from '@/lib/prisma/actor/actor-context';
import { MissingActorError } from '@/lib/prisma/actor/missing-actor-error';

/**
 * Mirrors the 12-table audit-trigger attachment list (design §11.3 /
 * migration `20260819010157_audit_triggers_and_constraints`). Any write to
 * one of these models outside an actor context is a bug: it would either
 * throw here (this extension) or land an audit_log row with a NULL actor
 * (the DB-level backstop the `audit_log.actor_user_id IS NULL` detection
 * query — task 2.16 — checks for).
 */
const AUDITED_MODELS = new Set<string>([
  'Issuer',
  'NumberingSequence',
  'ClientNumberingSequence',
  'Client',
  'Supplier',
  'Document',
  'Payment',
  'PaymentAllocation',
  'DocumentItem',
  'Quote',
  'Invoice',
  'CollectionAccount',
]);

const WRITE_OPERATIONS = new Set([
  'create',
  'createMany',
  'createManyAndReturn',
  'update',
  'updateMany',
  'upsert',
  'delete',
  'deleteMany',
]);

/**
 * Prisma Client Extension applied ONLY to the guarded `prisma` singleton
 * exported by `prisma.ts` — never to `rawPrisma`, the unextended client
 * `withActor()` opens its transactions on (INC-027). Any hand-written
 * `prisma.document.update(...)` anywhere in `src/` — outside `withActor()`
 * — hits this and throws `MissingActorError` naming the model/operation.
 */
export function requireActorExtension() {
  return Prisma.defineExtension({
    name: 'require-actor',
    query: {
      $allOperations({ model, operation, args, query }) {
        if (
          model &&
          AUDITED_MODELS.has(model) &&
          WRITE_OPERATIONS.has(operation) &&
          !currentActor()
        ) {
          throw new MissingActorError(`${model}.${operation}`);
        }
        return query(args);
      },
    },
  });
}
