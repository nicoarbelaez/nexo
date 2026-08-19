import { describe, expect, it, beforeEach } from 'vitest';

import {
  createFeatureKey,
  MAX_FEATURE_CARDS,
  MAX_FEATURE_ITEMS,
  MAX_FEATURE_ITEM_CHARS,
  resetFeatureKeySeqForTests,
} from '@/modules/quotes/components/quote-form/quote-form-features/item-keys';

describe('feature item keys', () => {
  beforeEach(() => {
    resetFeatureKeySeqForTests();
  });

  it('creates unique keys', () => {
    expect(createFeatureKey()).not.toBe(createFeatureKey());
  });

  it('exports the plan limits', () => {
    expect(MAX_FEATURE_CARDS).toBe(6);
    expect(MAX_FEATURE_ITEMS).toBe(7);
    expect(MAX_FEATURE_ITEM_CHARS).toBe(100);
  });
});
