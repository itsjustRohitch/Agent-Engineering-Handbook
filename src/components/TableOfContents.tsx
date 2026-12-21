export interface TocHeading {
  id: string;
  label: string;
}

interface TableOfContentsProps {
  headings: TocHeading[];
}

export function TableOfContents({ headings }: TableOfContentsProps) {
  if (headings.length === 0) return null;

  return (
    <aside
      aria-label="On this page"
      className="hidden xl:block w-[220px] shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto px-4 py-8 border-l border-slate-800/70"
    >
      <div className="text-xs font-semibold text-slate-300 mb-3">On This Page</div>
      <ul className="space-y-2 text-xs">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="block text-slate-400 hover:text-sky-300 transition-colors leading-snug"
            >
              {h.label}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
