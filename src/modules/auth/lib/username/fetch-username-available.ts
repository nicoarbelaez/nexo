import { getQueryClient } from '@/shared/lib/query-client';
import { authClient } from '@/modules/auth/services/auth-client';
import {
  AUTH_USERNAME_AVAILABILITY_STALE_MS,
  resolveUsernameAvailabilityError,
  usernameAvailabilityQueryKey,
} from '@/modules/auth/lib/username/username-availability';

async function requestUsernameAvailable(username: string): Promise<boolean> {
  const { data, error } = await authClient.isUsernameAvailable({ username });

  if (error) {
    throw new Error(error.message ?? 'USERNAME_AVAILABILITY_FAILED');
  }

  return Boolean(data?.available);
}

/** Cached + deduped availability check for live validation and submit. */
export async function fetchUsernameAvailable(username: string): Promise<boolean> {
  const queryClient = getQueryClient();

  return queryClient.fetchQuery({
    queryKey: usernameAvailabilityQueryKey(username),
    queryFn: () => requestUsernameAvailable(username),
    staleTime: AUTH_USERNAME_AVAILABILITY_STALE_MS,
  });
}

export async function validateUsernameAvailability(username: string): Promise<string | undefined> {
  try {
    return await resolveUsernameAvailabilityError(username, fetchUsernameAvailable);
  } catch {
    // Don't block signup on transient availability failures.
    return undefined;
  }
}
