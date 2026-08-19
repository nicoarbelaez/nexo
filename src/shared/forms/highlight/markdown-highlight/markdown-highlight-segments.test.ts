import { describe, expect, it } from 'vitest';

import {
  MARKDOWN_HIGHLIGHT_MAX_CHARS,
  tokenizeMarkdown,
  type MarkdownHighlightSegment,
} from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-segments';

function textOf(segments: MarkdownHighlightSegment[]) {
  return segments.map((s) => s.text).join('');
}

describe('tokenizeMarkdown', () => {
  it('returns a single plain content segment for text with no markdown', () => {
    expect(tokenizeMarkdown('hola mundo')).toEqual([
      { text: 'hola mundo', role: 'content', styles: [] },
    ]);
  });

  it('always reconstructs the exact original text (overlay must mirror textarea)', () => {
    const input = 'Hola **mundo** con `codigo` y _cursiva_ y ~~tachado~~ y [link](url)\n# Titulo';
    expect(textOf(tokenizeMarkdown(input))).toBe(input);
  });

  it('splits bold into marker + content segments, for ** and __', () => {
    expect(tokenizeMarkdown('**bold**')).toEqual([
      { text: '**', role: 'marker', styles: [] },
      { text: 'bold', role: 'content', styles: ['bold'] },
      { text: '**', role: 'marker', styles: [] },
    ]);
    expect(tokenizeMarkdown('__bold__').map((s) => s.styles)).toEqual([[], ['bold'], []]);
  });

  it('splits italic into marker + content segments, for * and _', () => {
    expect(tokenizeMarkdown('*italic*')).toEqual([
      { text: '*', role: 'marker', styles: [] },
      { text: 'italic', role: 'content', styles: ['italic'] },
      { text: '*', role: 'marker', styles: [] },
    ]);
    expect(tokenizeMarkdown('_italic_').map((s) => s.role)).toEqual([
      'marker',
      'content',
      'marker',
    ]);
  });

  it('splits strikethrough into marker + content segments', () => {
    expect(tokenizeMarkdown('~~gone~~')).toEqual([
      { text: '~~', role: 'marker', styles: [] },
      { text: 'gone', role: 'content', styles: ['strike'] },
      { text: '~~', role: 'marker', styles: [] },
    ]);
  });

  it('applies both bold and italic for *** and ___', () => {
    expect(tokenizeMarkdown('***both***')).toEqual([
      { text: '***', role: 'marker', styles: [] },
      { text: 'both', role: 'content', styles: ['bold', 'italic'] },
      { text: '***', role: 'marker', styles: [] },
    ]);
  });

  it('unions styles when italic is nested inside bold', () => {
    const segments = tokenizeMarkdown('**bold with *italic* inside**');
    expect(textOf(segments)).toBe('**bold with *italic* inside**');
    const italicContent = segments.find((s) => s.role === 'content' && s.text === 'italic');
    expect(italicContent?.styles).toEqual(['bold', 'italic']);
    const plainInsideBold = segments.find((s) => s.role === 'content' && s.text === 'bold with ');
    expect(plainInsideBold?.styles).toEqual(['bold']);
  });

  it('does not let a dangling delimiter from an ambiguous *** run corrupt later text', () => {
    // "**bold with *nested***" is ambiguous: the trailing *** could close the
    // nested italic then leave the bold unclosed, or vice versa. Either
    // reading is fine, but a leftover single "*" must NEVER pair with a
    // distant, unrelated "*" later in the string (e.g. inside a `code` span).
    const input = '**bold with *nested*** and then `a * b` stays code';
    const segments = tokenizeMarkdown(input);
    expect(textOf(segments)).toBe(input);

    const codeContent = segments.find((s) => s.role === 'content' && s.styles.includes('code'));
    expect(codeContent?.text).toBe('a * b');

    // Nothing past the ambiguous run should end up italic/bold — nothing
    // should span all the way from "bold with" to the code span.
    const spansThen = segments.find((s) => s.role === 'content' && s.text.includes('then'));
    expect(spansThen?.styles).toEqual([]);
  });

  it('detects inline code and does not parse markdown markers inside it', () => {
    expect(tokenizeMarkdown('`**not bold**`')).toEqual([
      { text: '`', role: 'marker', styles: [] },
      { text: '**not bold**', role: 'content', styles: ['code'] },
      { text: '`', role: 'marker', styles: [] },
    ]);
  });

  it('detects links, splitting label content from marker syntax', () => {
    expect(tokenizeMarkdown('see [docs](https://example.com)')).toEqual([
      { text: 'see ', role: 'content', styles: [] },
      { text: '[', role: 'marker', styles: [] },
      { text: 'docs', role: 'content', styles: ['link'] },
      { text: '](https://example.com)', role: 'marker', styles: [] },
    ]);
  });

  it('treats a heading line as marker (hashes) + heading content, up to h6', () => {
    expect(tokenizeMarkdown('### Section')).toEqual([
      { text: '### ', role: 'marker', styles: [] },
      { text: 'Section', role: 'content', styles: ['heading'] },
    ]);
    expect(tokenizeMarkdown('####### Not a heading')[0]).toEqual({
      text: '####### Not a heading',
      role: 'content',
      styles: [],
    });
  });

  it('preserves newlines as plain content segments across multiple lines', () => {
    const segments = tokenizeMarkdown('# Title\n**bold** line');
    expect(segments).toEqual([
      { text: '# ', role: 'marker', styles: [] },
      { text: 'Title', role: 'content', styles: ['heading'] },
      { text: '\n', role: 'content', styles: [] },
      { text: '**', role: 'marker', styles: [] },
      { text: 'bold', role: 'content', styles: ['bold'] },
      { text: '**', role: 'marker', styles: [] },
      { text: ' line', role: 'content', styles: [] },
    ]);
  });

  it('falls back to a single plain content segment past the max char guard', () => {
    const long = '*'.repeat(MARKDOWN_HIGHLIGHT_MAX_CHARS + 1);
    expect(tokenizeMarkdown(long)).toEqual([{ text: long, role: 'content', styles: [] }]);
  });

  it('returns an empty array for empty input', () => {
    expect(tokenizeMarkdown('')).toEqual([]);
  });
});
