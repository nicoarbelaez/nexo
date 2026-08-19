'use client';

import type { ComponentProps } from 'react';

import { Input } from '@/components/ui/input';
import { inputChromeClassName } from '@/components/ui/input-chrome';
import { cn } from '@/lib/utils';
import { MarkdownHighlightOverlaySpans } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-overlay-spans';
import { tokenizeMarkdown } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-segments';
import { useMarkdownHighlightOverlayScroll } from '@/shared/forms/highlight/markdown-highlight/use-markdown-highlight-overlay-scroll';

export type MarkdownHighlightInputProps = ComponentProps<typeof Input> & {
  value: string;
};

/**
 * Drop-in Input replacement that renders a markdown-highlighted overlay
 * behind a transparent-text input (same technique as
 * MarkdownHighlightTextarea, single-line: no wrapping, horizontal scroll
 * sync only). Opt-in: use in place of `Input` wherever markdown
 * highlighting should be active.
 *
 * The overlay's box model comes from `inputChromeClassName` — the exact
 * function `Input` itself uses — so it can never drift from whatever
 * `variant`/`underline` the caller picks. Same `font-sans` on both layers
 * (app default, see AGENTS.md "Nunca cambiar el estilo de un input sin que
 * se pida") — this is deliberately NOT monospace: keep it explicit so the
 * two layers' typography can't silently diverge again.
 */
export function MarkdownHighlightInput({
  value,
  className,
  variant,
  underline,
  onScroll,
  ...props
}: MarkdownHighlightInputProps) {
  const { overlayRef, syncOverlayScroll } =
    useMarkdownHighlightOverlayScroll<HTMLInputElement>(onScroll);
  const segments = tokenizeMarkdown(value);

  return (
    <div className="relative w-full min-w-0">
      <div
        ref={overlayRef}
        aria-hidden
        className={cn(
          // flex is safe here (unlike the textarea overlay): single-line,
          // nowrap, no line-wrapping decision for flex to disagree with —
          // it's only used to vertically center, matching how browsers
          // center <input> text by default via their UA flex styles.
          'pointer-events-none absolute inset-0 flex items-center overflow-hidden font-sans whitespace-pre',
          inputChromeClassName({ variant, underline }),
          'border-transparent',
          className,
        )}
      >
        <MarkdownHighlightOverlaySpans segments={segments} />
      </div>
      <Input
        {...props}
        variant={variant}
        underline={underline}
        value={value}
        onScroll={syncOverlayScroll}
        className={cn(
          'caret-foreground relative z-10 bg-transparent font-sans text-transparent',
          className,
        )}
      />
    </div>
  );
}
