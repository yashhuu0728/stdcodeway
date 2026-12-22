import { useCallback, useRef, useState } from 'react';
import {
  Award,
  Bug,
  CheckCircle2,
  Code2,
  Cpu,
  Flame,
  Gamepad2,
  LayoutGrid,
  Puzzle,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import BugHunterArcadeGame from '../components/games/BugHunterArcadeGame';
import CodeFixerGame from '../components/games/CodeFixerGame';
import ConfettiCanvas from '../components/games/ConfettiCanvas';
import FlexboxFrogGame from '../components/games/FlexboxFrogGame';
import LogicVisualizerGame from '../components/games/LogicVisualizerGame';
import OutputPredictorGame from '../components/games/OutputPredictorGame';
import XpPopLayer from '../components/games/XpPopLayer';
import LiveCodeEditor from '../components/ide/LiveCodeEditor';
import { BUG_CHALLENGES, MATCH_PAIRS } from '../data/gamesData';
import {
  drawQuizQuestions,
  getQuizBankStats,
  QUIZ_COURSE_IDS,
} from '../data/quizBank';
import { useProgress } from '../context/ProgressContext';
import { playArcadeSound } from '../utils/arcadeSound';
import { validateCodeStrict } from '../utils/strictValidator';

const SOUND_STORAGE_KEY = 'stdcodeway-sound';

function readInitialSound() {
  try {
    const saved = localStorage.getItem(SOUND_STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

const QUIZ_FILTER_LABELS = {
  all: 'All (540)',
  java: 'Java',
  python: 'Python',
  c: 'C',
  cpp: 'C++',
  html: 'HTML',
  css: 'CSS',
  javascript: 'JS',
  linux: 'Linux',
  windows: 'Windows',
};

function QuizGame({ onFinish, soundEnabled, onFeedback, onComboChange, onWin }) {
  const [courseFilter, setCourseFilter] = useState('all');
  const [questions, setQuestions] = useState(() => drawQuizQuestions('all', 8));
  const [bankStats, setBankStats] = useState(() => getQuizBankStats('all'));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);
  const [done, setDone] = useState(false);

  const current = questions[index];

  const startFreshRound = (nextFilter = courseFilter) => {
    const prevIds = questions.map((q) => q.id).filter(Boolean);
    const nextQs = drawQuizQuestions(nextFilter, 8, prevIds);
    setCourseFilter(nextFilter);
    setQuestions(nextQs);
    setBankStats(getQuizBankStats(nextFilter));
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setDone(false);
    onComboChange?.(0);
  };

  const handleAnswer = (optIdx) => {
    if (selected !== null) return;
    setSelected(optIdx);
    const correct = optIdx === current.answer;
    if (correct) {
      const nextStreak = streak + 1;
      const gain = 20 + (nextStreak - 1) * 5;
      setStreak(nextStreak);
      setScore((s) => s + gain);
      onComboChange?.(nextStreak);
      playArcadeSound('correct', soundEnabled, nextStreak);
      onFeedback?.({
        text: nextStreak >= 2 ? `COMBO x${nextStreak}! +${gain} pts` : `Nice! +${gain} pts`,
        tone: nextStreak >= 2 ? 'combo' : 'xp',
        x: 50,
      });
    } else {
      setStreak(0);
      setShakeCount((s) => s + 1);
      onComboChange?.(0);
      playArcadeSound('wrong', soundEnabled);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setDone(true);
      const xpEarned = Math.max(20, Math.round(score * 0.6));
      onFinish('quiz', 'Code Quiz Blitz', score, xpEarned);
      if (score >= 100) {
        playArcadeSound('win', soundEnabled);
        onWin?.();
      }
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    playArcadeSound('step', soundEnabled);
  };

  const handleRestart = () => {
    startFreshRound(courseFilter);
  };

  if (done) {
    return (
      <div className="py-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="mt-5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Quiz Complete!
        </h3>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          You scored <strong className="text-slate-900 dark:text-white">{score} pts</strong> and earned{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">
            +{Math.max(20, Math.round(score * 0.6))} XP
          </strong>
          . ({bankStats.seenCount}/{bankStats.total} unique questions seen)
        </p>
        <button
          id="quiz-play-again-btn"
          type="button"
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-blue-700"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again (Fresh Questions)
        </button>
      </div>
    );
  }

  return (
    <div
      key={shakeCount}
      className={shakeCount > 0 && selected !== null && selected !== current.answer ? 'animate-shake-soft' : ''}
    >
      {/* Course Filter Pills */}
      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter quiz course">
        {['all', ...QUIZ_COURSE_IDS].map((id) => {
          const active = courseFilter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => startFreshRound(id)}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition-colors ${
                active
                  ? 'bg-blue-600 text-white dark:bg-blue-500'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {QUIZ_FILTER_LABELS[id] || id}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
          Question {index + 1} / {questions.length} • {current.language} • Bank {bankStats.seenCount}/{bankStats.total}
        </span>
        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
          <span>Score: {score}</span>
          {streak > 1 && (
            <span className="animate-combo-glow inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 px-2.5 py-0.5 text-white">
              <Zap className="h-3.5 w-3.5 fill-current" />
              {streak}x streak
            </span>
          )}
        </div>
      </div>

      <h3 className="mt-5 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
        {current.prompt}
      </h3>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {current.options.map((opt, idx) => {
          let style =
            'border-slate-200 bg-slate-50 text-slate-800 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-blue-400/60';
          if (selected !== null) {
            if (idx === current.answer) {
              style =
                'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
            } else if (idx === selected) {
              style = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
            } else {
              style = 'border-slate-200 bg-slate-50/50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40';
            }
          }
          return (
            <button
              key={`${opt}-${idx}`}
              type="button"
              onClick={() => handleAnswer(idx)}
              className={`flex items-center justify-between rounded-2xl border p-4 text-left text-sm font-semibold transition-all duration-200 ${style}`}
            >
              <span className="font-mono">{opt}</span>
              {selected !== null && idx === current.answer && (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              )}
              {selected === idx && idx !== current.answer && (
                <XCircle className="h-5 w-5 text-rose-500" />
              )}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="animate-fade-up mt-5 flex flex-col justify-between gap-4 rounded-2xl bg-slate-100 p-4 sm:flex-row sm:items-center dark:bg-slate-800/80">
          <p className="text-sm text-slate-700 dark:text-slate-300">{current.explanation}</p>
          <button
            type="button"
            onClick={handleNext}
            className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            {index + 1 >= questions.length ? 'See Results' : 'Next Question'}
          </button>
        </div>
      )}
    </div>
  );
}

function mapBugLanguage(label) {
  const low = String(label || '').toLowerCase();
  if (low === 'c++') return 'cpp';
  if (low === 'js') return 'javascript';
  return low;
}

function BugBusterGame({ onFinish, soundEnabled, onFeedback, onComboChange, onWin }) {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState('spot'); // 'spot' | 'editor'
  const [pickedLine, setPickedLine] = useState(null);
  const [editorText, setEditorText] = useState(BUG_CHALLENGES[0].lines.join('\n'));
  const [editorFeedback, setEditorFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);
  const [done, setDone] = useState(false);

  const challenge = BUG_CHALLENGES[index];
  const challengeLang = mapBugLanguage(challenge.language);

  const handlePick = (lineIdx) => {
    if (pickedLine !== null) return;
    setPickedLine(lineIdx);
    if (lineIdx === challenge.bugLine) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((s) => s + 25);
      onComboChange?.(nextStreak);
      playArcadeSound('zap', soundEnabled, nextStreak);
      onFeedback?.({
        text: nextStreak >= 2 ? `COMBO x${nextStreak}! Bug Found!` : 'Bug Found! +25 pts',
        tone: nextStreak >= 2 ? 'combo' : 'xp',
        x: 50,
      });
    } else {
      setStreak(0);
      setShakeCount((s) => s + 1);
      onComboChange?.(0);
      playArcadeSound('wrong', soundEnabled);
    }
  };

  const handleCheckEditorFix = () => {
    if (pickedLine !== null) return;
    const res = validateCodeStrict(challengeLang, editorText);
    if (!res.ok) {
      setStreak(0);
      setShakeCount((s) => s + 1);
      onComboChange?.(0);
      playArcadeSound('wrong', soundEnabled);
      setEditorFeedback({ ok: false, msg: `Line ${res.error.line}: ${res.error.message}` });
      return;
    }
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    setScore((s) => s + 35);
    setPickedLine(challenge.bugLine);
    setEditorFeedback({ ok: true, msg: 'Clean syntax! +35 pts (IDE Fix Bonus!)' });
    onComboChange?.(nextStreak);
    playArcadeSound('correct', soundEnabled, nextStreak);
    onFeedback?.({
      text: `Fixed in IDE! +35 pts`,
      tone: nextStreak >= 2 ? 'combo' : 'xp',
      x: 50,
    });
  };

  const handleNext = () => {
    if (index + 1 >= BUG_CHALLENGES.length) {
      setDone(true);
      const xpEarned = Math.max(20, Math.round(score * 0.6));
      onFinish('bugBuster', 'Bug Buster', score, xpEarned);
      if (score >= BUG_CHALLENGES.length * 15) {
        playArcadeSound('win', soundEnabled);
        onWin?.();
      }
      return;
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    setPickedLine(null);
    setEditorText(BUG_CHALLENGES[nextIdx].lines.join('\n'));
    setEditorFeedback(null);
    playArcadeSound('step', soundEnabled);
  };

  const handleRestart = () => {
    setIndex(0);
    setPickedLine(null);
    setEditorText(BUG_CHALLENGES[0].lines.join('\n'));
    setEditorFeedback(null);
    setScore(0);
    setStreak(0);
    setDone(false);
    onComboChange?.(0);
  };

  if (done) {
    return (
      <div className="py-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-purple-600 to-rose-500 text-white shadow-lg">
          <Bug className="h-8 w-8" />
        </div>
        <h3 className="mt-5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Bug Hunt Complete!
        </h3>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Final score: <strong className="text-slate-900 dark:text-white">{score} pts</strong> •{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">
            +{Math.max(20, Math.round(score * 0.6))} XP
          </strong>
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-purple-600 px-5 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-purple-700"
        >
          <RotateCcw className="h-4 w-4" />
          Hunt Again
        </button>
      </div>
    );
  }

  return (
    <div
      key={shakeCount}
      className={shakeCount > 0 && pickedLine !== null && pickedLine !== challenge.bugLine ? 'animate-shake-soft' : ''}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-purple-500/10 px-3 py-1 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
            Bug {index + 1} / {BUG_CHALLENGES.length} • {challenge.language}
          </span>
          <button
            id="bugbuster-mode-toggle"
            type="button"
            onClick={() => {
              setMode((m) => (m === 'spot' ? 'editor' : 'spot'));
              setEditorText(challenge.lines.join('\n'));
              setEditorFeedback(null);
            }}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
              mode === 'editor'
                ? 'border-sky-500 bg-sky-600 text-white'
                : 'border-slate-200 bg-slate-100 text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Code2 className="h-3 w-3" />
            <span>{mode === 'editor' ? 'Spot Line Mode' : 'Fix in IDE (+Bonus)'}</span>
          </button>
        </div>
        <div className="flex items-center gap-2.5">
          {streak >= 2 && (
            <span className="animate-combo-glow inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-purple-600 to-emerald-500 px-2.5 py-0.5 text-white">
              <Flame className="h-3 w-3" />
              {streak}x
            </span>
          )}
          <span className="text-slate-600 dark:text-slate-300">Score: {score} pts</span>
        </div>
      </div>

      <h3 className="mt-5 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
        {challenge.title}
      </h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        {mode === 'editor'
          ? 'Fix the bug directly using the shared Live IDE editor, red underlines, and Tab fixes.'
          : challenge.description}
      </p>

      {mode === 'editor' ? (
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A]">
          <LiveCodeEditor
            id="bugbuster-ide-editor"
            language={challengeLang}
            languageLabel={challenge.language}
            value={editorText}
            heightClass="h-[180px]"
            compact
            onRun={handleCheckEditorFix}
            onChange={(val) => {
              setEditorText(val);
              if (editorFeedback && !editorFeedback.ok) setEditorFeedback(null);
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/70 px-3 py-2">
            <span className={`text-xs font-semibold ${editorFeedback?.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
              {editorFeedback?.msg || 'Press Check Fix or Ctrl+Enter when clean.'}
            </span>
            {pickedLine === null && (
              <button
                type="button"
                onClick={handleCheckEditorFix}
                className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Check Fix
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] p-3">
          {challenge.lines.map((line, lineIdx) => {
            let rowStyle = 'hover:bg-slate-800/80 text-slate-200';
            if (pickedLine !== null) {
              if (lineIdx === challenge.bugLine) {
                rowStyle = 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/50';
              } else if (lineIdx === pickedLine) {
                rowStyle = 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/50';
              } else {
                rowStyle = 'text-slate-500';
              }
            }
            return (
              <button
                key={lineIdx}
                type="button"
                onClick={() => handlePick(lineIdx)}
                className={`flex w-full items-center gap-4 rounded-xl px-3 py-2.5 text-left font-mono text-sm transition-colors ${rowStyle}`}
              >
                <span className="w-5 select-none text-right text-xs text-slate-500">
                  {lineIdx + 1}
                </span>
                <span className="overflow-x-auto whitespace-pre">{line}</span>
              </button>
            );
          })}
        </div>
      )}

      {pickedLine !== null && (
        <div className="animate-fade-up mt-5 flex flex-col justify-between gap-4 rounded-2xl bg-slate-100 p-4 sm:flex-row sm:items-center dark:bg-slate-800/80">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <strong
              className={
                pickedLine === challenge.bugLine
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }
            >
              {pickedLine === challenge.bugLine ? 'Nailed it! ' : 'Close! '}
            </strong>
            {challenge.fixExplanation}
          </p>
          <button
            type="button"
            onClick={handleNext}
            className="shrink-0 rounded-xl bg-purple-600 px-4 py-2 text-sm font-bold text-white hover:bg-purple-700"
          >
            {index + 1 >= BUG_CHALLENGES.length ? 'Finish' : 'Next Bug'}
          </button>
        </div>
      )}
    </div>
  );
}

function buildShuffledCards() {
  const cards = [];
  for (const pair of MATCH_PAIRS) {
    cards.push({ key: `${pair.id}-term`, pairId: pair.id, text: pair.term, kind: 'term' });
    cards.push({ key: `${pair.id}-match`, pairId: pair.id, text: pair.match, kind: 'match' });
  }
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function SyntaxMatchGame({ onFinish, soundEnabled, onFeedback, onComboChange, onWin }) {
  const [cards, setCards] = useState(buildShuffledCards);
  const [selected, setSelected] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [wrongFlash, setWrongFlash] = useState(false);

  const isComplete = matchedIds.length === MATCH_PAIRS.length;

  const handleCardClick = (card) => {
    if (wrongFlash || matchedIds.includes(card.pairId)) return;
    if (selected.some((s) => s.key === card.key)) return;

    const next = [...selected, card];
    setSelected(next);
    playArcadeSound('step', soundEnabled);

    if (next.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      if (next[0].pairId === next[1].pairId && next[0].kind !== next[1].kind) {
        const nextMatched = [...matchedIds, card.pairId];
        setMatchedIds(nextMatched);
        setSelected([]);
        playArcadeSound('correct', soundEnabled, nextMatched.length);
        onFeedback?.({ text: 'Matched!', tone: 'xp', x: 50 });
        onComboChange?.(nextMatched.length);
        if (nextMatched.length === MATCH_PAIRS.length) {
          const score = Math.max(40, 140 - nextMoves * 5);
          onFinish('syntaxMatch', 'Syntax Match', score, 45);
          playArcadeSound('win', soundEnabled);
          onWin?.();
        }
      } else {
        setWrongFlash(true);
        playArcadeSound('wrong', soundEnabled);
        onComboChange?.(0);
        setTimeout(() => {
          setSelected([]);
          setWrongFlash(false);
        }, 650);
      }
    }
  };

  const handleRestart = () => {
    setCards(buildShuffledCards());
    setSelected([]);
    setMatchedIds([]);
    setMoves(0);
    setWrongFlash(false);
    onComboChange?.(0);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-700 dark:text-emerald-300">
          Matched {matchedIds.length} / {MATCH_PAIRS.length}
        </span>
        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
          <span>Moves: {moves}</span>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3 w-3" />
            Shuffle
          </button>
        </div>
      </div>

      {isComplete ? (
        <div className="py-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg">
            <Sparkles className="h-8 w-8" />
          </div>
          <h3 className="mt-5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            All Pairs Matched!
          </h3>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Finished in <strong>{moves} moves</strong> and claimed{' '}
            <strong className="text-emerald-600 dark:text-emerald-400">+45 XP</strong>.
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-500"
          >
            <RotateCcw className="h-4 w-4" />
            Play Again
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {cards.map((card) => {
            const matched = matchedIds.includes(card.pairId);
            const active = selected.some((s) => s.key === card.key);
            let cardClass =
              'border-slate-200 bg-slate-50 text-slate-800 hover:-translate-y-0.5 hover:border-emerald-400/70 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200';
            if (matched) {
              cardClass =
                'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 opacity-75 dark:text-emerald-300';
            } else if (active && wrongFlash) {
              cardClass = 'animate-shake-soft border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
            } else if (active) {
              cardClass =
                'border-blue-500 bg-blue-600 text-white shadow-md shadow-blue-600/20 scale-[1.02]';
            }

            return (
              <button
                key={card.key}
                type="button"
                onClick={() => handleCardClick(card)}
                className={`flex min-h-[78px] items-center justify-center rounded-2xl border p-3 text-center text-sm font-semibold transition-all duration-200 ${cardClass} ${
                  card.kind === 'term' ? 'font-mono' : ''
                }`}
              >
                {card.text}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const GAME_TABS = [
  {
    id: 'codeFixer',
    name: 'Code Fixer Lab',
    tag: 'LIVE IDE',
    description: 'Debug all 7 languages with real-time red/green IDE diagnostics',
    icon: Code2,
    activeBg: 'bg-gradient-to-br from-sky-500 via-indigo-600 to-emerald-500 text-white border-transparent shadow-sky-600/30',
  },
  {
    id: 'bugHunterArcade',
    name: 'Bug Hunter Arcade',
    tag: 'ARCADE',
    description: 'Catch falling buggy code before it hits the firewall',
    icon: Zap,
    activeBg: 'bg-gradient-to-br from-rose-500 via-purple-600 to-blue-600 text-white border-transparent shadow-purple-600/30',
  },
  {
    id: 'flexboxPuzzle',
    name: 'CSS Layout Hop',
    tag: 'VISUAL',
    description: 'Hop the frog onto rippling lilypads using Flexbox',
    icon: LayoutGrid,
    activeBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-transparent shadow-emerald-600/30',
  },
  {
    id: 'logicVisualizer',
    name: 'Logic Visualizer',
    tag: 'TRACE',
    description: 'Step through live variables & predict the final output',
    icon: Cpu,
    activeBg: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-transparent shadow-blue-600/30',
  },
  {
    id: 'outputPredictor',
    name: 'Output Predictor',
    tag: 'TIMED',
    description: 'Beat the 20s clock & guess exact printed output',
    icon: Terminal,
    activeBg: 'bg-gradient-to-br from-blue-600 to-cyan-600 text-white border-transparent shadow-blue-600/30',
  },
  {
    id: 'quiz',
    name: 'Code Quiz Blitz',
    tag: 'BLITZ',
    description: 'Rapid questions across Java, Python, C, HTML & CSS',
    icon: Gamepad2,
    activeBg: 'bg-gradient-to-br from-indigo-600 to-blue-600 text-white border-transparent shadow-indigo-600/30',
  },
  {
    id: 'bugBuster',
    name: 'Bug Buster',
    tag: 'DEBUG',
    description: 'Spot the broken line before the program crashes',
    icon: Bug,
    activeBg: 'bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white border-transparent shadow-purple-600/30',
  },
  {
    id: 'syntaxMatch',
    name: 'Syntax Match',
    tag: 'MEMORY',
    description: 'Pair code symbols with what they actually do',
    icon: Puzzle,
    activeBg: 'bg-gradient-to-br from-emerald-600 to-green-600 text-white border-transparent shadow-emerald-600/30',
  },
];

export default function Games() {
  const [activeGame, setActiveGame] = useState('bugHunterArcade');
  const [soundEnabled, setSoundEnabled] = useState(readInitialSound);
  const [sessionCombo, setSessionCombo] = useState(0);
  const [pops, setPops] = useState([]);
  const [confettiKey, setConfettiKey] = useState(0);
  const popIdRef = useRef(1);

  const { gameHighScores, gameBestPct, isGameMaster, recordGameResult } = useProgress();

  const opPct = gameBestPct?.outputPredictor || 0;
  const fpPct = gameBestPct?.flexboxPuzzle || 0;

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      if (next) playArcadeSound('step', true);
      return next;
    });
  };

  const handleFeedback = useCallback(({ text, tone = 'xp', x = 50 }) => {
    const id = popIdRef.current++;
    setPops((prev) => [...prev.slice(-4), { id, text, tone, x }]);
    setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== id));
    }, 1050);
  }, []);

  const handleWin = useCallback(() => {
    setConfettiKey((k) => k + 1);
  }, []);

  const handleSwitchGame = (id) => {
    setActiveGame(id);
    setSessionCombo(0);
    playArcadeSound('step', soundEnabled);
  };

  const sharedGameProps = {
    onFinish: recordGameResult,
    soundEnabled,
    onFeedback: handleFeedback,
    onComboChange: setSessionCombo,
    onWin: handleWin,
  };

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Confetti Burst Canvas */}
      <ConfettiCanvas burstKey={confettiKey} />

      {/* Vibrant Arcade Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-blue-600/10 via-purple-600/10 to-emerald-500/10 p-6 sm:p-8 dark:border-slate-800 dark:from-blue-600/15 dark:via-purple-600/15 dark:to-emerald-500/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-purple-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 left-8 h-40 w-40 rounded-full bg-emerald-500/20 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-purple-700 shadow-sm dark:bg-slate-900/80 dark:text-purple-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              8 Interactive Coding Games
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
              Coding Games Arcade
            </h1>
            <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-300">
              Squash falling bugs, hop across CSS ponds, and trace live code step by step. Chain combos for bonus XP and confetti wins!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live Combo Pill */}
            <div
              className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-extrabold transition-all ${
                sessionCombo >= 2
                  ? 'animate-combo-glow border-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-500 text-white'
                  : 'border-slate-200/90 bg-white/85 text-slate-600 dark:border-slate-700 dark:bg-slate-900/85 dark:text-slate-300'
              }`}
            >
              <Flame className={`h-4 w-4 ${sessionCombo >= 2 ? 'fill-current' : 'text-amber-500'}`} />
              <span>{sessionCombo >= 2 ? `Streak x${sessionCombo}!` : 'Combo Ready'}</span>
            </div>

            {/* Persisted Sound Toggle */}
            <button
              id="sound-toggle-btn"
              type="button"
              onClick={toggleSound}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200"
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-emerald-500" />
                  Sound On
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-slate-400" />
                  Sound Off
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Game Master Badge Tracker */}
      <div
        id="game-master-banner"
        className={`mt-6 flex flex-col justify-between gap-4 rounded-3xl border p-5 sm:flex-row sm:items-center ${
          isGameMaster
            ? 'animate-combo-glow border-emerald-500/40 bg-emerald-500/10 dark:bg-emerald-500/15'
            : 'border-purple-500/25 bg-white shadow-sm dark:border-purple-500/30 dark:bg-slate-900/90'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
              isGameMaster
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                : 'bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300'
            }`}
          >
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="font-display text-base font-extrabold text-slate-900 dark:text-white">
              {isGameMaster ? 'Badge Unlocked: Game Master!' : 'Unlock the Game Master Badge'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isGameMaster
                ? 'Awesome work! You scored above 80% in both Output Predictor and CSS Layout Hop (+100 bonus XP awarded).'
                : 'Score above 80% in both Output Predictor and CSS Layout Hop to earn +100 bonus XP.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span
            className={`rounded-full px-3 py-1 ${
              opPct > 80
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Output: {opPct}% {opPct > 80 ? '✓' : '/ >80%'}
          </span>
          <span
            className={`rounded-full px-3 py-1 ${
              fpPct > 80
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Layout Hop: {fpPct}% {fpPct > 80 ? '✓' : '/ >80%'}
          </span>
        </div>
      </div>

      {/* Game Selector Cards */}
      <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {GAME_TABS.map(({ id, name, tag, description, icon: Icon, activeBg }) => {
          const active = activeGame === id;
          return (
            <button
              key={id}
              id={`game-tab-${id}`}
              type="button"
              onClick={() => handleSwitchGame(id)}
              className={`group flex flex-col items-start rounded-3xl border p-5 text-left transition-all duration-200 hover:-translate-y-1 ${
                active
                  ? `${activeBg} shadow-xl`
                  : 'border-slate-200/80 bg-white text-slate-900 shadow-sm hover:border-blue-400/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-white'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wider ${
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-blue-500/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
                    }`}
                  >
                    {tag}
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      active ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Best: {gameHighScores[id] || 0}
                  </span>
                </div>
              </div>
              <h2 className="mt-4 font-display text-base font-extrabold">{name}</h2>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  active ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Game Arena */}
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-md sm:p-8 dark:border-slate-800 dark:bg-slate-900/95">
        <XpPopLayer pops={pops} />
        {activeGame === 'codeFixer' && <CodeFixerGame {...sharedGameProps} />}
        {activeGame === 'bugHunterArcade' && <BugHunterArcadeGame {...sharedGameProps} />}
        {activeGame === 'flexboxPuzzle' && <FlexboxFrogGame {...sharedGameProps} />}
        {activeGame === 'logicVisualizer' && <LogicVisualizerGame {...sharedGameProps} />}
        {activeGame === 'outputPredictor' && <OutputPredictorGame {...sharedGameProps} />}
        {activeGame === 'quiz' && <QuizGame {...sharedGameProps} />}
        {activeGame === 'bugBuster' && <BugBusterGame {...sharedGameProps} />}
        {activeGame === 'syntaxMatch' && <SyntaxMatchGame {...sharedGameProps} />}
      </div>
    </div>
  );
}
