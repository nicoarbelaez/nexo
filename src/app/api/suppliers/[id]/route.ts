import {
  getSupplier,
  softDeleteSupplier,
  updateSupplier,
} from '@/modules/suppliers/controllers/supplier/supplier-by-id';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';
import { withRateLimit } from '@/shared/rate-limit/with-rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export const GET = withRateLimit(
  'suppliers-read',
  resolveSessionRateLimitIdentity,
  async (request, context) => getSupplier(request, context as Ctx),
);

export const PATCH = withRateLimit(
  'suppliers-write',
  resolveSessionRateLimitIdentity,
  async (request, context) => updateSupplier(request, context as Ctx),
);

export const DELETE = withRateLimit(
  'suppliers-write',
  resolveSessionRateLimitIdentity,
  async (request, context) => softDeleteSupplier(request, context as Ctx),
);
