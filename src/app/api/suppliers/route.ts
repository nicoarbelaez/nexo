import {
  createSupplier,
  listSuppliers,
} from '@/modules/suppliers/controllers/list-create-suppliers';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

export const GET = withRateLimit(
  'suppliers-read',
  resolveSessionRateLimitIdentity,
  async (request) => listSuppliers(request),
);

export const POST = withRateLimit(
  'suppliers-write',
  resolveSessionRateLimitIdentity,
  async (request) => createSupplier(request),
);
