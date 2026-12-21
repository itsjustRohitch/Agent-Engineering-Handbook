import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { SearchResultItem } from '../types/curriculum';
import { searchHandbook, type SearchCorpus } from '../utils/search';

interface SearchModalProps {
  open: boolean;
  corpus: SearchCorpus;
  onClose: () => void;
  onNavigate: (chapterId: string, anchor?: string) => void;
}

const FILTER_OPTIONS: { id: SearchResultItem['type'] | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'chapter', label: 'Chapters' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'framework', label: 'Frameworks' },
  { id: 'code', label: 'Code' },
  { id: 'security', label: 'Security' },
  { id: 'diagram', label: 'Diagrams' },
  { id: 'interview', label: 'Interviews' },
];

const QUICK_QUERIES = ['MCP', 'Prompt Injection', 'Hybrid RAG', 'LangGraph', 'Idempotency', 'HITL'];

export function SearchModal({ open, corpus, onClose, onNavigate }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<SearchResultItem['type'] | 'all'>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(
    () => searchHandbook(query, corpus, filterType, 30),
    [query, corpus, filterType]
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-[10vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Global handbook search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-700 bg-[#0d1424] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
          <Search className="h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />
          <label htmlFor="global-search-input" className="sr-only">
            Search chapters, definitions, frameworks, code, and security concepts
          </label>
          <input
            ref={inputRef}
            id="global-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapters, glossary terms, frameworks, code, security..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded px-2 py-1 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            Esc
          </button>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-800/80 px-4 py-2">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilterType(opt.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filterType === opt.id
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-3">
          {!query.trim() ? (
            <div className="px-3 py-6 text-center">
              <p className="text-sm text-slate-400 mb-3">
                Search across 27 chapters, 105 glossary entries, 9 frameworks, 14 diagrams, and 52 interview Q&amp;As.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {QUICK_QUERIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuery(q)}
                    className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-sky-500/60 hover:text-white transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-slate-400">
              No matches found for &ldquo;{query}&rdquo;. Try broader terms such as RAG, MCP, security, or checkpointing.
            </div>
          ) : (
            <ul className="space-y-1" data-testid="search-results-list">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(item.chapterId, item.sectionAnchor);
                      onClose();
                    }}
                    className="flex w-full flex-col gap-0.5 rounded-lg px-3 py-2.5 text-left hover:bg-slate-800/80 transition-colors"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-medium text-slate-100">{item.title}</span>
                      <span className="font-mono text-[11px] text-sky-400 shrink-0 capitalize">
                        {item.type}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 line-clamp-1">{item.subtitle}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
