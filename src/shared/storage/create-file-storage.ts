import path from 'node:path';

import { env } from '@/shared/config/env';
import type { FileStoragePort } from '@/shared/storage/file/file-storage-port';
import { LocalFileStorage } from '@/shared/storage/local-file-storage';

export type StorageProvider = 'local' | 's3';

/** Factory — switch STORAGE_PROVIDER later without touching callers. */
export function createFileStorage(): FileStoragePort {
  const provider = env.storageProvider;
  if (provider === 'local') {
    return new LocalFileStorage(env.storageRoot);
  }

  // S3/R2 adapter lands later; keep factory fail-fast.
  throw new Error(`Storage provider "${provider}" is not implemented yet`);
}

export function resolveDefaultStorageRoot(): string {
  return path.join(process.cwd(), '.storage');
}
