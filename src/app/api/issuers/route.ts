import {
  createIssuer,
  listIssuers,
} from '@/modules/issuers/controllers/issuer/list-create-issuers';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

export const GET = withRateLimit(
  'issuers-read',
  resolveSessionRateLimitIdentity,
  async (request) => listIssuers(request),
);

export const POST = withRateLimit(
  'issuers-write',
  resolveSessionRateLimitIdentity,
  async (request) => createIssuer(request),
);
