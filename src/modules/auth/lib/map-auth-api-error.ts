const AUTH_API_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Correo o contraseña incorrectos',
  INVALID_USERNAME_OR_PASSWORD: 'Usuario o contraseña incorrectos',
  INVALID_PASSWORD: 'Contraseña incorrecta',
  INVALID_EMAIL: 'Correo electrónico inválido',
  INVALID_USERNAME: 'Usuario inválido',
  USER_NOT_FOUND: 'Correo o contraseña incorrectos',
  USER_ALREADY_EXISTS: 'Ya existe una cuenta con este correo',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Ya existe una cuenta con este correo. Usa otro email.',
  USERNAME_IS_ALREADY_TAKEN: 'Ese usuario ya está en uso. Prueba otro.',
  USERNAME_TOO_SHORT: 'El usuario es demasiado corto',
  USERNAME_TOO_LONG: 'El usuario es demasiado largo',
  EMAIL_NOT_VERIFIED: 'Debes verificar tu correo electrónico',
  PASSWORD_TOO_SHORT: 'La contraseña es demasiado corta',
  PASSWORD_TOO_LONG: 'La contraseña es demasiado larga',
  SESSION_EXPIRED: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  TOO_MANY_REQUESTS: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
  RATE_LIMIT_EXCEEDED: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
};

const AUTH_API_ERROR_BY_MESSAGE: Record<string, string> = {
  'Invalid email or password': AUTH_API_ERROR_MESSAGES.INVALID_EMAIL_OR_PASSWORD,
  'Invalid username or password': AUTH_API_ERROR_MESSAGES.INVALID_USERNAME_OR_PASSWORD,
  'Invalid password': AUTH_API_ERROR_MESSAGES.INVALID_PASSWORD,
  'Invalid email': AUTH_API_ERROR_MESSAGES.INVALID_EMAIL,
  'Username is invalid': AUTH_API_ERROR_MESSAGES.INVALID_USERNAME,
  'User not found': AUTH_API_ERROR_MESSAGES.USER_NOT_FOUND,
  'User already exists.': AUTH_API_ERROR_MESSAGES.USER_ALREADY_EXISTS,
  'User already exists. Use another email.':
    AUTH_API_ERROR_MESSAGES.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL,
  'Username is already taken. Please try another.':
    AUTH_API_ERROR_MESSAGES.USERNAME_IS_ALREADY_TAKEN,
  'Username is too short': AUTH_API_ERROR_MESSAGES.USERNAME_TOO_SHORT,
  'Username is too long': AUTH_API_ERROR_MESSAGES.USERNAME_TOO_LONG,
  'Email not verified': AUTH_API_ERROR_MESSAGES.EMAIL_NOT_VERIFIED,
  'Password too short': AUTH_API_ERROR_MESSAGES.PASSWORD_TOO_SHORT,
  'Password too long': AUTH_API_ERROR_MESSAGES.PASSWORD_TOO_LONG,
};

type AuthApiErrorLike =
  | {
      code?: string | null;
      message?: string | null;
    }
  | null
  | undefined;

export function mapAuthApiError(
  error: AuthApiErrorLike,
  fallback = 'No se pudo completar la autenticación',
): string {
  if (!error) {
    return fallback;
  }

  const code = error.code?.trim();
  if (code && AUTH_API_ERROR_MESSAGES[code]) {
    return AUTH_API_ERROR_MESSAGES[code];
  }

  const message = error.message?.trim();
  if (message && AUTH_API_ERROR_BY_MESSAGE[message]) {
    return AUTH_API_ERROR_BY_MESSAGE[message];
  }

  return fallback;
}
