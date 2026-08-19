import {
  getClient,
  softDeleteClient,
  updateClient,
} from '@/modules/clients/controllers/client/client-by-id';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export const GET = withRateLimit(
  'clients-read',
  resolveSessionRateLimitIdentity,
  async (request, context) => getClient(request, context as Ctx),
);

export const PATCH = withRateLimit(
  'clients-write',
  resolveSessionRateLimitIdentity,
  async (request, context) => updateClient(request, context as Ctx),
);

export const DELETE = withRateLimit(
  'clients-write',
  resolveSessionRateLimitIdentity,
  async (request, context) => softDeleteClient(request, context as Ctx),
);
