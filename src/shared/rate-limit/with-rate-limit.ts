import { NextResponse } from 'next/server';

import { RATE_LIMIT_POLICIES, type RateLimitPolicyName } from '@/shared/rate-limit/policies';
import { SlidingWindowRateLimiter } from '@/shared/rate-limit/sliding-window';
import { createRedisKv } from '@/shared/redis/client';

export type RateLimitIdentity = {
  userId?: string | null;
  ip?: string | null;
};

type RouteHandler = (
  request: Request,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response>;

export function resolveRateLimitIdentityKey(identity: RateLimitIdentity): string {
  if (identity.userId) {
    return `user:${identity.userId}`;
  }
  if (identity.ip) {
    return `ip:${identity.ip}`;
  }
  return 'ip:unknown';
}

export function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || null;
  }
  return request.headers.get('x-real-ip');
}

export function withRateLimit(
  policyName: RateLimitPolicyName,
  resolveIdentity: (request: Request) => Promise<RateLimitIdentity> | RateLimitIdentity,
  handler: RouteHandler,
): RouteHandler {
  return async (request, context) => {
    const policy = RATE_LIMIT_POLICIES[policyName];
    const identity = await resolveIdentity(request);
    const limiter = new SlidingWindowRateLimiter(createRedisKv(), {
      limit: policy.limit,
      windowSeconds: policy.windowSeconds,
      prefix: `rl:${policy.name}`,
    });

    const result = await limiter.consume(resolveRateLimitIdentityKey(identity));

    if (!result.success) {
      return NextResponse.json(
        { error: 'Too many requests' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil(result.resetMs / 1000)),
            'X-RateLimit-Limit': String(result.limit),
            'X-RateLimit-Remaining': String(result.remaining),
          },
        },
      );
    }

    const response = await handler(request, context);
    response.headers.set('X-RateLimit-Limit', String(result.limit));
    response.headers.set('X-RateLimit-Remaining', String(result.remaining));
    return response;
  };
}
