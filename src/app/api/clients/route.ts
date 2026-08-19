import {
  createClient,
  listClients,
} from '@/modules/clients/controllers/list-create-clients';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

export const GET = withRateLimit(
  'clients-read',
  resolveSessionRateLimitIdentity,
  async (request) => listClients(request),
);

export const POST = withRateLimit(
  'clients-write',
  resolveSessionRateLimitIdentity,
  async (request) => createClient(request),
);
