'use client';

import type { ComponentProps } from 'react';

import { inputChromeClassName } from '@/components/ui/input-chrome';
import { Textarea, textareaVariants } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { MarkdownHighlightOverlaySpans } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-overlay-spans';
import { tokenizeMarkdown } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-segments';
import { useMarkdownHighlightOverlayScroll } from '@/shared/forms/highlight/markdown-highlight/use-markdown-highlight-overlay-scroll';

export type MarkdownHighlightTextareaProps = ComponentProps<typeof Textarea> & {
  value: string;
};

/**
 * Drop-in Textarea replacement that renders a markdown-highlighted overlay
 * behind a transparent-text textarea (OverType-style technique). Opt-in:
 * use in place of `Textarea` wherever markdown highlighting should be
 * active. Supports the same `variant` / `underline` / `asInput` props as
 * `Textarea` — the overlay's box model is derived from the *same* chrome
 * functions the real control uses (`textareaVariants` for the default
 * multi-line box, `inputChromeClassName` for `asInput`), never a
 * hand-duplicated class string, so a caller picking a different variant
 * (e.g. `asInput variant="ghost"` for a single-row list item) can't drift
 * the overlay out of alignment.
 *
 * Both layers render `font-sans` (app default) — deliberately NOT
 * monospace (see AGENTS.md "Nunca cambiar el estilo de un input sin que se
 * pida"). Trade-off: `**bold**`/`*italic*` segments can shift a few px out
 * of alignment with the invisible textarea underneath in a proportional
 * font (glyph widths change with weight/style) — accepted so every input
 * in the app shares one typeface; monospace would fix that drift but at
 * the cost of Título/Concepto visually diverging from every other field.
 */
export function MarkdownHighlightTextarea({
  value,
  className,
  variant,
  underline,
  asInput = false,
  onScroll,
  ...props
}: MarkdownHighlightTextareaProps) {
  const { overlayRef, syncOverlayScroll } =
    useMarkdownHighlightOverlayScroll<HTMLTextAreaElement>(onScroll);
  const segments = tokenizeMarkdown(value);

  // NOTE: deliberately no `flex`/`field-sizing-content` from the real
  // chrome on the overlay `<div>` — it has real `<span>` children (unlike a
  // textarea), and `flex` lays those out as row items instead of flowing
  // text, breaking wrapping entirely. `block` overrides it either way.
  const boxClassName = asInput
    ? cn(
        inputChromeClassName({ variant, underline }),
        'h-auto! min-h-(--control-height) resize-none overflow-y-hidden',
      )
    : cn(textareaVariants({ variant }), 'block');

  return (
    <div className="relative w-full min-w-0">
      <div
        ref={overlayRef}
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 overflow-hidden font-sans wrap-break-word whitespace-pre-wrap',
          boxClassName,
          'border-transparent',
          className,
        )}
      >
        <MarkdownHighlightOverlaySpans segments={segments} />
      </div>
      <Textarea
        {...props}
        variant={variant}
        underline={underline}
        asInput={asInput}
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
