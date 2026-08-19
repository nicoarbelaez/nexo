import { auth } from '@/modules/auth/services/auth';
import { getClientIp, type RateLimitIdentity } from '@/shared/rate-limit/with-rate-limit';

export async function resolveSessionRateLimitIdentity(
  request: Request,
): Promise<RateLimitIdentity> {
  const session = await auth.api.getSession({ headers: request.headers });
  return {
    userId: session?.user?.id ?? null,
    ip: getClientIp(request),
  };
}
