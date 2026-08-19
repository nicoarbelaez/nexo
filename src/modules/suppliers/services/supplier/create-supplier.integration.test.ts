import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import { SupplierRepository } from '@/modules/suppliers/repositories/supplier/supplier-repository';
import type { CreateSupplierInput } from '@/modules/suppliers/schemas/supplier';
import {
  SupplierConflictError,
  SupplierIssuerRequiredError,
  SupplierService,
} from '@/modules/suppliers/services/supplier/supplier-service';
import { createIssuer } from '@/modules/issuers/services/issuer/create-issuer';
import type { CreateIssuerInput } from '@/modules/issuers/schemas/issuer/issuer-schema';

function buildIssuerInput(overrides: Partial<CreateIssuerInput> = {}): CreateIssuerInput {
  return {
    legalName: `Test Issuer ${randomUUID()}`,
    taxIdType: 'nit',
    taxIdNumber: randomUUID().slice(0, 10),
    country: 'CO',
    defaultCurrencyCode: 'COP',
    isDefault: false,
    ...overrides,
  };
}

function buildSupplierInput(
  overrides: Partial<CreateSupplierInput> = {},
): CreateSupplierInput {
  return {
    kind: 'individual',
    displayName: `Test Supplier ${randomUUID()}`,
    taxIdType: 'cc',
    taxIdRaw: String(Math.floor(1_000_000 + Math.random() * 8_000_000)),
    country: 'CO',
    ...overrides,
  };
}

// Explicit `issuerId` on every call — never relies on ambient "exactly N
// issuers exist" state, which is known to race with parallel test files
// mutating global Issuer rows (see engram: wu6-known-flake).
describe('SupplierService.create — issuer selection + tax uniqueness (integration)', () => {
  let userId: string;
  let issuerIds: string[];
  let supplierIds: string[];
  let service: SupplierService;

  beforeEach(async () => {
    userId = `test-user-${randomUUID()}`;
    issuerIds = [];
    supplierIds = [];
    service = new SupplierService(new SupplierRepository());
    await prisma.user.create({
      data: { id: userId, name: 'Supplier Test User', email: `${userId}@example.test` },
    });
  });

  afterEach(async () => {
    await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        for (const supplierId of supplierIds) {
          await tx.supplier.delete({ where: { id: supplierId } });
        }
        for (const issuerId of issuerIds) {
          await tx.numberingSequence.deleteMany({ where: { issuerId } });
          await tx.issuer.delete({ where: { id: issuerId } });
        }
      }),
    );
    await prisma.user.delete({ where: { id: userId } });
  });

  it('rejects supplier creation without an issuer selection when 2+ issuers exist', async () => {
    const first = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    const second = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerIds.push(first.id, second.id);

    await expect(
      runWithActorContext({ userId }, () =>
        service.create(userId, buildSupplierInput()),
      ),
    ).rejects.toBeInstanceOf(SupplierIssuerRequiredError);
  });

  it('creates a supplier with the explicitly selected issuer when 2+ issuers exist', async () => {
    const first = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    const second = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerIds.push(first.id, second.id);

    const dto = await runWithActorContext({ userId }, () =>
      service.create(userId, buildSupplierInput({ issuerId: second.id })),
    );
    supplierIds.push(dto.id);

    expect(dto.issuerId).toBe(second.id);
  });

  it('rejects a duplicate tax id within the same issuer', async () => {
    const issuer = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerIds.push(issuer.id);

    const taxIdRaw = String(Math.floor(1_000_000 + Math.random() * 8_000_000));
    const first = await runWithActorContext({ userId }, () =>
      service.create(userId, buildSupplierInput({ issuerId: issuer.id, taxIdRaw })),
    );
    supplierIds.push(first.id);

    await expect(
      runWithActorContext({ userId }, () =>
        service.create(userId, buildSupplierInput({ issuerId: issuer.id, taxIdRaw })),
      ),
    ).rejects.toBeInstanceOf(SupplierConflictError);
  });

  it('allows the same tax id under two different issuers', async () => {
    const issuerA = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    const issuerB = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerIds.push(issuerA.id, issuerB.id);

    const taxIdRaw = String(Math.floor(1_000_000 + Math.random() * 8_000_000));
    const first = await runWithActorContext({ userId }, () =>
      service.create(userId, buildSupplierInput({ issuerId: issuerA.id, taxIdRaw })),
    );
    const second = await runWithActorContext({ userId }, () =>
      service.create(userId, buildSupplierInput({ issuerId: issuerB.id, taxIdRaw })),
    );
    supplierIds.push(first.id, second.id);

    expect(second.issuerId).toBe(issuerB.id);
  });
});
