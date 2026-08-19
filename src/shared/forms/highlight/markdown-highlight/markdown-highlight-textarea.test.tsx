// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { MarkdownHighlightTextarea } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-textarea';

afterEach(() => {
  cleanup();
});

describe('MarkdownHighlightTextarea', () => {
  it('takes full width of its flex parent (regression: wrapper needs w-full)', () => {
    const { container } = render(
      <div style={{ display: 'flex' }}>
        <MarkdownHighlightTextarea
          asInput
          variant="ghost"
          value="hola"
          onChange={() => {}}
          aria-label="Ítem"
        />
      </div>,
    );
    const wrapper = container.querySelector('.relative');
    expect(wrapper?.className).toMatch(/\bw-full\b/);
  });

  it('renders the app default font (font-sans), not monospace', () => {
    render(<MarkdownHighlightTextarea value="hola" onChange={() => {}} aria-label="Notas" />);
    expect(screen.getByLabelText('Notas').className).toMatch(/font-sans/);
  });
});
