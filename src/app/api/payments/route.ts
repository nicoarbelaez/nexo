import {
  createPayment,
  listPayments,
} from '@/modules/payments/controllers/list-create-payments';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

export const GET = withRateLimit(
  'payments-read',
  resolveSessionRateLimitIdentity,
  async (request) => listPayments(request),
);

export const POST = withRateLimit(
  'payments-write',
  resolveSessionRateLimitIdentity,
  async (request) => createPayment(request),
);
