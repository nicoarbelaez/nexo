import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('app shell desktop inset chrome', () => {
  it('keeps the desktop header out of the scroll layer (content cannot paint over it)', () => {
    const shell = readFileSync(
      resolve(process.cwd(), 'src/components/app-shell/app-shell.tsx'),
      'utf8',
    );
    const header = readFileSync(
      resolve(process.cwd(), 'src/components/app-shell/app-inset-header.tsx'),
      'utf8',
    );

    expect(shell).toContain('overflow-hidden');
    expect(shell).toContain('data-slot="app-inset-scroll"');
    expect(shell).toContain('ScrollArea');
    expect(shell).toContain('h-full');
    expect(shell).not.toContain('overflow-y-auto');
    expect(shell).toContain('PageContent');
    expect(shell).toContain('variant="full"');
    expect(header).toContain('bg-background');
    expect(header).not.toContain('sticky');
  });
});
