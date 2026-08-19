import fs from 'node:fs';
import path from 'node:path';

import { PDF_TAILWIND_CSS_PATH } from '@/modules/pdf/constants/paths';

let cache: string | null = null;

export function getTailwindCSS(): string {
  if (cache) return cache;
  const filePath = path.join(
    /* turbopackIgnore: true */ process.cwd(),
    PDF_TAILWIND_CSS_PATH,
  );
  cache = fs.readFileSync(filePath, 'utf-8');
  return cache;
}
