import { restoreClient } from '@/modules/clients/controllers/client/client-by-id';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export const POST = withRateLimit(
  'clients-write',
  resolveSessionRateLimitIdentity,
  async (request, context) => restoreClient(request, context as Ctx),
);
