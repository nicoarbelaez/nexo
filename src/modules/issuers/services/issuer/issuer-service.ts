import type { Issuer } from '@/generated/prisma';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { IssuerRepository } from '@/modules/issuers/repositories/issuer/issuer-repository';
import { createIssuer } from '@/modules/issuers/services/issuer/create-issuer';
import {
  IssuerConflictError,
  IssuerNotFoundError,
} from '@/modules/issuers/services/issuer/issuer-errors';
import type {
  CreateIssuerInput,
  UpdateIssuerInput,
} from '@/modules/issuers/schemas/issuer/issuer-schema';

export class IssuerService {
  constructor(private readonly repository = new IssuerRepository()) {}

  create(input: CreateIssuerInput): Promise<Issuer> {
    return createIssuer(input);
  }

  list(): Promise<Issuer[]> {
    return this.repository.list();
  }

  async get(id: string): Promise<Issuer> {
    const issuer = await this.repository.findById(id);
    if (!issuer) throw new IssuerNotFoundError(id);
    return issuer;
  }

  async update(id: string, input: UpdateIssuerInput): Promise<Issuer> {
    await this.get(id);

    if (input.taxIdType && input.taxIdNumber) {
      const conflict = await this.repository.findTaxConflict({
        taxIdType: input.taxIdType,
        taxIdNumber: input.taxIdNumber,
        excludeId: id,
      });
      if (conflict) {
        throw new IssuerConflictError(
          `Ya existe un emisor con ${input.taxIdType.toUpperCase()} ${input.taxIdNumber}`,
        );
      }
    }

    return withActor((tx) => new IssuerRepository(tx).update(id, input));
  }
}

export function createIssuerService(): IssuerService {
  return new IssuerService();
}
