import type { Supplier } from '@/generated/prisma';
import { withActor } from '@/lib/prisma/actor/with-actor';
import {
  pickSupplierUpdateData,
  resolveTaxFields,
  toSupplierDto,
  type SupplierDto,
} from '@/modules/suppliers/mappers/supplier-mapper';
import { SupplierRepository } from '@/modules/suppliers/repositories/supplier/supplier-repository';
import type {
  CreateSupplierInput,
  ListSuppliersQuery,
  UpdateSupplierInput,
} from '@/modules/suppliers/schemas/supplier';
import { resolveSupplierIssuerId } from '@/modules/suppliers/services/resolve-supplier-issuer';
import { listSuppliersPage } from '@/modules/suppliers/services/list-suppliers-query';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';

export {
  SupplierConflictError,
  SupplierNotFoundError,
  SupplierValidationError,
} from '@/modules/suppliers/services/supplier/supplier-errors';
export { SupplierIssuerRequiredError } from '@/modules/suppliers/services/resolve-supplier-issuer';

import {
  SupplierConflictError,
  SupplierNotFoundError,
} from '@/modules/suppliers/services/supplier/supplier-errors';

export class SupplierService {
  constructor(private readonly repository: SupplierRepository) {}

  async create(ownerUserId: string, input: CreateSupplierInput): Promise<SupplierDto> {
    const tax = resolveTaxFields(input);
    const { taxIdRaw: _taxIdRaw, issuerId, ...rest } = input;

    const created = await withActor(async (tx) => {
      const resolvedIssuerId = await resolveSupplierIssuerId(tx, issuerId);
      const repository = new SupplierRepository(tx);
      const conflict = await repository.findAliveTaxConflict({
        issuerId: resolvedIssuerId,
        taxIdType: tax.taxIdType,
        taxIdNumber: tax.taxIdNumber,
      });
      if (conflict) {
        throw new SupplierConflictError();
      }
      return repository.create({
        ...rest,
        ownerUserId,
        issuerId: resolvedIssuerId,
        taxIdType: tax.taxIdType,
        taxIdNumber: tax.taxIdNumber,
        taxIdDv: tax.taxIdDv,
      });
    });

    return toSupplierDto(created);
  }

  listPage(
    ownerUserId: string,
    query: ListSuppliersQuery,
  ): Promise<PaginatedResult<SupplierDto>> {
    return listSuppliersPage(this.repository, ownerUserId, query);
  }

  async get(ownerUserId: string, id: string): Promise<SupplierDto> {
    const supplier = await this.requireAlive(ownerUserId, id);
    return toSupplierDto(supplier);
  }

  async update(
    ownerUserId: string,
    id: string,
    input: UpdateSupplierInput,
  ): Promise<SupplierDto> {
    const existing = await this.requireAlive(ownerUserId, id);

    const data: Record<string, unknown> = pickSupplierUpdateData(input);

    if (input.taxIdType && input.taxIdRaw) {
      const tax = resolveTaxFields({
        taxIdType: input.taxIdType,
        taxIdRaw: input.taxIdRaw,
      });
      await this.assertTaxUnique(
        existing.issuerId,
        tax.taxIdType,
        tax.taxIdNumber,
        id,
      );
      data.taxIdType = tax.taxIdType;
      data.taxIdNumber = tax.taxIdNumber;
      data.taxIdDv = tax.taxIdDv;
    }

    const updated = await withActor((tx) =>
      new SupplierRepository(tx).update(id, data),
    );
    return toSupplierDto(updated);
  }

  async softDelete(ownerUserId: string, id: string): Promise<SupplierDto> {
    await this.requireAlive(ownerUserId, id);
    const deleted = await withActor((tx) =>
      new SupplierRepository(tx).softDelete({ id }),
    );
    return toSupplierDto(deleted);
  }

  async restore(ownerUserId: string, id: string): Promise<SupplierDto> {
    const supplier = await this.repository.findByIdIncludingDeleted(
      ownerUserId,
      id,
    );
    if (!supplier || !supplier.deletedAt) {
      throw new SupplierNotFoundError();
    }

    await this.assertTaxUnique(
      supplier.issuerId,
      supplier.taxIdType,
      supplier.taxIdNumber,
      id,
    );

    const restored = await withActor((tx) =>
      new SupplierRepository(tx).restore(id),
    );
    return toSupplierDto(restored);
  }

  private async requireAlive(
    ownerUserId: string,
    id: string,
  ): Promise<Supplier> {
    const supplier = await this.repository.findAliveById(ownerUserId, id);
    if (!supplier) {
      throw new SupplierNotFoundError();
    }
    return supplier;
  }

  private async assertTaxUnique(
    issuerId: string,
    taxIdType: Supplier['taxIdType'],
    taxIdNumber: string,
    excludeId?: string,
  ) {
    const conflict = await this.repository.findAliveTaxConflict({
      issuerId,
      taxIdType,
      taxIdNumber,
      excludeId,
    });
    if (conflict) {
      throw new SupplierConflictError();
    }
  }
}
