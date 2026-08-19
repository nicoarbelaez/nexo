import { createRedisKv } from '@/shared/redis/client';

/** Better Auth secondaryStorage adapter — uses shared Redis client. */
export const redisSecondaryStorage = {
  async get(key: string) {
    return createRedisKv().get(key);
  },
  async set(key: string, value: string, ttl?: number) {
    return createRedisKv().set(key, value, ttl);
  },
  async delete(key: string) {
    return createRedisKv().delete(key);
  },
};
