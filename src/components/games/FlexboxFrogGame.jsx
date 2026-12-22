import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Flame,
  RotateCcw,
  SkipForward,
  Sparkles,
  Trophy,
} from 'lucide-react';
import LiveCodeEditor from '../ide/LiveCodeEditor';
import {
  FLEX_ALIGN_OPTIONS,
  FLEX_JUSTIFY_OPTIONS,
  FLEX_PUZZLES,
} from '../../data/gamesData';
import { playArcadeSound } from '../../utils/arcadeSound';

function FrogSprite({ matched, hopKey }) {
  return (
    <div
      key={hopKey}
      className={`animate-frog-hop flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 ${
        matched ? 'scale-110' : ''
      }`}
      aria-label="Cute frog"
    >
      <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-md" fill="none">
        {/* Eyes */}
        <circle cx="20" cy="20" r="8" fill="#10B981" />
        <circle cx="44" cy="20" r="8" fill="#10B981" />
        <circle cx="20" cy="19" r="4.5" fill="#FFFFFF" />
        <circle cx="44" cy="19" r="4.5" fill="#FFFFFF" />
        <circle cx="21" cy="19" r="2.2" fill="#0F172A" />
        <circle cx="45" cy="19" r="2.2" fill="#0F172A" />
        {/* Head/Body */}
        <ellipse cx="32" cy="36" rx="22" ry="17" fill="#10B981" />
        <ellipse cx="32" cy="40" rx="14" ry="9" fill="#6EE7B7" />
        {/* Rosy cheeks */}
        <circle cx="17" cy="35" r="3" fill="#FDA4AF" opacity="0.7" />
        <circle cx="47" cy="35" r="3" fill="#FDA4AF" opacity="0.7" />
        {/* Smile */}
        <path
          d={matched ? 'M23 36C27 43 37 43 41 36' : 'M25 36C29 40 35 40 39 36'}
          stroke="#064E3B"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function Lilypad({ matched }) {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center">
      {/* Water ripple ring */}
      <span
        aria-hidden="true"
        className={`animate-ripple pointer-events-none absolute inset-0 rounded-full border-2 ${
          matched ? 'border-emerald-300' : 'border-sky-200/50'
        }`}
      />
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed transition-all duration-300 ${
          matched
            ? 'scale-105 border-emerald-200 bg-emerald-400/45 shadow-lg shadow-emerald-400/50'
            : 'border-emerald-300/80 bg-emerald-500/20'
        }`}
      >
        <div
          className={`h-12 w-12 rounded-full transition-colors ${
            matched ? 'bg-emerald-300/60' : 'bg-emerald-500/25'
          }`}
        />
      </div>
    </div>
  );
}

export default function FlexboxFrogGame({
  onFinish,
  soundEnabled = true,
  onFeedback,
  onComboChange,
  onWin,
}) {
  const [index, setIndex] = useState(0);
  const [justify, setJustify] = useState('flex-start');
  const [align, setAlign] = useState('flex-start');
  const [editorMode, setEditorMode] = useState(false);
  const [cssText, setCssText] = useState(
    '.pond {\n  display: flex;\n  justify-content: flex-start;\n  align-items: flex-start;\n}'
  );
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [skippedIds, setSkippedIds] = useState([]);
  const [done, setDone] = useState(false);

  const level = FLEX_PUZZLES[index];
  const isMatched = justify === level.targetJustify && align === level.targetAlign;
  const hopKey = `${index}-${justify}-${align}`;

  const syncCssText = (nextJ, nextA) => {
    setCssText(
      `.pond {\n  display: flex;\n  justify-content: ${nextJ};\n  align-items: ${nextA};\n}`
    );
  };

  const updateLayout = (axis, value) => {
    const nextJustify = axis === 'justify' ? value : justify;
    const nextAlign = axis === 'align' ? value : align;
    if (axis === 'justify') setJustify(value);
    if (axis === 'align') setAlign(value);
    syncCssText(nextJustify, nextAlign);

    const matchedNow =
      nextJustify === level.targetJustify && nextAlign === level.targetAlign;
    if (matchedNow) {
      playArcadeSound('correct', soundEnabled, streak + 1);
      onFeedback?.({
        text: 'Lilypad reached! +20 XP',
        tone: streak >= 1 ? 'combo' : 'xp',
        x: 50,
      });
    } else {
      playArcadeSound('hop', soundEnabled);
    }
  };

  const handleCssChange = (nextCss) => {
    setCssText(nextCss);
    const jMatch = nextCss.match(/justify-content\s*:\s*([a-z-]+)\s*;/i);
    const aMatch = nextCss.match(/align-items\s*:\s*([a-z-]+)\s*;/i);
    const validJ = new Set(FLEX_JUSTIFY_OPTIONS.map((o) => o.value));
    const validA = new Set(FLEX_ALIGN_OPTIONS.map((o) => o.value));
    const nextJ = jMatch && validJ.has(jMatch[1].toLowerCase()) ? jMatch[1].toLowerCase() : justify;
    const nextA = aMatch && validA.has(aMatch[1].toLowerCase()) ? aMatch[1].toLowerCase() : align;
    if (nextJ !== justify || nextA !== align) {
      setJustify(nextJ);
      setAlign(nextA);
      if (nextJ === level.targetJustify && nextA === level.targetAlign) {
        playArcadeSound('correct', soundEnabled, streak + 1);
        onFeedback?.({
          text: 'Lilypad reached via CSS! +20 XP',
          tone: streak >= 1 ? 'combo' : 'xp',
          x: 50,
        });
      } else {
        playArcadeSound('hop', soundEnabled);
      }
    }
  };

  const advance = (didSolve) => {
    const nextSolved = solvedCount + (didSolve ? 1 : 0);
    const nextStreak = didSolve ? streak + 1 : 0;
    setStreak(nextStreak);
    onComboChange?.(nextStreak);

    if (!didSolve) {
      setSkippedIds((prev) => [...prev, level.id]);
      playArcadeSound('wrong', soundEnabled);
    } else {
      setSolvedCount(nextSolved);
      playArcadeSound('step', soundEnabled);
    }

    if (index + 1 >= FLEX_PUZZLES.length) {
      const pct = Math.round((nextSolved / FLEX_PUZZLES.length) * 100);
      const score = nextSolved * 25;
      const xpEarned = Math.max(20, nextSolved * 20 + (pct > 80 ? 25 : 0));
      setDone(true);
      onFinish?.('flexboxPuzzle', 'CSS Layout Hop', score, xpEarned, pct);
      if (pct > 80) {
        playArcadeSound('win', soundEnabled);
        onWin?.();
      }
      return;
    }

    setIndex((i) => i + 1);
    const nextLevel = FLEX_PUZZLES[index + 1];
    const startJ = nextLevel.targetJustify === 'flex-start' ? 'center' : 'flex-start';
    const startA = nextLevel.targetAlign === 'flex-start' ? 'center' : 'flex-start';
    setJustify(startJ);
    setAlign(startA);
    syncCssText(startJ, startA);
  };

  const handleRestart = () => {
    setIndex(0);
    setJustify('flex-start');
    setAlign('flex-start');
    syncCssText('flex-start', 'flex-start');
    setSolvedCount(0);
    setStreak(0);
    setSkippedIds([]);
    setDone(false);
    onComboChange?.(0);
  };

  if (done) {
    const pct = Math.round((solvedCount / FLEX_PUZZLES.length) * 100);
    const score = solvedCount * 25;
    const xpEarned = Math.max(20, solvedCount * 20 + (pct > 80 ? 25 : 0));
    const passedTarget = pct > 80;

    return (
      <div className="py-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="mt-5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Pond Cleared!
        </h3>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Solved:{' '}
          <strong className={passedTarget ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}>
            {solvedCount}/{FLEX_PUZZLES.length} ({pct}%)
          </strong>{' '}
          • Score: <strong className="text-slate-900 dark:text-white">{score} pts</strong> •{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">+{xpEarned} XP</strong>
        </p>
        {skippedIds.length > 0 && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Skipped {skippedIds.length} {skippedIds.length === 1 ? 'puzzle' : 'puzzles'}.
          </p>
        )}
        <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {passedTarget
            ? 'Over 80% achieved! That counts toward the Game Master badge.'
            : 'Solve at least 5/6 puzzles (> 80%) to qualify for the Game Master badge.'}
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-emerald-500"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-700 dark:text-emerald-300">
          Puzzle {index + 1} / {FLEX_PUZZLES.length}
        </span>
        <div className="flex items-center gap-2.5">
          {streak >= 2 && (
            <span className="animate-combo-glow inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-500 to-blue-600 px-2.5 py-1 text-white">
              <Flame className="h-3.5 w-3.5" />
              {streak}x streak
            </span>
          )}
          <span className="text-slate-600 dark:text-slate-300">
            Solved: {solvedCount}/{FLEX_PUZZLES.length}
          </span>
        </div>
      </div>

      <h3 className="mt-4 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
        {level.title}
      </h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{level.hint}</p>

      {/* Interactive Pond Stage */}
      <div className="relative mt-5 h-60 overflow-hidden rounded-3xl border border-sky-400/35 bg-gradient-to-br from-sky-700 via-blue-700 to-teal-700 p-4 shadow-inner sm:h-64">
        {/* Ambient pond shimmer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 top-4 h-36 w-36 rounded-full bg-cyan-300/20 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-6 h-40 w-40 rounded-full bg-emerald-300/20 blur-2xl"
        />

        {/* Subtle pond coordinate grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '33.33% 33.33%',
          }}
        />

        {/* Target Lilypad Layer */}
        <div
          className="pointer-events-none absolute inset-4 flex"
          style={{
            justifyContent: level.targetJustify,
            alignItems: level.targetAlign,
          }}
        >
          {Array.from({ length: level.frogs }).map((_, i) => (
            <Lilypad key={i} matched={isMatched} />
          ))}
        </div>

        {/* Frog Layer */}
        <div
          className="relative z-10 flex h-full w-full transition-all duration-300"
          style={{
            justifyContent: justify,
            alignItems: align,
          }}
        >
          {Array.from({ length: level.frogs }).map((_, i) => (
            <div key={i} className="flex h-16 w-16 items-center justify-center">
              <FrogSprite matched={isMatched} hopKey={`${hopKey}-${i}`} />
            </div>
          ))}
        </div>

        {/* Matched Toast Pill inside Pond */}
        {isMatched && (
          <div className="animate-fade-up absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-full bg-white/95 px-3.5 py-1 text-xs font-bold text-emerald-700 shadow-lg">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              Lilypad reached!
            </span>
          </div>
        )}
      </div>

      {/* Live CSS Preview / Editor Mode Toggle */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex-1 rounded-2xl border border-slate-800 bg-[#0F172A] px-4 py-2.5 font-mono text-xs text-slate-200 sm:text-sm">
          <span className="text-sky-300">.pond</span> &#123;{' '}
          <span className="text-purple-300">display</span>: <span className="text-emerald-300">flex</span>;{' '}
          <span className="text-purple-300">justify-content</span>:{' '}
          <span className="text-amber-300">{justify}</span>;{' '}
          <span className="text-purple-300">align-items</span>:{' '}
          <span className="text-amber-300">{align}</span>; &#125;
        </div>
        <button
          id="flex-editor-toggle-btn"
          type="button"
          onClick={() => setEditorMode((v) => !v)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-xs font-bold transition-colors ${
            editorMode
              ? 'border-sky-500 bg-sky-600 text-white'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>{editorMode ? 'Switch to Buttons' : 'Type CSS (IDE)'}</span>
        </button>
      </div>

      {/* Controls: Either Live IDE CSS Editor OR Quick Buttons */}
      {editorMode ? (
        <div className="mt-4 overflow-hidden rounded-3xl border border-slate-800 bg-[#0F172A] shadow-lg">
          <LiveCodeEditor
            id="flex-css-ide-editor"
            language="css"
            languageLabel="CSS"
            value={cssText}
            heightClass="h-[156px]"
            compact
            onChange={handleCssChange}
          />
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <p className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
              justify-content <span className="font-sans font-normal text-slate-500">(horizontal)</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {FLEX_JUSTIFY_OPTIONS.map((opt) => {
                const active = justify === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateLayout('justify', opt.value)}
                    className={`rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-all ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white shadow-sm dark:border-blue-500 dark:bg-blue-500'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <p className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
              align-items <span className="font-sans font-normal text-slate-500">(vertical)</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {FLEX_ALIGN_OPTIONS.map((opt) => {
                const active = align === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateLayout('align', opt.value)}
                    className={`rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-all ${
                      active
                        ? 'border-purple-600 bg-purple-600 text-white shadow-sm dark:border-purple-500 dark:bg-purple-500'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {isMatched ? (
          <button
            id="flex-next-btn"
            type="button"
            onClick={() => advance(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-transform hover:-translate-y-0.5 hover:bg-emerald-500"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{index + 1 >= FLEX_PUZZLES.length ? 'Finish Pond' : 'Next Puzzle'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pick both Flexbox values to guide {level.frogs === 2 ? 'both frogs' : 'the frog'} onto the glowing lilypad!
          </p>
        )}

        {!isMatched && (
          <button
            type="button"
            onClick={() => advance(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Skip
          </button>
        )}
      </div>
    </div>
  );
}
