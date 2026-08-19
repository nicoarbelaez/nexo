import {
  deleteClientLogo,
  uploadClientLogo,
} from '@/modules/clients/controllers/client/client-logo';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export const POST = withRateLimit(
  'clients-upload',
  resolveSessionRateLimitIdentity,
  async (request, context) => uploadClientLogo(request, context as Ctx),
);

export const DELETE = withRateLimit(
  'clients-upload',
  resolveSessionRateLimitIdentity,
  async (request, context) => deleteClientLogo(request, context as Ctx),
);
