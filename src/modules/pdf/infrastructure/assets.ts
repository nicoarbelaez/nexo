import fs from 'node:fs';
import path from 'node:path';

const cache = new Map<string, string>();

export function getAssetDataUrl(relativePath: string): string {
  if (cache.has(relativePath)) return cache.get(relativePath)!;

  const fullPath = path.join(/* turbopackIgnore: true */ process.cwd(), relativePath);
  try {
    const buffer = fs.readFileSync(fullPath);
    const ext = path.extname(relativePath).slice(1).toLowerCase();
    const mime = ext === 'svg' ? 'image/svg+xml' : `image/${ext}`;
    const dataUrl = `data:${mime};base64,${buffer.toString('base64')}`;
    cache.set(relativePath, dataUrl);
    return dataUrl;
  } catch {
    cache.set(relativePath, '');
    return '';
  }
}
