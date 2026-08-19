/**
 * Closed union of every business fact the app can record as a
 * `domain_event` row (design §12.1). A typo becomes a compile error instead
 * of a silent gap in the event log.
 */
export type DomainEventType =
  | 'quote.sent'
  | 'quote.accepted'
  | 'quote.rejected'
  | 'quote.expired'
  | 'invoice.issued'
  | 'invoice.paid'
  | 'invoice.voided'
  | 'collection.issued'
  | 'payment.recorded'
  | 'payment.allocated'
  | 'client.archived'
  | 'user.role_changed'
  | 'user.banned';
