import { describe, expect, it } from 'vitest';

import { aliveWhere, ownerScopeWhere } from '@/shared/crud/owner-scope';

// INC-028: Nexo is not multi-tenant — the team shares one set of clients,
// documents, payments and suppliers (round-1 decision: "by default everyone
// can see every client"). `ownerUserId` is assignment metadata, not an
// access boundary, so read-scoping MUST NOT filter by it.
describe('aliveWhere() (INC-028)', () => {
  it('never filters by ownerUserId — only excludes soft-deleted rows', () => {
    expect(aliveWhere()).toStrictEqual({ deletedAt: null });
  });
});

describe('ownerScopeWhere() (assignment metadata only, not an access filter)', () => {
  it('still returns the owner clause for callers that need it for writes/assignment', () => {
    expect(ownerScopeWhere('user-1')).toStrictEqual({ ownerUserId: 'user-1' });
  });
});
