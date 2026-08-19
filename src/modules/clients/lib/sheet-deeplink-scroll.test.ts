import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('client sheet deeplink navigation', () => {
  it('opens create/edit sheets without scrolling the page to top', () => {
    const list = readFileSync(
      resolve(
        process.cwd(),
        'src/modules/clients/components/clients/clients-list-view.tsx',
      ),
      'utf8',
    );
    const detail = readFileSync(
      resolve(
        process.cwd(),
        'src/modules/clients/components/client-detail/client-detail-view.tsx',
      ),
      'utf8',
    );

    expect(list).toContain("router.replace(qs ? `/clients?${qs}` : '/clients', { scroll: false })");
    expect(detail).toContain('scroll: false');
  });
});
