import { isValidUsernameFormat, normalizeUsername } from '@/modules/auth/lib/username/username';

export const AUTH_USERNAME_AVAILABILITY_DEBOUNCE_MS = 300;
export const AUTH_USERNAME_AVAILABILITY_STALE_MS = 30_000;

export const USERNAME_TAKEN_MESSAGE = 'Ese usuario ya está en uso. Prueba otro.';

export function usernameAvailabilityQueryKey(username: string) {
  return ['auth', 'username-available', normalizeUsername(username)] as const;
}

export async function resolveUsernameAvailabilityError(
  username: string,
  checkAvailable: (normalizedUsername: string) => Promise<boolean>,
): Promise<string | undefined> {
  if (!isValidUsernameFormat(username)) {
    return undefined;
  }

  const available = await checkAvailable(normalizeUsername(username));
  return available ? undefined : USERNAME_TAKEN_MESSAGE;
}
