import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import CodeBlock from '../CodeBlock';
import { OUTPUT_CHALLENGES } from '../../data/gamesData';
import { playArcadeSound } from '../../utils/arcadeSound';

const ROUND_SECONDS = 20;

export default function OutputPredictorGame({
  onFinish,
  soundEnabled = true,
  onFeedback,
  onComboChange,
  onWin,
}) {
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [selected, setSelected] = useState(null); // number | 'timeout' | null
  const [correctCount, setCorrectCount] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);
  const [done, setDone] = useState(false);

  const soundRef = useRef(soundEnabled);
  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const current = OUTPUT_CHALLENGES[index];
  const isLocked = selected !== null;

  useEffect(() => {
    if (done || isLocked) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setSelected('timeout');
          setStreak(0);
          setShakeCount((s) => s + 1);
          onComboChange?.(0);
          playArcadeSound('wrong', soundRef.current);
          onFeedback?.({ text: "Time's up!", tone: 'error', x: 50 });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [done, isLocked, index, onComboChange, onFeedback]);

  const handlePick = (optIdx) => {
    if (isLocked) return;
    setSelected(optIdx);
    if (optIdx === current.answer) {
      const nextStreak = streak + 1;
      const speedBonus = Math.floor(timeLeft / 2);
      const gain = 20 + speedBonus + (nextStreak - 1) * 5;
      setStreak(nextStreak);
      setCorrectCount((c) => c + 1);
      setScore((s) => s + gain);
      onComboChange?.(nextStreak);
      playArcadeSound('correct', soundRef.current, nextStreak);
      onFeedback?.({
        text: nextStreak >= 2 ? `COMBO x${nextStreak}! +${gain} pts` : `Correct! +${gain} pts`,
        tone: nextStreak >= 2 ? 'combo' : 'xp',
        x: 50,
      });
    } else {
      setStreak(0);
      setShakeCount((s) => s + 1);
      onComboChange?.(0);
      playArcadeSound('wrong', soundRef.current);
      onFeedback?.({ text: 'Not quite — check explanation', tone: 'error', x: 50 });
    }
  };

  const handleNext = () => {
    if (index + 1 >= OUTPUT_CHALLENGES.length) {
      const finalPct = Math.round((correctCount / OUTPUT_CHALLENGES.length) * 100);
      const xpEarned = Math.max(20, correctCount * 15 + (finalPct > 80 ? 25 : 0));
      setDone(true);
      onFinish?.('outputPredictor', 'Output Predictor', score, xpEarned, finalPct);
      if (finalPct > 80) {
        playArcadeSound('win', soundRef.current);
        onWin?.();
      }
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setTimeLeft(ROUND_SECONDS);
    playArcadeSound('step', soundRef.current);
  };

  const handleRestart = () => {
    setIndex(0);
    setTimeLeft(ROUND_SECONDS);
    setSelected(null);
    setCorrectCount(0);
    setScore(0);
    setStreak(0);
    setDone(false);
    onComboChange?.(0);
  };

  if (done) {
    const pct = Math.round((correctCount / OUTPUT_CHALLENGES.length) * 100);
    const xpEarned = Math.max(20, correctCount * 15 + (pct > 80 ? 25 : 0));
    const passedTarget = pct > 80;

    return (
      <div className="py-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-600/25">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="mt-5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Round Complete!
        </h3>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Accuracy:{' '}
          <strong className={passedTarget ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}>
            {correctCount}/{OUTPUT_CHALLENGES.length} ({pct}%)
          </strong>{' '}
          • Score: <strong className="text-slate-900 dark:text-white">{score} pts</strong> •{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">+{xpEarned} XP</strong>
        </p>
        <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {passedTarget
            ? 'Over 80% achieved! That counts toward the Game Master badge.'
            : `Score above 80% (at least ${Math.floor(OUTPUT_CHALLENGES.length * 0.8) + 1}/${OUTPUT_CHALLENGES.length}) to qualify for the Game Master badge.`}
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-blue-700"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>
      </div>
    );
  }

  const timerPct = Math.round((timeLeft / ROUND_SECONDS) * 100);
  const timerColor =
    timeLeft <= 5
      ? 'bg-rose-500'
      : timeLeft <= 10
        ? 'bg-amber-500'
        : 'bg-emerald-500';
  const timerText =
    timeLeft <= 5
      ? 'text-rose-600 dark:text-rose-400'
      : timeLeft <= 10
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-emerald-600 dark:text-emerald-400';

  return (
    <div key={shakeCount} className={shakeCount > 0 && selected !== null && selected !== current.answer ? 'animate-shake-soft' : ''}>
      {/* Header & Timer */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
          <Terminal className="h-3.5 w-3.5" />
          Snippet {index + 1} / {OUTPUT_CHALLENGES.length} • {current.language}
        </span>

        <div className="flex items-center gap-3">
          {streak >= 2 && (
            <span className="animate-combo-glow inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-500 px-2.5 py-1 text-white">
              <Flame className="h-3.5 w-3.5" />
              {streak}x streak
            </span>
          )}
          <span className="text-slate-600 dark:text-slate-300">
            Correct: {correctCount}/{OUTPUT_CHALLENGES.length}
          </span>
          <span className={`inline-flex items-center gap-1 font-mono text-sm font-bold ${timerText}`}>
            <Clock className="h-4 w-4" />
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Timer Bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-linear ${timerColor}`}
          style={{ width: `${timerPct}%` }}
        />
      </div>

      <h3 className="mt-5 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
        What does this {current.language} code print?
      </h3>

      <div className="mt-4">
        <CodeBlock
          code={current.code}
          filename={current.filename}
          language={current.language}
        />
      </div>

      {/* 4 Output Choices */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {current.options.map((opt, optIdx) => {
          let style =
            'border-slate-200 bg-slate-50 text-slate-800 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-blue-400/60';
          if (isLocked) {
            if (optIdx === current.answer) {
              style = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
            } else if (optIdx === selected) {
              style = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
            } else {
              style = 'border-slate-200 bg-slate-50/50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500';
            }
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={isLocked}
              onClick={() => handlePick(optIdx)}
              className={`flex items-center justify-between gap-2 rounded-2xl border p-4 text-left font-mono text-sm font-semibold transition-all duration-200 ${style} ${
                isLocked ? 'cursor-default' : 'cursor-pointer'
              }`}
            >
              <span>{opt}</span>
              {isLocked && optIdx === current.answer && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
              )}
              {selected === optIdx && optIdx !== current.answer && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback Bar */}
      {isLocked && (
        <div className="animate-fade-up mt-5 flex flex-col justify-between gap-4 rounded-2xl bg-slate-100 p-4 sm:flex-row sm:items-center dark:bg-slate-800/80">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <strong
              className={
                selected === current.answer
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }
            >
              {selected === 'timeout'
                ? 'Time’s up! '
                : selected === current.answer
                  ? 'Spot on! '
                  : 'Not quite — '}
            </strong>
            {current.explanation}
          </p>
          <button
            type="button"
            onClick={handleNext}
            className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            {index + 1 >= OUTPUT_CHALLENGES.length ? 'See Results' : 'Next Snippet'}
          </button>
        </div>
      )}
    </div>
  );
}
