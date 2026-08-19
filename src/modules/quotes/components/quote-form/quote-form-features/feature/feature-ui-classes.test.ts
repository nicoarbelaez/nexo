import { describe, expect, it } from 'vitest';

import {
  featureCardsGridClassName,
  featureColumnHandleClassName,
} from '@/modules/quotes/components/quote-form/quote-form-features/feature/feature-ui-classes';

describe('feature UI classes', () => {
  it('lays cards in a responsive 1 / 2 / 3 column grid', () => {
    expect(featureCardsGridClassName).toContain('grid');
    expect(featureCardsGridClassName).toContain('sm:grid-cols-2');
    expect(featureCardsGridClassName).toContain('lg:grid-cols-3');
  });

  it('overrides KanbanBoard default auto-rows-fr so rows size independently', () => {
    expect(featureCardsGridClassName).toContain('auto-rows-auto');
  });

  it('uses icon-sm density for the column handle, scoped to header hover', () => {
    expect(featureColumnHandleClassName).toContain('size-7');
    expect(featureColumnHandleClassName).not.toContain('size-11');
    expect(featureColumnHandleClassName).toContain(
      'group-hover/feature-header:opacity-100',
    );
  });
});
