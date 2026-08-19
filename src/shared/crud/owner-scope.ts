/**
 * `ownerUserId` assignment-metadata clause — for writes that record who a
 * row is assigned to. NOT an access filter (INC-028): Nexo is not
 * multi-tenant, the whole team shares one set of clients/documents/
 * payments/suppliers, so this must never gate what a read can see.
 */
export function ownerScopeWhere(ownerUserId: string) {
  return { ownerUserId } as const;
}

/**
 * Read-scoping for every list/get across clients, documents, payments and
 * suppliers: excludes soft-deleted rows only. Deliberately takes no
 * `ownerUserId` — see INC-028. Callers still receive/thread an
 * `ownerUserId` parameter for `create`'s assignment write and any
 * "assigned to me" UI filter a caller opts into, but it is no longer an
 * access boundary.
 */
export function aliveWhere() {
  return { deletedAt: null } as const;
}
