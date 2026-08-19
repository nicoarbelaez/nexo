import type { MarkdownHighlightSegment } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-segments';
import { segmentClassName } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-style';

/** Renders tokenized markdown segments as styled spans for an overlay layer. */
export function MarkdownHighlightOverlaySpans({
  segments,
}: {
  segments: MarkdownHighlightSegment[];
}) {
  return segments.map((segment, index) => (
    <span key={index} className={segmentClassName(segment)}>
      {segment.text}
    </span>
  ));
}
