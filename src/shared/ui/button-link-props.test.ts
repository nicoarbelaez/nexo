import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function walkTsx(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (entry === 'node_modules' || entry === 'generated') continue;
      walkTsx(full, files);
      continue;
    }
    if (entry.endsWith('.tsx')) files.push(full);
  }
  return files;
}

/**
 * INC-008: shadcn `Button` + Next `Link` via `render` must set
 * `nativeButton={false}` (or `{...buttonLinkProps}`).
 */
describe('Button Link nativeButton convention', () => {
  it('every Button render={<Link ...>} sets nativeButton={false}', () => {
    const root = join(process.cwd(), 'src');
    const violations: string[] = [];

    for (const file of walkTsx(root)) {
      const source = readFileSync(file, 'utf8');
      // Exact Button component — not SidebarMenuButton / Item / etc.
      const buttonTag = /<Button\b[\s\S]*?render=\{<Link[\s\S]*?>/g;
      const matches = source.match(buttonTag) ?? [];

      for (const match of matches) {
        const ok = match.includes('nativeButton={false}') || match.includes('...buttonLinkProps');
        if (!ok) {
          violations.push(file.replace(/\\/g, '/'));
        }
      }
    }

    expect([...new Set(violations)], violations.join('\n')).toEqual([]);
  });
});
