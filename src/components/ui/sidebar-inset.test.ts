import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('SidebarInset Roster chrome', () => {
  it('uses border + shadow-sm + rounded-xl, not a ring substitute', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/components/ui/sidebar.tsx'),
      'utf8',
    );

    expect(source).toContain(
      'md:peer-data-[variant=inset]:rounded-xl',
    );
    expect(source).toContain('md:peer-data-[variant=inset]:shadow-sm');
    expect(source).toContain('md:peer-data-[variant=inset]:border');
    expect(source).not.toContain('md:peer-data-[variant=inset]:ring-1');
    expect(source).toContain('const SIDEBAR_WIDTH = "260px"');
    expect(source).toContain('const SIDEBAR_WIDTH_ICON = "3rem"');
  });
});
