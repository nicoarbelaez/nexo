import { describe, expect, it, vi } from 'vitest';

import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import type { ClientRepository } from '@/modules/clients/repositories/client/client-repository';
import { ClientRepository as RealClientRepository } from '@/modules/clients/repositories/client/client-repository';
import { buildClient } from '@/modules/clients/services/client/client-service.fixtures';
import {
  ClientConflictError,
  ClientNotFoundError,
  ClientService,
} from '@/modules/clients/services/client/client-service';
import type { FileStoragePort } from '@/shared/storage/file/file-storage-port';

vi.mock('@/lib/prisma/actor/with-actor', () => ({
  withActor: vi.fn((fn: (tx: unknown) => unknown) => fn({} as ActorTx)),
}));

describe('ClientService', () => {
  it('rejects duplicate tax id', async () => {
    const repo = {
      findAliveTaxConflict: vi.fn().mockResolvedValue(buildClient()),
    } as unknown as ClientRepository;
    const service = new ClientService(repo, {} as FileStoragePort);

    await expect(
      service.create('user_1', {
        kind: 'company',
        displayName: 'Dup',
        taxIdType: 'nit',
        taxIdRaw: '900.123.456-8',
        country: 'CO',
        status: 'active',
        defaultCurrencyCode: 'COP',
      }),
    ).rejects.toBeInstanceOf(ClientConflictError);
  });

  it('soft-deletes alive client', async () => {
    const alive = buildClient();
    const deleted = buildClient({
      deletedAt: new Date('2026-08-10T13:00:00.000Z'),
    });
    vi.spyOn(RealClientRepository.prototype, 'softDelete').mockResolvedValue(deleted);
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(alive),
    } as unknown as ClientRepository;
    const service = new ClientService(repo, {} as FileStoragePort);

    const dto = await service.softDelete('user_1', 'client_1');
    expect(dto.deletedAt).toBe('2026-08-10T13:00:00.000Z');
  });

  it('returns not found for missing client', async () => {
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(null),
    } as unknown as ClientRepository;
    const service = new ClientService(repo, {} as FileStoragePort);

    await expect(service.get('user_1', 'missing')).rejects.toBeInstanceOf(
      ClientNotFoundError,
    );
  });

  it('restores soft-deleted client when tax is free', async () => {
    const deleted = buildClient({
      deletedAt: new Date('2026-08-10T13:00:00.000Z'),
    });
    const restored = buildClient({ deletedAt: null });
    vi.spyOn(RealClientRepository.prototype, 'restore').mockResolvedValue(restored);
    const repo = {
      findByIdIncludingDeleted: vi.fn().mockResolvedValue(deleted),
      findAliveTaxConflict: vi.fn().mockResolvedValue(null),
    } as unknown as ClientRepository;
    const service = new ClientService(repo, {} as FileStoragePort);

    const dto = await service.restore('user_1', 'client_1');
    expect(dto.deletedAt).toBeNull();
  });

  it('clears phone with explicit null on update (empty is not a no-op)', async () => {
    const alive = buildClient({ phone: '+573001234567' });
    const cleared = buildClient({ phone: null });
    const updateSpy = vi
      .spyOn(RealClientRepository.prototype, 'update')
      .mockResolvedValue(cleared);
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(alive),
    } as unknown as ClientRepository;
    const service = new ClientService(repo, {} as FileStoragePort);

    const dto = await service.update('user_1', 'client_1', { phone: null });
    expect(dto.phone).toBeNull();
    expect(updateSpy).toHaveBeenCalledWith(
      'client_1',
      expect.objectContaining({ phone: null }),
    );
  });

  it('uploads logo via storage port and persists url', async () => {
    const alive = buildClient();
    const withLogo = buildClient({
      logoUrl: '/storage/clients/user_1/client_1/logo.png',
    });
    vi.spyOn(RealClientRepository.prototype, 'update').mockResolvedValue(withLogo);
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(alive),
    } as unknown as ClientRepository;
    const storage = {
      replace: vi.fn().mockResolvedValue({
        key: 'clients/user_1/client_1/logo.png',
        contentType: 'image/png',
        size: 3,
      }),
      getUrl: vi
        .fn()
        .mockReturnValue('/storage/clients/user_1/client_1/logo.png'),
      remove: vi.fn(),
    } as unknown as FileStoragePort;
    const service = new ClientService(repo, storage);

    const dto = await service.uploadLogo({
      ownerUserId: 'user_1',
      clientId: 'client_1',
      body: new Uint8Array([1, 2, 3]),
      contentType: 'image/png',
    });

    expect(dto.logoUrl).toBe('/storage/clients/user_1/client_1/logo.png');
    expect(storage.replace).toHaveBeenCalledOnce();
  });
});
