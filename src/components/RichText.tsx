import { Fragment } from 'react';
import { parseInlineRichText } from '../utils/richText';

interface RichTextProps {
  text: string;
}

export function RichText({ text }: RichTextProps) {
  const segments = parseInlineRichText(text);
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.kind === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-slate-100">
              {seg.value}
            </strong>
          );
        }
        if (seg.kind === 'code') {
          return (
            <code
              key={idx}
              className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[0.88em] text-sky-300 border border-slate-700/70"
            >
              {seg.value}
            </code>
          );
        }
        return <Fragment key={idx}>{seg.value}</Fragment>;
      })}
    </>
  );
}
