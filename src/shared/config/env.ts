import path from 'node:path';

const isProd = process.env.NODE_ENV === 'production';

function getExecutablePath(): string | undefined {
  if (process.env.CHROME_PATH) {
    return process.env.CHROME_PATH;
  }

  if (!isProd && process.platform === 'win32') {
    return path.join(
      'C:',
      'Program Files',
      'BraveSoftware',
      'Brave-Browser',
      'Application',
      'brave.exe',
    );
  }

  if (isProd) {
    // Debian/Ubuntu package provides `/usr/bin/chromium`
    return '/usr/bin/chromium';
  }

  return undefined;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  isProd,
  executablePath: getExecutablePath(),
  get databaseUrl() {
    return requireEnv('DATABASE_URL');
  },
  get redisUrl() {
    return process.env.REDIS_URL ?? 'redis://localhost:6380';
  },
  get betterAuthSecret() {
    return (
      process.env.BETTER_AUTH_SECRET ??
      (isProd ? requireEnv('BETTER_AUTH_SECRET') : 'dev-only-secret-change-me-32chars!!')
    );
  },
  get betterAuthUrl() {
    return process.env.BETTER_AUTH_URL ?? 'http://localhost:3000';
  },
  get storageProvider() {
    const value = process.env.STORAGE_PROVIDER ?? 'local';
    if (value !== 'local' && value !== 's3') {
      throw new Error(`Invalid STORAGE_PROVIDER: ${value}`);
    }
    return value;
  },
  get storageRoot() {
    return process.env.STORAGE_ROOT ?? path.join(process.cwd(), '.storage');
  },
};
