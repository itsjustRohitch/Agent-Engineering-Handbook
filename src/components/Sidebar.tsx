import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, X } from 'lucide-react';
import { CHAPTER_BY_NUMBER, PARTS } from '../data/curriculum';
import { calculateCompletionPercent } from '../utils/progress';

interface SidebarProps {
  activeChapterId: string | null;
  completedChapters: string[];
  totalChapters: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectOverview: () => void;
  onSelectChapter: (chapterId: string) => void;
}

export function Sidebar({
  activeChapterId,
  completedChapters,
  totalChapters,
  mobileOpen,
  onCloseMobile,
  onSelectOverview,
  onSelectChapter,
}: SidebarProps) {
  const [expandedParts, setExpandedParts] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PARTS.map((p) => [p.id, true]))
  );

  const percent = calculateCompletionPercent(completedChapters.length, totalChapters);

  const togglePart = (partId: string) => {
    setExpandedParts((prev) => ({ ...prev, [partId]: !prev[partId] }));
  };

  const handleSelect = (chapterId: string) => {
    onSelectChapter(chapterId);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0b1221] border-r border-slate-800/90">
      {/* Mobile Drawer Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 lg:hidden">
        <span className="font-display text-sm font-semibold text-slate-100">Curriculum Navigation</span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Progress Tracker */}
      <div className="border-b border-slate-800/80 px-4 py-4">
        <div className="flex items-baseline justify-between text-xs text-slate-400 mb-2">
          <span className="font-medium text-slate-300">Course Progress</span>
          <span className="font-mono tabular-nums text-slate-300" data-testid="sidebar-progress-text">
            {completedChapters.length}/{totalChapters} · {percent}%
          </span>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Curriculum completion progress"
        >
          <div
            className="h-full bg-sky-400 transition-all duration-200"
            style={{ width: `${percent}%` }}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            onSelectOverview();
            onCloseMobile();
          }}
          className={`mt-3 w-full text-left rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
            activeChapterId === null
              ? 'bg-sky-500/15 text-sky-300'
              : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
          }`}
        >
          Curriculum Overview
        </button>
      </div>

      {/* Expandable 14 Parts & 27 Chapters */}
      <nav aria-label="Chapters" className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {PARTS.map((part) => {
          const isOpen = expandedParts[part.id] ?? true;
          const partCompletedCount = part.chapterNumbers.filter((n) => {
            const ch = CHAPTER_BY_NUMBER[n];
            return ch && completedChapters.includes(ch.id);
          }).length;

          return (
            <div key={part.id} className="border-b border-slate-800/50 pb-2 last:border-b-0">
              <button
                type="button"
                onClick={() => togglePart(part.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs font-semibold text-slate-300 hover:bg-slate-800/60 hover:text-white transition-colors"
              >
                <span className="truncate">
                  {part.roman} · {part.title}
                </span>
                <span className="flex items-center gap-1.5 shrink-0 text-slate-500 font-mono tabular-nums text-[11px]">
                  <span>
                    {partCompletedCount}/{part.chapterNumbers.length}
                  </span>
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
              </button>

              {isOpen && (
                <ul className="mt-1 space-y-0.5 pl-1">
                  {part.chapterNumbers.map((num) => {
                    const ch = CHAPTER_BY_NUMBER[num];
                    if (!ch) return null;
                    const isActive = activeChapterId === ch.id;
                    const isDone = completedChapters.includes(ch.id);

                    return (
                      <li key={ch.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(ch.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`group flex w-full items-start gap-2 rounded-md px-2 py-2 text-left text-[13px] leading-snug transition-colors ${
                            isActive
                              ? 'bg-sky-500/15 text-sky-200 font-medium'
                              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                          }`}
                        >
                          <span className="font-mono tabular-nums text-[11px] text-slate-500 mt-0.5 w-5 shrink-0">
                            {String(ch.number).padStart(2, '0')}
                          </span>
                          <span className="flex-1 min-w-0 break-words">{ch.title}</span>
                          {isDone && (
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5"
                              aria-label="Completed"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop persistent left rail */}
      <aside className="hidden lg:block w-[280px] shrink-0 sticky top-14 h-[calc(100vh-3.5rem)]">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[300px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
