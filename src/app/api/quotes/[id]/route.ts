import {
  getQuote,
  softDeleteQuote,
  updateQuote,
} from '@/modules/quotes/controllers/quote/quote-by-id';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export const GET = withRateLimit(
  'quotes-read',
  resolveSessionRateLimitIdentity,
  async (request, context) => getQuote(request, context as Ctx),
);

export const PATCH = withRateLimit(
  'quotes-write',
  resolveSessionRateLimitIdentity,
  async (request, context) => updateQuote(request, context as Ctx),
);

export const DELETE = withRateLimit(
  'quotes-write',
  resolveSessionRateLimitIdentity,
  async (request, context) => softDeleteQuote(request, context as Ctx),
);
