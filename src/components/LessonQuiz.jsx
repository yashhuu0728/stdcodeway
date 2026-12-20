import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';

export default function LessonQuiz({ questions = [] }) {
  const [answers, setAnswers] = useState({});

  if (!questions.length) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.answer ? 1 : 0),
    0
  );

  const handleSelect = (qIdx, optIdx) => {
    if (answers[qIdx] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleReset = () => {
    setAnswers({});
  };

  return (
    <section
      aria-label="Lesson quiz"
      className="mt-8 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-800/40"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300">
            <HelpCircle className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Quick Check ({questions.length} Questions)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Test what you just learned before moving on.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {answeredCount > 0 && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                correctCount === questions.length && answeredCount === questions.length
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-blue-500/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
              }`}
            >
              {correctCount}/{questions.length} correct
            </span>
          )}
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {questions.map((q, qIdx) => {
          const picked = answers[qIdx];
          const isAnswered = picked !== undefined;
          return (
            <div
              key={q.question}
              className="rounded-2xl border border-slate-200/70 bg-white p-4 dark:border-slate-700/70 dark:bg-slate-900/80"
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {qIdx + 1}. {q.question}
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  let btnStyle =
                    'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 hover:bg-blue-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-blue-400/60';
                  if (isAnswered) {
                    if (optIdx === q.answer) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                    } else if (optIdx === picked) {
                      btnStyle =
                        'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                    } else {
                      btnStyle =
                        'border-slate-200 bg-slate-50/40 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all duration-200 sm:text-sm ${btnStyle} ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span>{opt}</span>
                      {isAnswered && optIdx === q.answer && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      )}
                      {isAnswered && optIdx === picked && optIdx !== q.answer && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <p
                  className={`mt-3 rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    picked === q.answer
                      ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                      : 'bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  <strong className="font-bold">
                    {picked === q.answer ? 'Correct! ' : 'Not quite — '}
                  </strong>
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
