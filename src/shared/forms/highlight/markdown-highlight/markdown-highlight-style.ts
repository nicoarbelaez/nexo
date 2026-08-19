import type {
  MarkdownHighlightSegment,
  MarkdownStyle,
} from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-segments';

const MARKER_CLASS = 'text-muted-foreground/60';

// Both overlay layers use the app's default proportional font (font-sans,
// see markdown-highlight-textarea.tsx / -input.tsx) — not monospace. In a
// proportional font, `bold`/`italic` change a glyph's advance width, so a
// styled segment can drift a few px out of alignment with the invisible
// input/textarea underneath (caret/selection may look slightly off on
// those segments specifically). Accepted trade-off: every input in the app
// shares one typeface instead of Título/Concepto looking visually
// different. Keep styles here to color/decoration/background where
// possible; only bold/italic (semantically required by markdown) pay the
// alignment cost.
const STYLE_CLASS: Record<MarkdownStyle, string> = {
  bold: 'font-semibold',
  italic: 'italic',
  strike: 'line-through text-muted-foreground',
  code: 'bg-muted',
  link: 'text-primary underline underline-offset-2',
  heading: 'font-semibold',
};

export function segmentClassName(segment: MarkdownHighlightSegment) {
  if (segment.role === 'marker') return MARKER_CLASS;
  return segment.styles.map((style) => STYLE_CLASS[style]).join(' ');
}
