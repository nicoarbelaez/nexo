import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const GEOMETRY_TOKEN_NAMES = [
  '--radius',
  '--spacing',
  '--control-height',
  '--touch-target',
  '--header-height',
  '--checkbox-size',
  '--meter-bar-height',
  '--form-feedback-gap',
  '--tracking-normal',
  '--shadow-x',
  '--shadow-y',
  '--shadow-blur',
  '--shadow-spread',
  '--shadow-opacity',
  '--shadow-color',
  '--shadow-2xs',
  '--shadow-xs',
  '--shadow-sm',
  '--shadow',
  '--shadow-md',
  '--shadow-lg',
  '--shadow-xl',
  '--shadow-2xl',
  '--font-sans',
  '--font-serif',
  '--font-mono',
] as const;

function extractDarkBlock(css: string): string {
  const match = css.match(/\.dark\s*\{([\s\S]*?)\n\}/);
  if (!match?.[1]) {
    throw new Error('Could not find .dark { ... } block in globals.css');
  }
  return match[1];
}

describe('theme geometry invariants', () => {
  it('keeps radius, spacing, shadows and fonts out of .dark (colors only)', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/app/globals.css'),
      'utf8',
    );
    const darkBlock = extractDarkBlock(css);

    for (const token of GEOMETRY_TOKEN_NAMES) {
      expect(darkBlock, `${token} must not be redefined in .dark`).not.toMatch(
        new RegExp(`${token.replace(/-/g, '\\-')}\\s*:`),
      );
    }

    expect(css).toMatch(/:root\s*\{[\s\S]*?--radius:\s*\.625rem/);
  });

  it('keeps Roster popover elevation on shadow-md (not a flattened sm clone)', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/app/globals.css'),
      'utf8',
    );

    expect(css).toMatch(
      /--shadow-md:\s*0 4px 6px -1px rgb\(0 0 0 \/ 0\.1\),\s*0 2px 4px -2px rgb\(0 0 0 \/ 0\.1\)/,
    );
    expect(css).toMatch(
      /--shadow-lg:\s*0 10px 15px -3px rgb\(0 0 0 \/ 0\.1\),\s*0 4px 6px -4px rgb\(0 0 0 \/ 0\.1\)/,
    );
    expect(css).not.toMatch(
      /@theme inline \{[\s\S]*--shadow-md:\s*var\(--shadow-md\)/,
    );
  });

  it('uses Roster oklch neutrals so light and dark share the same scale', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/app/globals.css'),
      'utf8',
    );
    const root = css.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
    const dark = extractDarkBlock(css);

    expect(root).toContain('--background: oklch(100% 0 0)');
    expect(root).toContain('--sidebar: oklch(98.5% 0 0)');
    expect(dark).toContain('--background: oklch(14.5% 0 0)');
    expect(dark).toContain('--sidebar: oklch(20.5% 0 0)');
    expect(dark).toContain('--border: oklch(100% 0 0 / .1)');
  });

  it('does not use dark-only interaction recipes in dropdown items', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/components/ui/dropdown-menu/item-classes.ts'),
      'utf8',
    );

    expect(source).toContain('hover:bg-accent');
    expect(source).toContain('data-highlighted:bg-accent');
    expect(source).not.toContain('dark:');
  });

  it('gives dropdown popovers Roster shadow-md plus foreground ring', () => {
    const source = readFileSync(
      resolve(
        process.cwd(),
        'src/components/ui/dropdown-menu/dropdown-menu.tsx',
      ),
      'utf8',
    );

    expect(source).toContain('popoverElevationClass');
    expect(source).not.toMatch(
      /Popup[\s\S]*scroll-fade[\s\S]*shadow-md/,
    );
  });

  it('keeps inset canvas distinct from content so shadow-sm is visible', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/app/globals.css'),
      'utf8',
    );
    const root = css.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
    const dark = extractDarkBlock(css);

    const read = (block: string, name: string) => {
      const match = block.match(new RegExp(`${name.replace(/-/g, '\\-')}\\s*:\\s*([^;]+);`));
      return match?.[1]?.trim() ?? '';
    };

    expect(read(root, '--sidebar')).not.toBe(read(root, '--background'));
    expect(read(dark, '--sidebar')).not.toBe(read(dark, '--background'));
  });
});
