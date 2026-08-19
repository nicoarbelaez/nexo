import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { LocalFileStorage } from '@/shared/storage/local-file-storage';

describe('LocalFileStorage', () => {
  let root: string;
  const roots: string[] = [];

  afterEach(async () => {
    await Promise.all(roots.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
  });

  async function createStorage() {
    root = await mkdtemp(path.join(tmpdir(), 'nexo-storage-'));
    roots.push(root);
    return new LocalFileStorage(root);
  }

  it('puts, gets, replaces and removes objects', async () => {
    const storage = await createStorage();
    const key = 'clients/u1/c1/logo.png';
    const body = new Uint8Array([1, 2, 3]);

    await storage.put({ key, body, contentType: 'image/png' });
    expect(await storage.exists(key)).toBe(true);
    expect(await storage.get(key)).toEqual(body);
    expect(storage.getUrl(key)).toBe('/storage/clients/u1/c1/logo.png');

    const next = new Uint8Array([9]);
    await storage.replace({ key, body: next, contentType: 'image/png' });
    expect(await storage.get(key)).toEqual(next);

    await storage.remove(key);
    expect(await storage.exists(key)).toBe(false);
  });

  it('rejects path traversal keys', async () => {
    const storage = await createStorage();
    await expect(
      storage.put({
        key: '../escape.txt',
        body: new Uint8Array([1]),
        contentType: 'text/plain',
      }),
    ).rejects.toThrow(/Invalid storage key/);
  });
});
