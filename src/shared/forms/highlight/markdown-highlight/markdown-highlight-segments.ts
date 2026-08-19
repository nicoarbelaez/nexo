export type MarkdownStyle = 'bold' | 'italic' | 'strike' | 'code' | 'link' | 'heading';

export type MarkdownHighlightSegment = {
  text: string;
  /** Delimiter characters (**, _, ~~, `, [](), #) vs the styled content. */
  role: 'marker' | 'content';
  /** Active styles, e.g. ['bold', 'italic'] for `***text***`. */
  styles: MarkdownStyle[];
};

/** Hard cap: past this length, skip parsing and render plain (perf + v1 scope). */
export const MARKDOWN_HIGHLIGHT_MAX_CHARS = 5000;

const HEADING_LINE = /^(#{1,6})([ \t])(.*)$/;

function content(text: string, styles: MarkdownStyle[]): MarkdownHighlightSegment {
  return { text, role: 'content', styles };
}

function marker(text: string): MarkdownHighlightSegment {
  return { text, role: 'marker', styles: [] };
}

/**
 * Finds a closing delimiter run of exactly `runLength` repeats of `char`,
 * skipping any occurrence that's actually part of a longer run (e.g. a `**`
 * search must not match inside a `***`). Without this, an ambiguous
 * triple-star sequence leaves a dangling single delimiter that would
 * otherwise pair with an unrelated, possibly distant delimiter later in the
 * text (even inside an already-tokenized `code` span), corrupting styling
 * far past where the markdown actually ends.
 */
function findIsolatedRun(text: string, from: number, char: string, runLength: number): number {
  const run = char.repeat(runLength);
  let searchFrom = from;
  while (searchFrom <= text.length - runLength) {
    const found = text.indexOf(run, searchFrom);
    if (found === -1) return -1;
    const before = found > 0 ? text[found - 1] : '';
    const after = text[found + runLength] ?? '';
    if (before !== char && after !== char) return found;
    searchFrom = found + 1;
  }
  return -1;
}

const CODE_SPAN = /(`[^`\n]+`)/;

/**
 * Splits off inline code spans first, so their content is never visible to
 * the emphasis scanner below — otherwise a dangling/ambiguous delimiter
 * earlier in the line could search past a backtick and pair with a `*`/`_`
 * that's meant to be literal code, corrupting styling across the whole rest
 * of the line. Emphasis parsing only ever runs on the plain-text chunks
 * between code spans.
 */
function scanInline(text: string, inherited: MarkdownStyle[]): MarkdownHighlightSegment[] {
  const segments: MarkdownHighlightSegment[] = [];
  for (const part of text.split(CODE_SPAN)) {
    if (part === '') continue;
    if (CODE_SPAN.test(part) && part.startsWith('`') && part.endsWith('`')) {
      segments.push(marker('`'));
      segments.push(content(part.slice(1, -1), [...inherited, 'code']));
      segments.push(marker('`'));
    } else {
      segments.push(...scanEmphasis(part, inherited));
    }
  }
  return segments;
}

/**
 * Scans emphasis/strikethrough/link markdown syntax (no code spans — those
 * are already stripped out by `scanInline`), recursing into matched spans so
 * nesting like `**bold with *italic* inside**` resolves to segments carrying
 * the union of active styles. Delimiters are emitted as their own `marker`
 * segments so callers can style them (typically muted) separately from the
 * styled `content` they wrap.
 */
function scanEmphasis(text: string, inherited: MarkdownStyle[]): MarkdownHighlightSegment[] {
  const segments: MarkdownHighlightSegment[] = [];
  let i = 0;
  let plainStart = 0;

  const flushPlain = (end: number) => {
    if (end > plainStart) segments.push(content(text.slice(plainStart, end), inherited));
  };

  while (i < text.length) {
    const triple = text.startsWith('***', i) ? '***' : text.startsWith('___', i) ? '___' : null;
    if (triple) {
      const close = findIsolatedRun(text, i + 3, triple[0], 3);
      if (close !== -1) {
        flushPlain(i);
        segments.push(marker(triple));
        segments.push(...scanInline(text.slice(i + 3, close), [...inherited, 'bold', 'italic']));
        segments.push(marker(triple));
        i = close + 3;
        plainStart = i;
        continue;
      }
    }

    const bold = text.startsWith('**', i) ? '**' : text.startsWith('__', i) ? '__' : null;
    if (bold) {
      const close = findIsolatedRun(text, i + 2, bold[0], 2);
      if (close !== -1) {
        flushPlain(i);
        segments.push(marker(bold));
        segments.push(...scanInline(text.slice(i + 2, close), [...inherited, 'bold']));
        segments.push(marker(bold));
        i = close + 2;
        plainStart = i;
        continue;
      }
    }

    if (text.startsWith('~~', i)) {
      const close = findIsolatedRun(text, i + 2, '~', 2);
      if (close !== -1) {
        flushPlain(i);
        segments.push(marker('~~'));
        segments.push(...scanInline(text.slice(i + 2, close), [...inherited, 'strike']));
        segments.push(marker('~~'));
        i = close + 2;
        plainStart = i;
        continue;
      }
    }

    // Guard: don't open italic on the first char of a longer run (e.g. an
    // unclosed `**`) — that run already failed as bold/triple above, so
    // treat its first delimiter as literal and let the loop re-evaluate the
    // next one on its own.
    const italic = (text[i] === '*' || text[i] === '_') && text[i + 1] !== text[i] ? text[i] : null;
    if (italic) {
      const close = findIsolatedRun(text, i + 1, italic, 1);
      if (close !== -1 && close > i + 1) {
        flushPlain(i);
        segments.push(marker(italic));
        segments.push(...scanInline(text.slice(i + 1, close), [...inherited, 'italic']));
        segments.push(marker(italic));
        i = close + 1;
        plainStart = i;
        continue;
      }
    }

    if (text[i] === '[') {
      const closeBracket = text.indexOf(']', i + 1);
      if (closeBracket !== -1 && text[closeBracket + 1] === '(') {
        const closeParen = text.indexOf(')', closeBracket + 2);
        if (closeParen !== -1) {
          flushPlain(i);
          segments.push(marker('['));
          segments.push(content(text.slice(i + 1, closeBracket), [...inherited, 'link']));
          segments.push(marker(text.slice(closeBracket, closeParen + 1)));
          i = closeParen + 1;
          plainStart = i;
          continue;
        }
      }
    }

    i += 1;
  }

  flushPlain(text.length);
  return segments;
}

function tokenizeLine(line: string): MarkdownHighlightSegment[] {
  if (line.length === 0) return [];

  const heading = HEADING_LINE.exec(line);
  if (heading) {
    const [, hashes, space, rest] = heading;
    return [marker(hashes + space), ...scanInline(rest, ['heading'])];
  }

  return scanInline(line, []);
}

/**
 * Splits markdown text into marker/content segments for a highlight overlay.
 * Segments always concatenate back to the exact input text, so an overlay
 * rendering them stays character-aligned with the underlying textarea/input.
 */
export function tokenizeMarkdown(text: string): MarkdownHighlightSegment[] {
  if (text.length === 0) return [];
  if (text.length > MARKDOWN_HIGHLIGHT_MAX_CHARS) {
    return [content(text, [])];
  }

  const segments: MarkdownHighlightSegment[] = [];
  for (const part of text.split(/(\n)/)) {
    if (part === '\n') {
      segments.push(content('\n', []));
      continue;
    }
    segments.push(...tokenizeLine(part));
  }
  return segments;
}
