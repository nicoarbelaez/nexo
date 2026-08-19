import { username } from 'better-auth/plugins/username';

import {
  AUTH_USERNAME_MAX_LENGTH,
  AUTH_USERNAME_MIN_LENGTH,
  matchesUsernamePattern,
} from '@/modules/auth/lib/username/username';

export const usernamePluginOptions = {
  minUsernameLength: AUTH_USERNAME_MIN_LENGTH,
  maxUsernameLength: AUTH_USERNAME_MAX_LENGTH,
} as const;

export function createUsernamePlugin() {
  return username({
    ...usernamePluginOptions,
    usernameValidator: (value) => matchesUsernamePattern(value),
  });
}
