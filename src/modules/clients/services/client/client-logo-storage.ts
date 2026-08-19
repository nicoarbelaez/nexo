import type { Client } from '@/generated/prisma';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { ClientRepository } from '@/modules/clients/repositories/client/client-repository';
import { ClientValidationError } from '@/modules/clients/services/client/client-errors';
import {
  assertFileKindAllowed,
  extensionForMime,
} from '@/shared/storage/file/file-kinds';
import type { FileStoragePort } from '@/shared/storage/file/file-storage-port';
import { storageKeyFromPublicUrl } from '@/shared/storage/storage-key-from-url';

export async function uploadClientLogo(
  storage: FileStoragePort,
  client: Client,
  input: { ownerUserId: string; body: Uint8Array; contentType: string },
): Promise<Client> {
  const allowed = assertFileKindAllowed({
    kind: 'image',
    contentType: input.contentType,
    size: input.body.byteLength,
  });
  if (!allowed.ok) {
    throw new ClientValidationError(allowed.error);
  }

  const ext = extensionForMime(input.contentType);
  if (!ext) {
    throw new ClientValidationError('Extensión no soportada');
  }

  const key = `clients/${input.ownerUserId}/${client.id}/logo.${ext}`;
  if (client.logoUrl) {
    const previousKey = storageKeyFromPublicUrl(client.logoUrl);
    if (previousKey && previousKey !== key) {
      await storage.remove(previousKey);
    }
  }

  await storage.replace({
    key,
    body: input.body,
    contentType: input.contentType,
  });

  const logoUrl = storage.getUrl(key);
  return withActor((tx) => new ClientRepository(tx).update(client.id, { logoUrl }));
}

export async function removeClientLogo(
  storage: FileStoragePort,
  client: Client,
): Promise<Client> {
  if (client.logoUrl) {
    const key = storageKeyFromPublicUrl(client.logoUrl);
    if (key) {
      await storage.remove(key);
    }
  }
  return withActor((tx) =>
    new ClientRepository(tx).update(client.id, { logoUrl: null }),
  );
}
