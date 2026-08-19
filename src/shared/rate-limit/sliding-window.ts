export type RateLimitStore = {
  incr(key: string): Promise<number>;
  pttl(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<boolean>;
};

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
};

export type SlidingWindowOptions = {
  limit: number;
  windowSeconds: number;
  prefix: string;
};

export class SlidingWindowRateLimiter {
  constructor(
    private readonly store: RateLimitStore,
    private readonly options: SlidingWindowOptions,
  ) {}

  async consume(identity: string): Promise<RateLimitResult> {
    const key = `${this.options.prefix}:${identity}`;
    const count = await this.store.incr(key);

    if (count === 1) {
      await this.store.expire(key, this.options.windowSeconds);
    }

    const ttl = await this.store.pttl(key);
    const resetMs = ttl > 0 ? ttl : this.options.windowSeconds * 1000;
    const remaining = Math.max(0, this.options.limit - count);

    return {
      success: count <= this.options.limit,
      limit: this.options.limit,
      remaining,
      resetMs,
    };
  }
}
