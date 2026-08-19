export const AUTH_USERNAME_MIN_LENGTH = 3;
export const AUTH_USERNAME_MAX_LENGTH = 30;

/** Matches Better Auth default: alphanumeric, `_`, `.` */
const USERNAME_PATTERN = /^[a-zA-Z0-9_.]+$/;

export function matchesUsernamePattern(username: string): boolean {
  return USERNAME_PATTERN.test(username.trim());
}

export function isValidUsernameFormat(username: string): boolean {
  const value = username.trim();
  return (
    value.length >= AUTH_USERNAME_MIN_LENGTH &&
    value.length <= AUTH_USERNAME_MAX_LENGTH &&
    matchesUsernamePattern(value)
  );
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function isEmailIdentifier(identifier: string): boolean {
  return identifier.trim().includes('@');
}
