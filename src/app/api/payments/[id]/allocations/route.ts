import { createPaymentAllocation } from '@/modules/payments/controllers/payment/payment-allocations';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export const POST = withRateLimit(
  'payments-write',
  resolveSessionRateLimitIdentity,
  async (request, context) => createPaymentAllocation(request, context as Ctx),
);
