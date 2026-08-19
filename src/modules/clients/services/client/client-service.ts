import type { Client } from '@/generated/prisma';
import { withActor } from '@/lib/prisma/actor/with-actor';
import {
  pickClientUpdateData,
  resolveTaxFields,
  toClientDto,
  type ClientDto,
} from '@/modules/clients/mappers/client-mapper';
import { ClientRepository } from '@/modules/clients/repositories/client/client-repository';
import type {
  CreateClientInput,
  ListClientsQuery,
  UpdateClientInput,
} from '@/modules/clients/schemas/client';
import {
  removeClientLogo,
  uploadClientLogo,
} from '@/modules/clients/services/client/client-logo-storage';
import { resolveClientIssuerId } from '@/modules/clients/services/resolve-client-issuer';
import { listClientsPage } from '@/modules/clients/services/list-clients-query';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';
import type { FileStoragePort } from '@/shared/storage/file/file-storage-port';

export {
  ClientConflictError,
  ClientNotFoundError,
  ClientValidationError,
} from '@/modules/clients/services/client/client-errors';
export { ClientIssuerRequiredError } from '@/modules/clients/services/resolve-client-issuer';

import {
  ClientConflictError,
  ClientNotFoundError,
} from '@/modules/clients/services/client/client-errors';

export class ClientService {
  constructor(
    private readonly repository: ClientRepository,
    private readonly storage: FileStoragePort,
  ) {}

  async create(ownerUserId: string, input: CreateClientInput): Promise<ClientDto> {
    const tax = resolveTaxFields(input);
    await this.assertTaxUnique(ownerUserId, tax.taxIdType, tax.taxIdNumber);

    const { taxIdRaw: _taxIdRaw, issuerId, ...rest } = input;

    const created = await withActor((tx) =>
      resolveClientIssuerId(tx, issuerId).then((resolvedIssuerId) =>
        new ClientRepository(tx).create({
          ...rest,
          ownerUserId,
          issuerId: resolvedIssuerId,
          taxIdType: tax.taxIdType,
          taxIdNumber: tax.taxIdNumber,
          taxIdDv: tax.taxIdDv,
        }),
      ),
    );

    return toClientDto(created);
  }

  listPage(
    ownerUserId: string,
    query: ListClientsQuery,
  ): Promise<PaginatedResult<ClientDto>> {
    return listClientsPage(this.repository, ownerUserId, query);
  }

  async get(ownerUserId: string, id: string): Promise<ClientDto> {
    const client = await this.requireAlive(ownerUserId, id);
    return toClientDto(client);
  }

  async update(
    ownerUserId: string,
    id: string,
    input: UpdateClientInput,
  ): Promise<ClientDto> {
    await this.requireAlive(ownerUserId, id);

    const data: Record<string, unknown> = pickClientUpdateData(input);

    if (input.taxIdType && input.taxIdRaw) {
      const tax = resolveTaxFields({
        taxIdType: input.taxIdType,
        taxIdRaw: input.taxIdRaw,
      });
      await this.assertTaxUnique(
        ownerUserId,
        tax.taxIdType,
        tax.taxIdNumber,
        id,
      );
      data.taxIdType = tax.taxIdType;
      data.taxIdNumber = tax.taxIdNumber;
      data.taxIdDv = tax.taxIdDv;
    }

    const updated = await withActor((tx) =>
      new ClientRepository(tx).update(id, data),
    );
    return toClientDto(updated);
  }

  async softDelete(ownerUserId: string, id: string): Promise<ClientDto> {
    await this.requireAlive(ownerUserId, id);
    const deleted = await withActor((tx) =>
      new ClientRepository(tx).softDelete({ id }),
    );
    return toClientDto(deleted);
  }

  async restore(ownerUserId: string, id: string): Promise<ClientDto> {
    const client = await this.repository.findByIdIncludingDeleted(
      ownerUserId,
      id,
    );
    if (!client || !client.deletedAt) {
      throw new ClientNotFoundError();
    }

    await this.assertTaxUnique(
      ownerUserId,
      client.taxIdType,
      client.taxIdNumber,
      id,
    );

    const restored = await withActor((tx) => new ClientRepository(tx).restore(id));
    return toClientDto(restored);
  }

  async uploadLogo(input: {
    ownerUserId: string;
    clientId: string;
    body: Uint8Array;
    contentType: string;
  }): Promise<ClientDto> {
    const client = await this.requireAlive(input.ownerUserId, input.clientId);
    const updated = await uploadClientLogo(this.storage, client, input);
    return toClientDto(updated);
  }

  async removeLogo(ownerUserId: string, clientId: string): Promise<ClientDto> {
    const client = await this.requireAlive(ownerUserId, clientId);
    const updated = await removeClientLogo(this.storage, client);
    return toClientDto(updated);
  }

  private async requireAlive(
    ownerUserId: string,
    id: string,
  ): Promise<Client> {
    const client = await this.repository.findAliveById(ownerUserId, id);
    if (!client) {
      throw new ClientNotFoundError();
    }
    return client;
  }

  private async assertTaxUnique(
    ownerUserId: string,
    taxIdType: Client['taxIdType'],
    taxIdNumber: string,
    excludeId?: string,
  ) {
    const conflict = await this.repository.findAliveTaxConflict({
      ownerUserId,
      taxIdType,
      taxIdNumber,
      excludeId,
    });
    if (conflict) {
      throw new ClientConflictError();
    }
  }
}
