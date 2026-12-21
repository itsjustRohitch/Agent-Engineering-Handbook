import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../types/curriculum';

interface KnowledgeCheckProps {
  chapterId: string;
  questions: QuizQuestion[];
  onScoreChange: (chapterId: string, correct: number, total: number) => void;
}

export function KnowledgeCheck({ chapterId, questions, onScoreChange }: KnowledgeCheckProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (questions.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleChoose = (qId: string, optionIdx: number) => {
    const next = { ...answers, [qId]: optionIdx };
    setAnswers(next);
    const nextCorrect = questions.reduce(
      (acc, q) => acc + (next[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    onScoreChange(chapterId, nextCorrect, questions.length);
  };

  const handleReset = () => {
    setAnswers({});
  };

  return (
    <section
      id="knowledge-check"
      className="mt-12 rounded-lg border border-slate-800 bg-[#0d1424] p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-100">Knowledge Check</h2>
          <p className="text-xs text-slate-400 mt-1">
            Verify your architectural understanding before marking this chapter complete.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs tabular-nums text-slate-300" data-testid="quiz-score">
            Score: {correctCount}/{questions.length} ({answeredCount} answered)
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const chosen = answers[q.id];
          const isAnswered = chosen !== undefined;
          const isCorrect = chosen === q.correctIndex;
          const typeLabel =
            q.type === 'true-false'
              ? 'True / False'
              : q.type === 'scenario'
                ? 'Scenario'
                : 'Multiple Choice';

          return (
            <div key={q.id} className="border-b border-slate-800/70 pb-6 last:border-b-0 last:pb-0">
              <div className="flex items-baseline gap-2 text-xs text-slate-400 mb-1.5">
                <span className="font-mono tabular-nums text-sky-400">Q{qIdx + 1}</span>
                <span aria-hidden="true">·</span>
                <span>{typeLabel}</span>
              </div>
              <p className="text-sm font-medium text-slate-100 leading-relaxed mb-3">{q.question}</p>

              <div className="space-y-2">
                {q.options.map((opt, idx) => {
                  const isPicked = chosen === idx;
                  const isRightOpt = idx === q.correctIndex;

                  let style =
                    'border-slate-800 bg-[#080d18] text-slate-300 hover:border-slate-600 hover:text-white';
                  if (isAnswered) {
                    if (isRightOpt) {
                      style = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-200';
                    } else if (isPicked && !isRightOpt) {
                      style = 'border-rose-500/60 bg-rose-500/10 text-rose-200';
                    } else {
                      style = 'border-slate-800/60 bg-[#080d18] text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleChoose(q.id, idx)}
                      className={`flex w-full items-start gap-3 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors ${style}`}
                    >
                      <span className="font-mono text-xs text-slate-500 mt-0.5 shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="flex-1 leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-3 rounded-md border px-4 py-3 text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200'
                      : 'border-rose-500/30 bg-rose-950/30 text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold mb-1">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-rose-400" aria-hidden="true" />
                        <span>Incorrect — Review Explanation</span>
                      </>
                    )}
                  </div>
                  <p className="text-slate-300">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
