export interface RichTextSegment {
  kind: 'text' | 'bold' | 'code';
  value: string;
}

/**
 * Parses safe inline formatting (`**bold**` and `` `code` ``) into structured segments
 * for React JSX rendering without raw HTML injection.
 */
export function parseInlineRichText(input: string): RichTextSegment[] {
  if (!input) return [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const segments: RichTextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'text', value: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ kind: 'bold', value: token.slice(2, -2) });
    } else if (token.startsWith('`') && token.endsWith('`')) {
      segments.push({ kind: 'code', value: token.slice(1, -1) });
    } else {
      segments.push({ kind: 'text', value: token });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ kind: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}
