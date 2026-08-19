import { describe, expect, it, vi } from 'vitest';

import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { IssuerRepository } from '@/modules/issuers/repositories/issuer/issuer-repository';
import type { Issuer } from '@/generated/prisma';
import type { ClientRepository } from '@/modules/clients/repositories/client/client-repository';
import { ClientRepository as RealClientRepository } from '@/modules/clients/repositories/client/client-repository';
import {
  buildClient,
  buildIssuer,
} from '@/modules/clients/services/client/client-service.fixtures';
import {
  ClientIssuerRequiredError,
  ClientService,
} from '@/modules/clients/services/client/client-service';
import type { FileStoragePort } from '@/shared/storage/file/file-storage-port';

vi.mock('@/lib/prisma/actor/with-actor', () => ({
  withActor: vi.fn((fn: (tx: unknown) => unknown) => fn({} as ActorTx)),
}));

function mockIssuerList(issuers: Issuer[]) {
  vi.spyOn(IssuerRepository.prototype, 'list').mockResolvedValue(issuers);
}

function baseInput(overrides: Record<string, unknown> = {}) {
  return {
    kind: 'company' as const,
    displayName: "Acme",
    taxIdType: 'nit' as const,
    taxIdRaw: '900.123.456-8',
    country: 'CO',
    status: 'active' as const,
    defaultCurrencyCode: 'COP',
    ...overrides,
  };
}

describe('ClientService.create — issuer selection', () => {
  it('auto-defaults the sole issuer and writes inside withActor', async () => {
    mockIssuerList([buildIssuer()]);
    const createSpy = vi
      .spyOn(RealClientRepository.prototype, 'create')
      .mockResolvedValue(buildClient());
    const repo = {
      findAliveTaxConflict: vi.fn().mockResolvedValue(null),
    } as unknown as ClientRepository;
    const service = new ClientService(repo, {} as FileStoragePort);

    const dto = await service.create('user_1', baseInput());

    expect(dto.taxIdDisplay).toBe('900.123.456-8');
    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({ issuerId: 'issuer_1', ownerUserId: 'user_1' }),
    );
    expect(vi.mocked(withActor)).toHaveBeenCalled();
  });

  it('rejects creation when 2+ issuers exist and none was selected', async () => {
    mockIssuerList([buildIssuer(), buildIssuer({ id: 'issuer_2' })]);
    const repo = {
      findAliveTaxConflict: vi.fn().mockResolvedValue(null),
    } as unknown as ClientRepository;
    const service = new ClientService(repo, {} as FileStoragePort);

    await expect(
      service.create('user_1', baseInput()),
    ).rejects.toBeInstanceOf(ClientIssuerRequiredError);
  });

  it('creates a client with an explicit issuer when 2+ issuers exist', async () => {
    mockIssuerList([buildIssuer(), buildIssuer({ id: 'issuer_2' })]);
    const createSpy = vi
      .spyOn(RealClientRepository.prototype, 'create')
      .mockResolvedValue(buildClient({ issuerId: 'issuer_2' }));
    const repo = {
      findAliveTaxConflict: vi.fn().mockResolvedValue(null),
    } as unknown as ClientRepository;
    const service = new ClientService(repo, {} as FileStoragePort);

    const dto = await service.create(
      'user_1',
      baseInput({ issuerId: 'issuer_2' }),
    );

    expect(dto.issuerId).toBe('issuer_2');
    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({ issuerId: 'issuer_2' }),
    );
  });
});
