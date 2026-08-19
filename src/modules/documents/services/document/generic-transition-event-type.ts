import type { DocumentStatus } from '@/generated/prisma';
import type { DomainEventType } from '@/shared/events/domain-event-type';

/**
 * Only `quote` has closed-union domain-event literals for these generic
 * transitions (design §12.1 lists `quote.accepted`/`quote.rejected`/
 * `quote.expired` but no invoice/collection equivalents — those types don't
 * carry an "accepted/rejected" business meaning in the current design).
 * Returns `undefined` when no literal exists, rather than fabricating one —
 * a wrong event type would corrupt the event log, which is worse than a gap.
 */
export function genericTransitionEventType(
  type: 'quote' | 'invoice' | 'collection',
  status: DocumentStatus,
): DomainEventType | undefined {
  if (type !== 'quote') return undefined;
  if (status === 'accepted') return 'quote.accepted';
  if (status === 'rejected') return 'quote.rejected';
  if (status === 'expired') return 'quote.expired';
  return undefined;
}
