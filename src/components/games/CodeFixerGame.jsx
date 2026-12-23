import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import LiveCodeEditor from '../ide/LiveCodeEditor';
import { CODE_FIXER_CHALLENGES } from '../../data/gamesData';
import { validateCodeStrict } from '../../utils/strictValidator';
import { buildWebPreviewDoc } from '../../utils/webPreview';
import { playArcadeSound } from '../../utils/arcadeSound';

export default function CodeFixerGame({
  onFinish,
  soundEnabled = true,
  onFeedback,
  onComboChange,
  onWin,
}) {
  const [index, setIndex] = useState(0);
  const [codeById, setCodeById] = useState(() =>
    Object.fromEntries(CODE_FIXER_CHALLENGES.map((c) => [c.id, c.buggyCode]))
  );
  const [solvedIds, setSolvedIds] = useState([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState(null); // { ok, msg }
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);

  const challenge = CODE_FIXER_CHALLENGES[index];
  const code = codeById[challenge.id] ?? challenge.buggyCode;
  const isSolved = solvedIds.includes(challenge.id);

  const handleCheck = () => {
    const strict = validateCodeStrict(challenge.language, code);
    if (!strict.ok) {
      setStreak(0);
      onComboChange?.(0);
      playArcadeSound('wrong', soundEnabled);
      setFeedback({
        ok: false,
        msg: `Line ${strict.error.line}: ${strict.error.message}`,
      });
      return;
    }

    const matchesAll = challenge.mustMatch.every((re) => re.test(code));
    if (!matchesAll) {
      setStreak(0);
      onComboChange?.(0);
      playArcadeSound('wrong', soundEnabled);
      setFeedback({
        ok: false,
        msg: 'Syntax is clean, but the challenge goal is not fully fixed yet. Check the hint!',
      });
      return;
    }

    if (!isSolved) {
      const nextStreak = streak + 1;
      const gain = 30 + (nextStreak - 1) * 5;
      setStreak(nextStreak);
      setScore((s) => s + gain);
      setSolvedIds((prev) => [...prev, challenge.id]);
      onComboChange?.(nextStreak);
      playArcadeSound('correct', soundEnabled, nextStreak);
      onFeedback?.({
        text: nextStreak >= 2 ? `COMBO x${nextStreak}! +${gain} pts` : `Bug Fixed! +${gain} pts`,
        tone: nextStreak >= 2 ? 'combo' : 'xp',
        x: 50,
      });
    } else {
      playArcadeSound('correct', soundEnabled, streak);
    }

    setFeedback({
      ok: true,
      msg: challenge.explanation,
    });
  };

  const handleNext = () => {
    if (index + 1 >= CODE_FIXER_CHALLENGES.length) {
      setDone(true);
      const xpEarned = Math.max(25, Math.round(score * 0.7));
      onFinish?.('codeFixer', 'Code Fixer Lab', score, xpEarned);
      if (solvedIds.length >= Math.ceil(CODE_FIXER_CHALLENGES.length * 0.7)) {
        playArcadeSound('win', soundEnabled);
        onWin?.();
      }
      return;
    }
    setIndex((i) => i + 1);
    setFeedback(null);
    setShowHint(false);
    playArcadeSound('step', soundEnabled);
  };

  const handleResetLevel = () => {
    setCodeById((prev) => ({ ...prev, [challenge.id]: challenge.buggyCode }));
    setFeedback(null);
  };

  const handleRestartAll = () => {
    setCodeById(Object.fromEntries(CODE_FIXER_CHALLENGES.map((c) => [c.id, c.buggyCode])));
    setIndex(0);
    setSolvedIds([]);
    setScore(0);
    setStreak(0);
    setFeedback(null);
    setShowHint(false);
    setDone(false);
    onComboChange?.(0);
  };

  if (done) {
    return (
      <div className="py-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 via-indigo-500 to-emerald-500 text-white shadow-lg">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="mt-5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          All 7 Languages Debugged!
        </h3>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Solved <strong className="text-slate-900 dark:text-white">{solvedIds.length}/{CODE_FIXER_CHALLENGES.length}</strong> •
          Score <strong className="text-slate-900 dark:text-white">{score} pts</strong> •{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">
            +{Math.max(25, Math.round(score * 0.7))} XP
          </strong>
        </p>
        <button
          type="button"
          onClick={handleRestartAll}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-sky-500"
        >
          <RotateCcw className="h-4 w-4" />
          Replay All Challenges
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-sky-500/15 px-3 py-1 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
            Challenge {index + 1} / {CODE_FIXER_CHALLENGES.length} • {challenge.languageLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3 w-3" />
            Live IDE Active
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          {streak >= 2 && (
            <span className="animate-combo-glow inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 px-2.5 py-0.5 text-white">
              <Flame className="h-3 w-3" />
              {streak}x
            </span>
          )}
          <span className="text-slate-600 dark:text-slate-300">Score: {score} pts</span>
        </div>
      </div>

      {/* Quick Language Jump Pills */}
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Select challenge language">
        {CODE_FIXER_CHALLENGES.map((item, idx) => {
          const active = idx === index;
          const solved = solvedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setIndex(idx);
                setFeedback(null);
                setShowHint(false);
              }}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition-colors ${
                active
                  ? 'bg-sky-600 text-white'
                  : solved
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {item.languageLabel} {solved ? '✓' : ''}
            </button>
          );
        })}
      </div>

      <h3 className="mt-4 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
        {challenge.title}
      </h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        {challenge.description} Use the red underlines, autocomplete (<kbd className="rounded bg-slate-200 px-1 font-mono text-[11px] dark:bg-slate-800">Tab</kbd>), or one-click <strong>Apply Fix</strong>.
      </p>

      {/* Shared Live IDE Editor Card */}
      <div className="mt-4 overflow-hidden rounded-3xl border border-slate-800 bg-[#0F172A] shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/95 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <span className="ml-1 font-mono text-xs text-slate-300">{challenge.filename}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
            >
              <Lightbulb className="h-3 w-3" />
              {showHint ? 'Hide Hint' : 'Hint'}
            </button>
            <button
              type="button"
              onClick={handleResetLevel}
              className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </div>

        {showHint && (
          <div className="border-b border-amber-400/25 bg-amber-500/10 px-4 py-2 text-xs text-amber-100">
            <strong className="font-bold text-amber-300">Hint: </strong>
            {challenge.hint}
          </div>
        )}

        <LiveCodeEditor
          id={`game-code-fixer-${challenge.id}`}
          language={challenge.language}
          languageLabel={challenge.languageLabel}
          value={code}
          heightClass="h-[190px]"
          compact
          onRun={handleCheck}
          onChange={(nextVal) => {
            setCodeById((prev) => ({ ...prev, [challenge.id]: nextVal }));
            if (feedback && !feedback.ok) setFeedback(null);
          }}
        />

        {(challenge.language === 'html' || challenge.language === 'css') && (
          <div className="border-t border-slate-800 bg-slate-950/90 p-3">
            <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-300">
              Live Browser Preview ({challenge.languageLabel})
            </p>
            <iframe
              title={`${challenge.languageLabel} live preview`}
              sandbox="allow-scripts allow-modals"
              srcDoc={buildWebPreviewDoc({
                mode: challenge.language,
                htmlCode: code,
                cssCode: code,
                companionHtml: '<div class="badge">Preview Badge</div>',
                allowCompanionCss: false,
              })}
              className="h-[140px] w-full rounded-xl border border-slate-700/80 bg-white"
            />
          </div>
        )}
      </div>

      {/* Feedback & Actions */}
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-h-[24px] flex-1">
          {feedback && (
            <div
              className={`animate-fade-up inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-semibold ${
                feedback.ok
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:text-rose-300'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <ShieldCheck className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.msg}</span>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            id="code-fixer-check-btn"
            type="button"
            onClick={handleCheck}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-transform hover:-translate-y-0.5 hover:bg-emerald-500"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Check Fix</span>
          </button>
          {(isSolved || feedback?.ok) && (
            <button
              id="code-fixer-next-btn"
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-sky-500"
            >
              <span>{index + 1 >= CODE_FIXER_CHALLENGES.length ? 'Finish' : 'Next'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
