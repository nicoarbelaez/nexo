import { afterEach, describe, expect, it } from 'vitest';

import { env } from '@/shared/config/env';

describe('env.redisUrl', () => {
  const original = process.env.REDIS_URL;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.REDIS_URL;
    } else {
      process.env.REDIS_URL = original;
    }
  });

  it('defaults to localhost:6380 when REDIS_URL is unset', () => {
    delete process.env.REDIS_URL;
    expect(env.redisUrl).toBe('redis://localhost:6380');
  });

  it('uses REDIS_URL when provided', () => {
    process.env.REDIS_URL = 'redis://example:6390';
    expect(env.redisUrl).toBe('redis://example:6390');
  });
});
