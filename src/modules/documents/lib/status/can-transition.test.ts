import { describe, expect, it } from 'vitest';

import { canTransition } from '@/modules/documents/lib/status/can-transition';

describe('canTransition', () => {
  it('rejects draft → issued/sent — issuance goes through issueDocument(), not a generic transition', () => {
    expect(canTransition('draft', 'sent')).toBe(false);
    expect(canTransition('draft', 'issued')).toBe(false);
  });

  it('allows sent → accepted | rejected | expired', () => {
    expect(canTransition('sent', 'accepted')).toBe(true);
    expect(canTransition('sent', 'rejected')).toBe(true);
    expect(canTransition('sent', 'expired')).toBe(true);
  });

  it('rejects sent → voided — voiding goes through voidDocument(), not a generic transition', () => {
    expect(canTransition('sent', 'voided')).toBe(false);
  });

  it('rejects issued → voided — voiding goes through voidDocument(), not a generic transition', () => {
    expect(canTransition('issued', 'voided')).toBe(false);
  });

  it('rejects any transition out of a terminal status', () => {
    expect(canTransition('accepted', 'rejected')).toBe(false);
    expect(canTransition('rejected', 'accepted')).toBe(false);
    expect(canTransition('expired', 'sent')).toBe(false);
    expect(canTransition('voided', 'draft')).toBe(false);
  });

  it('rejects invalid transitions', () => {
    expect(canTransition('draft', 'accepted')).toBe(false);
    expect(canTransition('sent', 'draft')).toBe(false);
  });

  it('rejects same-status transitions', () => {
    expect(canTransition('draft', 'draft')).toBe(false);
    expect(canTransition('sent', 'sent')).toBe(false);
  });
});
