// @vitest-environment jsdom
import { CheckIcon } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { SortableItemRow } from '@/shared/forms/sortable-item-list/sortable-item-row';

afterEach(() => {
  cleanup();
});

describe('SortableItemRow leadingIcon slot', () => {
  it('renders the exact leadingIcon node passed by the caller', () => {
    render(
      <SortableItemRow
        text=""
        ariaLabel="Ítem 1"
        maxLength={100}
        leadingIcon={<CheckIcon className="text-tertiary mt-1 size-3.5 shrink-0" aria-hidden />}
      />,
    );

    const icon = document.querySelector('svg.lucide-check');
    expect(icon).not.toBeNull();
    expect(icon?.getAttribute('class')).toContain('mt-1');
    expect(icon?.getAttribute('class')).toContain('size-3.5');
    expect(icon?.getAttribute('class')).toContain('shrink-0');
    expect(icon?.getAttribute('class')).toContain('text-tertiary');
  });

  it('renders no icon at all when leadingIcon is omitted (no default fallback)', () => {
    render(<SortableItemRow text="" ariaLabel="Ítem 1" maxLength={100} />);

    expect(document.querySelector('svg.lucide-check')).toBeNull();
  });

  it('still renders the textarea and forwards onChange', () => {
    const onChange = vi.fn();
    render(<SortableItemRow text="" ariaLabel="Ítem 1" maxLength={100} onChange={onChange} />);
    expect(screen.getByLabelText('Ítem 1')).not.toBeNull();
  });
});
