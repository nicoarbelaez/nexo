import { currentActor } from '@/lib/prisma/actor/actor-context';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import type { DomainEventType } from '@/shared/events/domain-event-type';

export type RecordDomainEventInput = {
  type: DomainEventType;
  entityType: string;
  entityId: string;
  issuerId?: string;
  payload?: Record<string, unknown>;
};

/**
 * The ONLY place a `domain_event` row is written (design §12.1). Always
 * called INSIDE the `withActor()` transaction that performs the state
 * change, so the event and the state are atomic — an `invoice.paid` event
 * can never exist without the payment that caused it. `actorUserId` comes
 * from the ambient actor context, never from a parameter.
 */
export async function recordDomainEvent(tx: ActorTx, input: RecordDomainEventInput): Promise<void> {
  const actor = currentActor();
  await tx.domainEvent.create({
    data: {
      type: input.type,
      entityType: input.entityType,
      entityId: input.entityId,
      issuerId: input.issuerId ?? null,
      actorUserId: actor?.userId ?? null,
      payload: input.payload ?? undefined,
    },
  });
}
