import { describe, expect, it } from 'vitest';

import { SlidingWindowRateLimiter } from '@/shared/rate-limit/sliding-window';

describe('SlidingWindowRateLimiter', () => {
  it('allows requests under the limit', async () => {
    const store = createMemoryRedis();
    const limiter = new SlidingWindowRateLimiter(store, {
      limit: 3,
      windowSeconds: 60,
      prefix: 'test',
    });

    const a = await limiter.consume('user:1');
    const b = await limiter.consume('user:1');
    expect(a.success).toBe(true);
    expect(b.success).toBe(true);
    expect(b.remaining).toBe(1);
  });

  it('blocks when limit exceeded', async () => {
    const store = createMemoryRedis();
    const limiter = new SlidingWindowRateLimiter(store, {
      limit: 2,
      windowSeconds: 60,
      prefix: 'test',
    });

    await limiter.consume('ip:1');
    await limiter.consume('ip:1');
    const blocked = await limiter.consume('ip:1');
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});

function createMemoryRedis() {
  const values = new Map<string, { count: number; expiresAt: number }>();

  return {
    async incr(key: string) {
      const now = Date.now();
      const current = values.get(key);
      if (!current || current.expiresAt <= now) {
        values.set(key, { count: 1, expiresAt: now + 60_000 });
        return 1;
      }
      current.count += 1;
      return current.count;
    },
    async pttl(key: string) {
      const current = values.get(key);
      if (!current) return -2;
      return Math.max(0, current.expiresAt - Date.now());
    },
    async expire(key: string, seconds: number) {
      const current = values.get(key);
      if (!current) return false;
      current.expiresAt = Date.now() + seconds * 1000;
      return true;
    },
  };
}
