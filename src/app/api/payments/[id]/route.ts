import { getPayment } from '@/modules/payments/controllers/payment/payment-by-id';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export const GET = withRateLimit(
  'payments-read',
  resolveSessionRateLimitIdentity,
  async (request, context) => getPayment(request, context as Ctx),
);
