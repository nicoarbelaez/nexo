import type { DocumentStatus } from '@/generated/prisma';

/**
 * Generic, non-numbering status transitions ONLY. `draft -> sent/issued`
 * (issuance) and `* -> voided` (burn-on-void) are NOT reachable here — both
 * are locked, number-touching transactions with their own dedicated
 * services (`issueDocument()` / `voidDocument()`, tasks 6.3/6.4). Routing
 * them through this generic map would let a caller flip `status` without
 * going through the row-locked numbering transaction, i.e. exactly the
 * defect the redesign exists to remove.
 */
const ALLOWED: Record<DocumentStatus, readonly DocumentStatus[]> = {
  draft: [],
  issued: [],
  sent: ['accepted', 'rejected', 'expired'],
  accepted: [],
  rejected: [],
  expired: [],
  voided: [],
};

export function canTransition(
  from: DocumentStatus,
  to: DocumentStatus,
): boolean {
  if (from === to) return false;
  return ALLOWED[from].includes(to);
}
