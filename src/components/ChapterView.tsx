import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { DIAGRAM_BY_ID } from '../data/diagrams';
import type { ChapterData } from '../types/curriculum';
import { CodePlayground } from './CodePlayground';
import { InteractiveDiagram } from './InteractiveDiagram';
import { InteractiveLab } from './InteractiveLabs';
import { KnowledgeCheck } from './KnowledgeCheck';
import { RichText } from './RichText';
import {
  CheatSheetsExplorer,
  ConceptsExplorer,
  FrameworksExplorer,
  GlossaryExplorer,
  InterviewPrepExplorer,
  ProjectsExplorer,
  RoadmapExplorer,
} from './SpecialViews';
import { TableOfContents, type TocHeading } from './TableOfContents';

interface ChapterViewProps {
  chapter: ChapterData;
  prevChapter: ChapterData | null;
  nextChapter: ChapterData | null;
  isCompleted: boolean;
  completedRoadmapStages: number[];
  onToggleComplete: (chapterId: string) => void;
  onToggleRoadmapStage: (stage: number) => void;
  onSelectChapter: (chapterId: string) => void;
  onQuizScore: (chapterId: string, correct: number, total: number) => void;
}

export function ChapterView({
  chapter,
  prevChapter,
  nextChapter,
  isCompleted,
  completedRoadmapStages,
  onToggleComplete,
  onToggleRoadmapStage,
  onSelectChapter,
  onQuizScore,
}: ChapterViewProps) {
  const tocHeadings: TocHeading[] = [
    { id: 'objectives', label: 'Learning Objectives' },
    { id: 'why-and-internals', label: 'Why It Exists & Internals' },
    ...chapter.sections.map((s) => ({ id: s.id, label: s.title })),
    ...(chapter.codeExamples.length > 0 ? [{ id: 'code-implementations', label: 'Code Implementations' }] : []),
    ...(chapter.engineeringConsiderations.length > 0 ? [{ id: 'engineering-considerations', label: 'Engineering & Mistakes' }] : []),
    ...(chapter.securityImplications.length > 0 ? [{ id: 'security-implications', label: 'Security & Performance' }] : []),
    ...(chapter.keyTakeaways.length > 0 ? [{ id: 'key-takeaways', label: 'Best Practices & Takeaways' }] : []),
    ...(chapter.quiz.length > 0 ? [{ id: 'knowledge-check', label: 'Knowledge Check' }] : []),
  ];

  // For Chapter 25 (Cheat Sheets), CheatSheetsExplorer renders all 14 diagrams itself
  const inlineDiagramIds =
    chapter.specialView === 'cheatsheets' ? [] : chapter.diagramIds;

  return (
    <div className="flex flex-1 min-w-0">
      <article className="mx-auto w-full max-w-[900px] min-w-0 px-5 py-8 lg:px-10 lg:py-10">
        {/* Chapter Header */}
        <header className="border-b border-slate-800/90 pb-7 mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-2">
            <span className="text-sky-400 font-medium">{chapter.partLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Chapter {chapter.number} of 27</span>
            <span aria-hidden="true">·</span>
            <span>{chapter.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{chapter.readingTimeMin} min read</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-slate-50 leading-tight">
            {chapter.number}. {chapter.title}
          </h1>
          <p className="mt-3 text-base text-slate-300 leading-relaxed">{chapter.subtitle}</p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleComplete(chapter.id)}
              data-testid="toggle-complete-btn"
              className={`inline-flex h-9 items-center gap-2 rounded-md border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                isCompleted
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-700 bg-[#0d1424] text-slate-200 hover:border-sky-400 hover:text-white'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{isCompleted ? 'Completed' : 'Mark Chapter Complete'}</span>
            </button>
          </div>
        </header>

        {/* 1. Learning Objectives */}
        <section id="objectives" className="mb-8 rounded-lg border border-slate-800 bg-[#0d1424] p-5">
          <h2 className="font-display text-base font-semibold text-slate-100 mb-3">
            Learning Objectives
          </h2>
          <ul className="space-y-2 text-sm text-slate-300 leading-relaxed list-disc pl-5">
            {chapter.learningObjectives.map((obj, idx) => (
              <li key={idx}><RichText text={obj} /></li>
            ))}
          </ul>
        </section>

        {/* 2 & 3. Why It Exists & How It Works Internally */}
        <section id="why-and-internals" className="mb-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-100 mb-2.5">
              Why This Matters in Engineering
            </h2>
            <p className="text-[15px] text-slate-300 leading-[1.7]"><RichText text={chapter.whyItExists} /></p>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-100 mb-2.5">
              How It Works Internally
            </h2>
            <p className="text-[15px] text-slate-300 leading-[1.7]"><RichText text={chapter.howItWorksInternally} /></p>
          </div>
        </section>

        {/* Interactive Architecture Diagrams */}
        {inlineDiagramIds.map((id) => {
          const diag = DIAGRAM_BY_ID[id];
          return diag ? <InteractiveDiagram key={id} diagram={diag} /> : null;
        })}

        {/* Interactive Browser Lab (if chapter has one) */}
        <InteractiveLab type={chapter.lab} />

        {/* Specialized Interactive Views (Chapters 12, 22, 23, 24, 25, 26, 27) */}
        {chapter.specialView === 'frameworks' && <FrameworksExplorer />}
        {chapter.specialView === 'projects' && <ProjectsExplorer />}
        {chapter.specialView === 'concepts' && <ConceptsExplorer />}
        {chapter.specialView === 'glossary' && <GlossaryExplorer />}
        {chapter.specialView === 'cheatsheets' && <CheatSheetsExplorer />}
        {chapter.specialView === 'interviews' && <InterviewPrepExplorer />}
        {chapter.specialView === 'roadmap' && (
          <RoadmapExplorer
            completedStages={completedRoadmapStages}
            onToggleStage={onToggleRoadmapStage}
          />
        )}

        {/* Deep Conceptual Sections */}
        {chapter.sections.map((sec) => (
          <section key={sec.id} id={sec.id} className="my-10 space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-100 border-b border-slate-800/70 pb-2">
              {sec.title}
            </h2>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx} className="text-[15px] text-slate-300 leading-[1.72]">
                <RichText text={p} />
              </p>
            ))}

            {sec.bullets && (
              <ul className="space-y-3 pt-1">
                {sec.bullets.map((b, idx) => (
                  <li key={idx} className="rounded-md border border-slate-800/80 bg-[#0d1424]/70 px-4 py-3 text-sm leading-relaxed">
                    <span className="font-semibold text-slate-100">{b.label}: </span>
                    <span className="text-slate-300"><RichText text={b.detail} /></span>
                  </li>
                ))}
              </ul>
            )}

            {sec.table && (
              <div className="my-5 overflow-x-auto rounded-lg border border-slate-800 bg-[#0d1424]">
                <div className="border-b border-slate-800 bg-[#0a101e] px-4 py-2.5 text-xs font-semibold text-slate-200">
                  {sec.table.title}
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-300">
                    <tr>
                      {sec.table.headers.map((h, i) => (
                        <th key={i} className="px-4 py-2.5 font-semibold whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {sec.table.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-800/30">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-3 align-top leading-relaxed ${
                              cIdx === 0 ? 'font-medium text-slate-100' : 'text-slate-300'
                            }`}
                          >
                            <RichText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {sec.callout && (
              <div
                className={`rounded-lg border p-4 text-sm leading-relaxed ${
                  sec.callout.kind === 'security'
                    ? 'border-rose-500/35 bg-rose-950/20'
                    : sec.callout.kind === 'warning'
                      ? 'border-amber-500/35 bg-amber-950/20'
                      : 'border-sky-500/35 bg-sky-950/20'
                }`}
              >
                <div className="font-display text-sm font-semibold text-slate-100 mb-1">
                  {sec.callout.title}
                </div>
                <p className="text-slate-300 text-[13.5px]"><RichText text={sec.callout.body} /></p>
              </div>
            )}
          </section>
        ))}

        {/* Practical Walkthrough Example */}
        {chapter.practicalExample && (
          <section className="my-10 rounded-lg border border-slate-800 bg-[#0d1424] p-6 space-y-3">
            <div className="text-xs font-medium text-sky-400">Practical Engineering Walkthrough</div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              {chapter.practicalExample.title}
            </h2>
            <p className="text-sm text-slate-300"><RichText text={chapter.practicalExample.scenario} /></p>
            <ol className="space-y-2 pt-2 text-sm text-slate-300 leading-relaxed list-decimal pl-5">
              {chapter.practicalExample.walkthrough.map((step, i) => (
                <li key={i}><RichText text={step} /></li>
              ))}
            </ol>
          </section>
        )}

        {/* Code Implementations */}
        {chapter.codeExamples.length > 0 && (
          <section id="code-implementations" className="my-10">
            <h2 className="font-display text-xl font-semibold text-slate-100 mb-2">
              Production Code Implementations
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Switch tabs inside each code module to inspect Expected Input/Output, Line-by-Line Architecture Notes, Failure Modes, and Security Considerations.
            </p>
            {chapter.codeExamples.map((ex) => (
              <CodePlayground key={ex.id} example={ex} />
            ))}
          </section>
        )}

        {/* Engineering Considerations & Common Mistakes */}
        {(chapter.engineeringConsiderations.length > 0 || chapter.commonMistakes.length > 0) && (
          <section id="engineering-considerations" className="my-10 space-y-6">
            {chapter.engineeringConsiderations.length > 0 && (
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-100 mb-3">
                  Engineering Considerations
                </h2>
                <ul className="space-y-2 text-sm text-slate-300 leading-relaxed list-disc pl-5">
                  {chapter.engineeringConsiderations.map((c, i) => (
                    <li key={i}><RichText text={c} /></li>
                  ))}
                </ul>
              </div>
            )}

            {chapter.commonMistakes.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0d1424]">
                <div className="border-b border-slate-800 bg-[#0a101e] px-4 py-2.5 text-xs font-semibold text-amber-300">
                  Common Engineering Mistakes &amp; Fixes
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-300">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Mistake</th>
                      <th className="px-4 py-2.5 font-semibold">Production Consequence</th>
                      <th className="px-4 py-2.5 font-semibold">Engineering Fix</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {chapter.commonMistakes.map((m, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3 font-medium text-slate-100 align-top"><RichText text={m.mistake} /></td>
                        <td className="px-4 py-3 text-rose-200/90 align-top"><RichText text={m.consequence} /></td>
                        <td className="px-4 py-3 text-emerald-200/90 align-top"><RichText text={m.fix} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Security & Performance Considerations */}
        {(chapter.securityImplications.length > 0 || chapter.performanceConsiderations.length > 0) && (
          <section id="security-implications" className="my-10 grid gap-5 md:grid-cols-2">
            {chapter.securityImplications.length > 0 && (
              <div className="rounded-lg border border-rose-500/25 bg-[#0d1424] p-5">
                <h3 className="font-display text-base font-semibold text-rose-300 mb-2.5">
                  Security Implications
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  {chapter.securityImplications.map((s, i) => (
                    <li key={i}><RichText text={s} /></li>
                  ))}
                </ul>
              </div>
            )}
            {chapter.performanceConsiderations.length > 0 && (
              <div className="rounded-lg border border-sky-500/25 bg-[#0d1424] p-5">
                <h3 className="font-display text-base font-semibold text-sky-300 mb-2.5">
                  Performance &amp; Cost Considerations
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  {chapter.performanceConsiderations.map((p, i) => (
                    <li key={i}><RichText text={p} /></li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Real-World Use Cases */}
        {chapter.realWorldUseCases.length > 0 && (
          <section className="my-10 space-y-3">
            <h2 className="font-display text-xl font-semibold text-slate-100">Real-World Use Cases</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {chapter.realWorldUseCases.map((uc, i) => (
                <div key={i} className="rounded-lg border border-slate-800 bg-[#0d1424] p-4 space-y-1.5 text-xs">
                  <div className="font-semibold text-slate-100">{uc.domain}</div>
                  <p className="text-slate-300 leading-relaxed"><RichText text={uc.application} /></p>
                  <p className="text-slate-400">
                    <span className="font-medium text-sky-400">Boundary: </span>
                    <RichText text={uc.boundaryNote} />
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Best Practices & Key Takeaways */}
        {(chapter.bestPractices.length > 0 || chapter.keyTakeaways.length > 0) && (
          <section id="key-takeaways" className="my-10 grid gap-5 md:grid-cols-2">
            {chapter.bestPractices.length > 0 && (
              <div className="rounded-lg border border-slate-800 bg-[#0d1424] p-5">
                <h3 className="font-display text-base font-semibold text-emerald-300 mb-2.5">
                  Best Practices
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  {chapter.bestPractices.map((bp, i) => (
                    <li key={i}><RichText text={bp} /></li>
                  ))}
                </ul>
              </div>
            )}
            {chapter.keyTakeaways.length > 0 && (
              <div className="rounded-lg border border-slate-800 bg-[#0d1424] p-5">
                <h3 className="font-display text-base font-semibold text-slate-100 mb-2.5">
                  Key Takeaways
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  {chapter.keyTakeaways.map((kt, i) => (
                    <li key={i}><RichText text={kt} /></li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Interactive Knowledge Check */}
        <KnowledgeCheck
          chapterId={chapter.id}
          questions={chapter.quiz}
          onScoreChange={onQuizScore}
        />

        {/* Primary Sources */}
        {chapter.sources.length > 0 && (
          <section className="mt-10 border-t border-slate-800/80 pt-6">
            <h3 className="text-xs font-semibold text-slate-400 mb-2.5">
              Primary Documentation &amp; References
            </h3>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
              {chapter.sources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300"
                  >
                    <span>{src.label}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Bottom Completion + Prev / Next Navigation */}
        <footer className="mt-12 border-t border-slate-800 pt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onToggleComplete(chapter.id)}
              className={`inline-flex h-10 items-center gap-2 rounded-md border px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                isCompleted
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-sky-500/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{isCompleted ? 'Chapter Completed' : 'Mark Chapter Complete'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {prevChapter ? (
              <button
                type="button"
                onClick={() => onSelectChapter(prevChapter.id)}
                className="flex flex-col items-start rounded-lg border border-slate-800 bg-[#0d1424] px-4 py-3 text-left hover:border-sky-500/50 transition-colors"
              >
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous Chapter
                </span>
                <span className="mt-1 text-sm font-medium text-slate-100">
                  {prevChapter.number}. {prevChapter.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextChapter && (
              <button
                type="button"
                onClick={() => onSelectChapter(nextChapter.id)}
                className="flex flex-col items-end rounded-lg border border-slate-800 bg-[#0d1424] px-4 py-3 text-right hover:border-sky-500/50 transition-colors"
              >
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  Next Chapter
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-1 text-sm font-medium text-slate-100">
                  {nextChapter.number}. {nextChapter.title}
                </span>
              </button>
            )}
          </div>
        </footer>
      </article>

      <TableOfContents headings={tocHeadings} />
    </div>
  );
}
