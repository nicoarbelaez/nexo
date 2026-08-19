import { transitionQuoteStatus } from '@/modules/quotes/controllers/quote/quote-actions';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export const POST = withRateLimit(
  'quotes-write',
  resolveSessionRateLimitIdentity,
  async (request, context) =>
    transitionQuoteStatus(request, context as Ctx),
);
