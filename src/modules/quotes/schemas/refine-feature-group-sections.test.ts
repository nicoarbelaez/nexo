import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { refineFeatureGroupSections } from '@/modules/quotes/schemas/refine-feature-group-sections';

function parseSections(sections: unknown) {
  return z
    .object({ sections: z.array(z.any()) })
    .superRefine((value, ctx) =>
      refineFeatureGroupSections(value.sections, ctx),
    )
    .safeParse({ sections });
}

describe('refineFeatureGroupSections', () => {
  it('rejects more than 6 feature groups', () => {
    const sections = Array.from({ length: 7 }, (_, i) => ({
      kind: 'feature_group',
      title: `C${i}`,
      items: [{ text: 'ok' }],
    }));
    const result = parseSections(sections);
    expect(result.success).toBe(false);
  });

  it('rejects feature items over 100 chars or with newlines', () => {
    expect(
      parseSections([
        {
          kind: 'feature_group',
          title: 'A',
          items: [{ text: 'x'.repeat(101) }],
        },
      ]).success,
    ).toBe(false);

    expect(
      parseSections([
        {
          kind: 'feature_group',
          title: 'A',
          items: [{ text: 'a\nb' }],
        },
      ]).success,
    ).toBe(false);
  });

  it('allows icon_list long text and valid feature groups', () => {
    const result = parseSections([
      {
        kind: 'icon_list',
        title: 'Garantía',
        items: [{ text: 'x'.repeat(500), icon: 'shield' }],
      },
      {
        kind: 'feature_group',
        title: 'Bot',
        items: [{ text: 'Hola', icon: 'bot' }],
      },
    ]);
    expect(result.success).toBe(true);
  });
});
