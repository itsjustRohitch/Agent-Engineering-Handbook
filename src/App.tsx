import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChapterView } from './components/ChapterView';
import { CurriculumOverview } from './components/CurriculumOverview';
import { SearchModal } from './components/SearchModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ESSENTIAL_CONCEPTS } from './data/conceptsData';
import { ALL_CHAPTERS, CHAPTER_BY_ID } from './data/curriculum';
import { ARCHITECTURE_DIAGRAMS } from './data/diagrams';
import { AGENT_FRAMEWORKS } from './data/frameworksData';
import { GLOSSARY_ENTRIES } from './data/glossaryData';
import { INTERVIEW_QUESTIONS } from './data/interviewData';
import {
  DEFAULT_PROGRESS,
  PROGRESS_STORAGE_KEY,
  toggleChapterCompletion,
  toggleRoadmapStage,
  type LearningProgressState,
} from './utils/progress';
import type { SearchCorpus } from './utils/search';

function loadInitialProgress(): LearningProgressState {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    return {
      completedChapters: Array.isArray(parsed.completedChapters)
        ? parsed.completedChapters.filter((id): id is string => typeof id === 'string')
        : [],
      completedRoadmapStages: Array.isArray(parsed.completedRoadmapStages)
        ? parsed.completedRoadmapStages.filter((n): n is number => typeof n === 'number')
        : [],
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function getInitialChapterFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const paramChapter = params.get('chapter');
    if (paramChapter && CHAPTER_BY_ID[paramChapter]) return paramChapter;

    const hash = window.location.hash.replace(/^#/, '');
    if (hash && CHAPTER_BY_ID[hash]) return hash;
  } catch {
    // ignore URL read errors
  }
  return null;
}

export default function App() {
  const [activeChapterId, setActiveChapterId] = useState<string | null>(() =>
    getInitialChapterFromUrl()
  );
  const [progress, setProgress] = useState<LearningProgressState>(() => loadInitialProgress());
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persist progress state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  // Global Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync URL hash for bookmarkable chapter views
  useEffect(() => {
    try {
      const nextHash = activeChapterId ? `#${activeChapterId}` : '';
      if (window.location.hash !== nextHash) {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}${nextHash}`
        );
      }
    } catch {
      // ignore history errors in sandboxed iframes
    }
  }, [activeChapterId]);

  const searchCorpus: SearchCorpus = useMemo(
    () => ({
      chapters: ALL_CHAPTERS,
      glossary: GLOSSARY_ENTRIES,
      frameworks: AGENT_FRAMEWORKS,
      interviews: INTERVIEW_QUESTIONS,
      concepts: ESSENTIAL_CONCEPTS,
      diagrams: ARCHITECTURE_DIAGRAMS,
    }),
    []
  );

  const handleSelectOverview = useCallback(() => {
    setActiveChapterId(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleNavigate = useCallback((chapterId: string, anchor?: string) => {
    if (!CHAPTER_BY_ID[chapterId]) return;
    setActiveChapterId(chapterId);
    setMobileMenuOpen(false);

    if (anchor) {
      window.setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleToggleComplete = useCallback((chapterId: string) => {
    setProgress((prev) => toggleChapterCompletion(prev, chapterId));
  }, []);

  const handleToggleRoadmapStage = useCallback((stage: number) => {
    setProgress((prev) => toggleRoadmapStage(prev, stage));
  }, []);

  const handleQuizScore = useCallback((chapterId: string, correct: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      quizScores: {
        ...prev.quizScores,
        [chapterId]: { correct, total },
      },
    }));
  }, []);

  const activeChapter = activeChapterId ? CHAPTER_BY_ID[activeChapterId] ?? null : null;
  const activeIndex = activeChapter
    ? ALL_CHAPTERS.findIndex((c) => c.id === activeChapter.id)
    : -1;
  const prevChapter = activeIndex > 0 ? ALL_CHAPTERS[activeIndex - 1] : null;
  const nextChapter =
    activeIndex >= 0 && activeIndex < ALL_CHAPTERS.length - 1
      ? ALL_CHAPTERS[activeIndex + 1]
      : null;

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-100 antialiased selection:bg-sky-500/30 selection:text-sky-100">
      <TopBar
        activeView={activeChapterId ?? 'overview'}
        onSelectOverview={handleSelectOverview}
        onSelectChapter={(id) => handleNavigate(id)}
        onOpenSearch={() => setSearchOpen(true)}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className="mx-auto flex max-w-[1600px] min-h-[calc(100vh-3.5rem)]">
        <Sidebar
          activeChapterId={activeChapterId}
          completedChapters={progress.completedChapters}
          totalChapters={ALL_CHAPTERS.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onSelectOverview={handleSelectOverview}
          onSelectChapter={(id) => handleNavigate(id)}
        />

        <main className="flex-1 min-w-0">
          {activeChapter ? (
            <ChapterView
              key={activeChapter.id}
              chapter={activeChapter}
              prevChapter={prevChapter}
              nextChapter={nextChapter}
              isCompleted={progress.completedChapters.includes(activeChapter.id)}
              completedRoadmapStages={progress.completedRoadmapStages}
              onToggleComplete={handleToggleComplete}
              onToggleRoadmapStage={handleToggleRoadmapStage}
              onSelectChapter={(id) => handleNavigate(id)}
              onQuizScore={handleQuizScore}
            />
          ) : (
            <CurriculumOverview
              completedChapters={progress.completedChapters}
              onSelectChapter={(id) => handleNavigate(id)}
            />
          )}
        </main>
      </div>

      <SearchModal
        open={searchOpen}
        corpus={searchCorpus}
        onClose={() => setSearchOpen(false)}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
