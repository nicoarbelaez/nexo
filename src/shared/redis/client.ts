import { createClient, type RedisClientType } from 'redis';

import { env } from '@/shared/config/env';

let redisClient: RedisClientType | null = null;
let connectPromise: Promise<RedisClientType> | null = null;

export async function getRedisClient(): Promise<RedisClientType> {
  if (redisClient?.isOpen) {
    return redisClient;
  }

  if (!connectPromise) {
    const client = createClient({ url: env.redisUrl });
    client.on('error', (error) => {
      console.error('[redis] client error', error);
    });
    connectPromise = client.connect().then(() => {
      redisClient = client as RedisClientType;
      return redisClient;
    });
  }

  return connectPromise;
}

export type RedisKv = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  incr(key: string): Promise<number>;
  pttl(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<boolean>;
};

export function createRedisKv(): RedisKv {
  return {
    async get(key) {
      const client = await getRedisClient();
      return client.get(key);
    },
    async set(key, value, ttl) {
      const client = await getRedisClient();
      if (ttl && ttl > 0) {
        await client.set(key, value, { EX: ttl });
        return;
      }
      await client.set(key, value);
    },
    async delete(key) {
      const client = await getRedisClient();
      await client.del(key);
    },
    async incr(key) {
      const client = await getRedisClient();
      return client.incr(key);
    },
    async pttl(key) {
      const client = await getRedisClient();
      return client.pTTL(key);
    },
    async expire(key, seconds) {
      const client = await getRedisClient();
      return Boolean(await client.expire(key, seconds));
    },
  };
}
