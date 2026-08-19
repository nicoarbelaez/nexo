import {
  createQuote,
  listQuotes,
} from '@/modules/quotes/controllers/list-create-quotes';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

export const GET = withRateLimit(
  'quotes-read',
  resolveSessionRateLimitIdentity,
  async (request) => listQuotes(request),
);

export const POST = withRateLimit(
  'quotes-write',
  resolveSessionRateLimitIdentity,
  async (request) => createQuote(request),
);
