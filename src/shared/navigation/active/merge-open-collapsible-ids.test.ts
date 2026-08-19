import { describe, expect, it } from 'vitest';

import { mergeOpenCollapsibleIds } from '@/shared/navigation/active/merge-open-collapsible-ids';

describe('mergeOpenCollapsibleIds', () => {
  it('keeps user-opened ids and always includes required active parents', () => {
    expect(mergeOpenCollapsibleIds(['docs', 'settings'], ['docs', 'billing'])).toEqual([
      'docs',
      'settings',
      'billing',
    ]);
  });

  it('dedupes ids', () => {
    expect(mergeOpenCollapsibleIds(['docs'], ['docs'])).toEqual(['docs']);
  });

  it('works when the user has nothing open yet', () => {
    expect(mergeOpenCollapsibleIds([], ['docs'])).toEqual(['docs']);
  });
});
