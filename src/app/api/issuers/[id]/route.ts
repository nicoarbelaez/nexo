import {
  getIssuer,
  updateIssuer,
} from '@/modules/issuers/controllers/issuer/issuer-by-id';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export const GET = withRateLimit(
  'issuers-read',
  resolveSessionRateLimitIdentity,
  async (request, context) => getIssuer(request, context as Ctx),
);

export const PATCH = withRateLimit(
  'issuers-write',
  resolveSessionRateLimitIdentity,
  async (request, context) => updateIssuer(request, context as Ctx),
);
