import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ALL_CHAPTERS, CHAPTER_BY_NUMBER, PARTS } from '../data/curriculum';
import { calculateCompletionPercent } from '../utils/progress';

interface CurriculumOverviewProps {
  completedChapters: string[];
  onSelectChapter: (chapterId: string) => void;
}

export function CurriculumOverview({ completedChapters, onSelectChapter }: CurriculumOverviewProps) {
  const percent = calculateCompletionPercent(completedChapters.length, ALL_CHAPTERS.length);
  const nextUnread =
    ALL_CHAPTERS.find((c) => !completedChapters.includes(c.id)) ?? ALL_CHAPTERS[0];

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 lg:px-10 lg:py-12 space-y-12">
      {/* Hero Section */}
      <header className="space-y-5 border-b border-slate-800/90 pb-10">
        <div className="text-xs font-medium text-sky-400">
          Interactive Engineering Textbook · 14 Parts · 27 Chapters · Python 3.11+ &amp; Production Security
        </div>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-50 leading-[1.12] max-w-3xl">
          Agentic AI &amp; Agent Engineering — From Zero to Production
        </h1>
        <p className="text-base text-slate-300 leading-relaxed max-w-3xl">
          A complete technical curriculum taking you from Transformer inference and bounded execution loops through tool calling, hybrid RAG, multi-agent systems, Model Context Protocol (MCP), 8-layer defense-in-depth security, systematic evaluation, and Kubernetes deployment.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onSelectChapter(nextUnread.id)}
            className="inline-flex h-11 max-w-full items-center gap-2 rounded-md bg-sky-500 px-5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
          >
            <span className="truncate">
              {completedChapters.length === 0
                ? 'Start Chapter 1: Foundations'
                : `Continue Ch ${nextUnread.number}: ${nextUnread.title}`}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectChapter('ch-17')}
            className="inline-flex h-11 max-w-full items-center gap-2 rounded-md border border-slate-700 bg-[#0d1424] px-4 text-sm font-medium text-slate-200 hover:border-sky-500/60 hover:text-white transition-colors"
          >
            <span className="truncate">Explore Security Deep-Dive (Ch 17)</span>
          </button>
        </div>

        {/* Clean Unboxed Quantitative Scope Strip */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-slate-800/70">
          <div>
            <dt className="text-xs text-slate-400">Curriculum Chapters</dt>
            <dd className="font-mono text-2xl font-semibold tabular-nums text-slate-100 mt-0.5">27</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Interactive Diagrams</dt>
            <dd className="font-mono text-2xl font-semibold tabular-nums text-slate-100 mt-0.5">14</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Glossary &amp; Interview Bank</dt>
            <dd className="font-mono text-2xl font-semibold tabular-nums text-slate-100 mt-0.5">157+</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Your Completion</dt>
            <dd className="font-mono text-2xl font-semibold tabular-nums text-sky-400 mt-0.5">
              {percent}% ({completedChapters.length}/27)
            </dd>
          </div>
        </dl>
      </header>

      {/* Core Architectural Philosophy */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-slate-100">
          First-Principles Architectural Discipline
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="min-w-0 rounded-lg border border-slate-800 bg-[#0d1424] p-5 space-y-2">
            <h3 className="font-display text-sm font-semibold text-sky-300">
              Probabilistic Core, Deterministic Envelope
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              An LLM proposes plans and JSON tool arguments; deterministic application code owns authentication, schema validation, execution, checkpointing, and termination caps.
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-slate-800 bg-[#0d1424] p-5 space-y-2">
            <h3 className="font-display text-sm font-semibold text-amber-300">
              Security Enforced in Code, Never Prompts
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every chapter integrates least privilege, tool allowlists, tenant ACL pre-filtering, sandboxing, and cryptographic Human-in-the-Loop approvals as first-class design requirements.
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-slate-800 bg-[#0d1424] p-5 space-y-2">
            <h3 className="font-display text-sm font-semibold text-emerald-300">
              Minimum Sufficient Autonomy
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              More autonomy does not automatically mean better engineering. Learn exactly when to ship pure deterministic code, bounded AI workflows, single agents, or multi-agent supervisors.
            </p>
          </div>
        </div>
      </section>

      {/* Complete 14-Part Curriculum Index */}
      <section className="space-y-5">
        <h2 className="font-display text-xl font-semibold text-slate-100">
          Complete 14-Part Curriculum Index
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {PARTS.map((part) => (
            <div
              key={part.id}
              className="min-w-0 rounded-lg border border-slate-800 bg-[#0d1424] p-5 space-y-3"
            >
              <div className="text-xs font-medium text-sky-400">
                {part.roman} · {part.chapterNumbers.length}{' '}
                {part.chapterNumbers.length === 1 ? 'Chapter' : 'Chapters'}
              </div>
              <h3 className="font-display text-base font-semibold text-slate-100">
                {part.title}
              </h3>
              <ul className="space-y-1.5 border-t border-slate-800/80 pt-3">
                {part.chapterNumbers.map((num) => {
                  const ch = CHAPTER_BY_NUMBER[num];
                  if (!ch) return null;
                  const done = completedChapters.includes(ch.id);
                  return (
                    <li key={ch.id}>
                      <button
                        type="button"
                        onClick={() => onSelectChapter(ch.id)}
                        className="group flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-xs text-slate-300 hover:bg-slate-800/70 hover:text-white transition-colors"
                      >
                        <span className="truncate">
                          <span className="font-mono text-slate-500 mr-2 tabular-nums">
                            {String(ch.number).padStart(2, '0')}.
                          </span>
                          {ch.title}
                        </span>
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-label="Completed" />
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-sky-400 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
