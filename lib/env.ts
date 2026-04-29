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
    return '/usr/bin/chromium-browser';
  }

  return undefined;
}

export const env = {
  isProd,
  executablePath: getExecutablePath(),
};
