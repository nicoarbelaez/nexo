import { describe, expect, it, vi } from 'vitest';

import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import type { SupplierRepository } from '@/modules/suppliers/repositories/supplier/supplier-repository';
import { SupplierRepository as RealSupplierRepository } from '@/modules/suppliers/repositories/supplier/supplier-repository';
import { buildSupplier } from '@/modules/suppliers/services/supplier/supplier-service.fixtures';
import {
  SupplierNotFoundError,
  SupplierService,
} from '@/modules/suppliers/services/supplier/supplier-service';

vi.mock('@/lib/prisma/actor/with-actor', () => ({
  withActor: vi.fn((fn: (tx: unknown) => unknown) => fn({} as ActorTx)),
}));

describe('SupplierService', () => {
  it('returns not found for a missing supplier', async () => {
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(null),
    } as unknown as SupplierRepository;
    const service = new SupplierService(repo);

    await expect(service.get('user_1', 'missing')).rejects.toBeInstanceOf(
      SupplierNotFoundError,
    );
  });

  it('soft-deletes an alive supplier', async () => {
    const alive = buildSupplier();
    const deleted = buildSupplier({
      deletedAt: new Date('2026-08-10T13:00:00.000Z'),
    });
    vi.spyOn(RealSupplierRepository.prototype, 'softDelete').mockResolvedValue(
      deleted,
    );
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(alive),
    } as unknown as SupplierRepository;
    const service = new SupplierService(repo);

    const dto = await service.softDelete('user_1', 'supplier_1');
    expect(dto.deletedAt).toBe('2026-08-10T13:00:00.000Z');
  });

  it('restores a soft-deleted supplier when tax is free', async () => {
    const deleted = buildSupplier({
      deletedAt: new Date('2026-08-10T13:00:00.000Z'),
    });
    const restored = buildSupplier({ deletedAt: null });
    vi.spyOn(RealSupplierRepository.prototype, 'restore').mockResolvedValue(
      restored,
    );
    const repo = {
      findByIdIncludingDeleted: vi.fn().mockResolvedValue(deleted),
      findAliveTaxConflict: vi.fn().mockResolvedValue(null),
    } as unknown as SupplierRepository;
    const service = new SupplierService(repo);

    const dto = await service.restore('user_1', 'supplier_1');
    expect(dto.deletedAt).toBeNull();
  });

  it('updates fields without touching the tax id', async () => {
    const alive = buildSupplier();
    const updated = buildSupplier({ displayName: 'Nuevo nombre' });
    const updateSpy = vi
      .spyOn(RealSupplierRepository.prototype, 'update')
      .mockResolvedValue(updated);
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(alive),
    } as unknown as SupplierRepository;
    const service = new SupplierService(repo);

    const dto = await service.update('user_1', 'supplier_1', {
      displayName: 'Nuevo nombre',
    });
    expect(dto.displayName).toBe('Nuevo nombre');
    expect(updateSpy).toHaveBeenCalledWith(
      'supplier_1',
      expect.objectContaining({ displayName: 'Nuevo nombre' }),
    );
  });
});
