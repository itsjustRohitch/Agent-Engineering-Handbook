import { Menu, Search } from 'lucide-react';

interface TopBarProps {
  activeView: string;
  onSelectOverview: () => void;
  onSelectChapter: (chapterId: string) => void;
  onOpenSearch: () => void;
  onToggleMobileMenu: () => void;
}

const NAV_ITEMS = [
  { label: 'Curriculum', target: 'overview' },
  { label: 'Diagrams', target: 'ch-25' },
  { label: 'Glossary', target: 'ch-24' },
  { label: 'Interviews', target: 'ch-26' },
  { label: 'Roadmap', target: 'ch-27' },
] as const;

export function TopBar({
  activeView,
  onSelectOverview,
  onSelectChapter,
  onOpenSearch,
  onToggleMobileMenu,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-slate-800/90 bg-[#080d18]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-8 px-4 lg:px-6">
        {/* Zone 1: Brand wordmark (single line, no attached subtitle/badges) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onSelectOverview}
            className="font-display text-lg font-semibold tracking-tight text-slate-100 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            Agentic Engineering
          </button>
        </div>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.target === 'overview'
                ? activeView === 'overview'
                : activeView === item.target;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() =>
                  item.target === 'overview'
                    ? onSelectOverview()
                    : onSelectChapter(item.target)
                }
                className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'border-sky-400 text-sky-300'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search handbook"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-3.5 text-sm font-medium text-slate-200 hover:border-sky-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>Search</span>
            <kbd className="hidden sm:inline font-mono text-xs text-slate-400">⌘K</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
