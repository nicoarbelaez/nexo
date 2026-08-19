import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('EntityDataGridFilters layout', () => {
  it('passes Limpiar via Filters actions (beside trigger, chips unchanged)', () => {
    const source = readFileSync(
      resolve(
        process.cwd(),
        'src/shared/table/entity-data-grid/render/entity-data-grid-filters.tsx',
      ),
      'utf8',
    );

    expect(source).toContain('actions={');
    expect(source).toContain('Limpiar');
    expect(source).not.toContain('className="contents"');
    expect(source).not.toContain('order-2');
    expect(source).not.toContain('flex-col gap-2 sm:flex-row');
  });
});
