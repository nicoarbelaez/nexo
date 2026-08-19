import { describe, expect, it } from 'vitest';

import { mergeClientOptions } from '@/modules/quotes/components/quote-form/quote-form-datos/merge-client-options';

describe('mergeClientOptions', () => {
  const listed = [
    { value: 'a', label: 'Acme' },
    { value: 'b', label: 'Beta' },
  ];

  it('returns the listed options when there is no locked client', () => {
    expect(mergeClientOptions(listed)).toEqual(listed);
  });

  it('prepends a locked client that is missing from the active page', () => {
    expect(
      mergeClientOptions(listed, { value: 'locked', label: 'Locked Co' }),
    ).toEqual([
      { value: 'locked', label: 'Locked Co' },
      ...listed,
    ]);
  });

  it('does not duplicate a locked client already in the list', () => {
    expect(
      mergeClientOptions(listed, { value: 'b', label: 'Beta' }),
    ).toEqual(listed);
  });
});
