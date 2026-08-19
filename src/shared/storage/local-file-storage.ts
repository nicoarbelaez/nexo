import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type {
  FileStoragePort,
  PutObjectInput,
  StoredObject,
} from '@/shared/storage/file/file-storage-port';

export class LocalFileStorage implements FileStoragePort {
  constructor(
    private readonly rootDir: string,
    private readonly publicBasePath = '/storage',
  ) {}

  async put(input: PutObjectInput): Promise<StoredObject> {
    const absolute = this.resolvePath(input.key);
    await mkdir(path.dirname(absolute), { recursive: true });
    const body = Buffer.from(input.body);
    await writeFile(absolute, body);
    return {
      key: input.key,
      contentType: input.contentType,
      size: body.byteLength,
    };
  }

  async get(key: string): Promise<Uint8Array | null> {
    try {
      const buf = await readFile(this.resolvePath(key));
      return new Uint8Array(buf);
    } catch {
      return null;
    }
  }

  async replace(input: PutObjectInput): Promise<StoredObject> {
    return this.put(input);
  }

  async remove(key: string): Promise<void> {
    await rm(this.resolvePath(key), { force: true });
  }

  async exists(key: string): Promise<boolean> {
    try {
      await stat(this.resolvePath(key));
      return true;
    } catch {
      return false;
    }
  }

  getUrl(key: string): string {
    const normalized = key.replace(/\\/g, '/').replace(/^\/+/, '');
    return `${this.publicBasePath}/${normalized}`;
  }

  private resolvePath(key: string): string {
    const normalized = key.replace(/\\/g, '/').replace(/^\/+/, '');
    if (normalized.includes('..')) {
      throw new Error('Invalid storage key');
    }
    return path.join(this.rootDir, normalized);
  }
}
