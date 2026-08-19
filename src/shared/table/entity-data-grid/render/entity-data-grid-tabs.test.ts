import { describe, expect, it } from 'vitest';

import { shouldShowTabCount } from '@/shared/table/entity-data-grid/render/entity-data-grid-tabs';

describe('shouldShowTabCount', () => {
  it('hides the badge when the server did not send a count', () => {
    expect(shouldShowTabCount(undefined)).toBe(false);
  });

  it('shows the badge for zero as well as positive counts', () => {
    expect(shouldShowTabCount(0)).toBe(true);
    expect(shouldShowTabCount(14)).toBe(true);
  });
});
