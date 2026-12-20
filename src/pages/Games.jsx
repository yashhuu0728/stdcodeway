import { useMemo, useState } from 'react';
import {
  Award,
  Bug,
  CheckCircle2,
  Gamepad2,
  LayoutGrid,
  Puzzle,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import OutputPredictorGame from '../components/games/OutputPredictorGame';
import FlexboxFrogGame from '../components/games/FlexboxFrogGame';
import { BUG_CHALLENGES, MATCH_PAIRS, QUIZ_QUESTIONS } from '../data/gamesData';
import { useProgress } from '../context/ProgressContext';

function QuizGame({ onFinish }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);

  const questions = useMemo(() => QUIZ_QUESTIONS.slice(0, 6), []);
  const current = questions[index];

  const handleAnswer = (optIdx) => {
    if (selected !== null) return;
    setSelected(optIdx);
    const correct = optIdx === current.answer;
    if (correct) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((s) => s + 20 + (nextStreak - 1) * 5);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setDone(true);
      const xpEarned = Math.max(20, Math.round(score * 0.6));
      onFinish('quiz', 'Code Quiz Blitz', score, xpEarned);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setDone(false);
  };

  if (done) {
    return (
      <div className="py-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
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
          .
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

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
          Question {index + 1} / {questions.length} • {current.language}
        </span>
        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
          <span>Score: {score}</span>
          {streak > 1 && (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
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
            'border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-400 hover:bg-blue-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-blue-400/60';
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
              key={opt}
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
        <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl bg-slate-100 p-4 sm:flex-row sm:items-center dark:bg-slate-800/80">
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

function BugBusterGame({ onFinish }) {
  const [index, setIndex] = useState(0);
  const [pickedLine, setPickedLine] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const challenge = BUG_CHALLENGES[index];

  const handlePick = (lineIdx) => {
    if (pickedLine !== null) return;
    setPickedLine(lineIdx);
    if (lineIdx === challenge.bugLine) {
      setScore((s) => s + 25);
    }
  };

  const handleNext = () => {
    if (index + 1 >= BUG_CHALLENGES.length) {
      setDone(true);
      const xpEarned = Math.max(20, Math.round(score * 0.6));
      onFinish('bugBuster', 'Bug Buster', score, xpEarned);
      return;
    }
    setIndex((i) => i + 1);
    setPickedLine(null);
  };

  const handleRestart = () => {
    setIndex(0);
    setPickedLine(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <div className="py-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400">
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
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <span className="rounded-full bg-purple-500/10 px-3 py-1 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
          Bug {index + 1} / {BUG_CHALLENGES.length} • {challenge.language}
        </span>
        <span className="text-slate-600 dark:text-slate-300">Score: {score} pts</span>
      </div>

      <h3 className="mt-5 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
        {challenge.title}
      </h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{challenge.description}</p>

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

      {pickedLine !== null && (
        <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl bg-slate-100 p-4 sm:flex-row sm:items-center dark:bg-slate-800/80">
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

function SyntaxMatchGame({ onFinish }) {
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

    if (next.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      if (next[0].pairId === next[1].pairId && next[0].kind !== next[1].kind) {
        const nextMatched = [...matchedIds, card.pairId];
        setMatchedIds(nextMatched);
        setSelected([]);
        if (nextMatched.length === MATCH_PAIRS.length) {
          const score = Math.max(40, 140 - nextMoves * 5);
          onFinish('syntaxMatch', 'Syntax Match', score, 45);
        }
      } else {
        setWrongFlash(true);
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
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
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
              cardClass = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
            } else if (active) {
              cardClass =
                'border-blue-500 bg-blue-600 text-white shadow-md shadow-blue-600/20';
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
    id: 'outputPredictor',
    name: 'Output Predictor',
    description: 'Beat the 20s clock & guess exact printed output',
    icon: Terminal,
    activeBg: 'bg-blue-600 text-white border-blue-600 shadow-blue-600/20',
  },
  {
    id: 'flexboxPuzzle',
    name: 'Flexbox Frog',
    description: 'Guide the cute frog onto lilypads with CSS',
    icon: LayoutGrid,
    activeBg: 'bg-emerald-600 text-white border-emerald-600 shadow-emerald-600/20',
  },
  {
    id: 'quiz',
    name: 'Code Quiz Blitz',
    description: 'Rapid questions across all 5 languages',
    icon: Gamepad2,
    activeBg: 'bg-blue-600 text-white border-blue-600 shadow-blue-600/20',
  },
  {
    id: 'bugBuster',
    name: 'Bug Buster',
    description: 'Spot the broken line before it crashes',
    icon: Bug,
    activeBg: 'bg-purple-600 text-white border-purple-600 shadow-purple-600/20',
  },
  {
    id: 'syntaxMatch',
    name: 'Syntax Match',
    description: 'Pair code symbols with what they do',
    icon: Puzzle,
    activeBg: 'bg-emerald-600 text-white border-emerald-600 shadow-emerald-600/20',
  },
];

export default function Games() {
  const [activeGame, setActiveGame] = useState('outputPredictor');
  const { gameHighScores, gameBestPct, isGameMaster, recordGameResult } = useProgress();

  const opPct = gameBestPct?.outputPredictor || 0;
  const fpPct = gameBestPct?.flexboxPuzzle || 0;

  return (
    <div className="animate-fade-up mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
          Coding Games
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
          Turn practice into play. Every finished round boosts your XP and updates your high scores.
        </p>
      </div>

      {/* Game Master Badge Tracker */}
      <div
        id="game-master-banner"
        className={`mt-6 flex flex-col justify-between gap-4 rounded-3xl border p-5 sm:flex-row sm:items-center ${
          isGameMaster
            ? 'border-emerald-500/40 bg-emerald-500/10 dark:bg-emerald-500/15'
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
                ? 'Awesome work! You scored above 80% in both Output Predictor and Flexbox Frog (+100 bonus XP awarded).'
                : 'Score above 80% in both Output Predictor and Flexbox Frog to earn +100 bonus XP.'}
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
            Flexbox: {fpPct}% {fpPct > 80 ? '✓' : '/ >80%'}
          </span>
        </div>
      </div>

      {/* Game Selector Cards */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAME_TABS.map(({ id, name, description, icon: Icon, activeBg }) => {
          const active = activeGame === id;
          return (
            <button
              key={id}
              id={`game-tab-${id}`}
              type="button"
              onClick={() => setActiveGame(id)}
              className={`group flex flex-col items-start rounded-3xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                active
                  ? `${activeBg} shadow-lg`
                  : 'border-slate-200/80 bg-white text-slate-900 shadow-sm hover:border-blue-400/50 dark:border-slate-800 dark:bg-slate-900 dark:text-white'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Icon className="h-6 w-6" />
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  Best: {gameHighScores[id] || 0}
                </span>
              </div>
              <h2 className="mt-4 font-display text-lg font-bold">{name}</h2>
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
      <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/90">
        {activeGame === 'outputPredictor' && <OutputPredictorGame onFinish={recordGameResult} />}
        {activeGame === 'flexboxPuzzle' && <FlexboxFrogGame onFinish={recordGameResult} />}
        {activeGame === 'quiz' && <QuizGame onFinish={recordGameResult} />}
        {activeGame === 'bugBuster' && <BugBusterGame onFinish={recordGameResult} />}
        {activeGame === 'syntaxMatch' && <SyntaxMatchGame onFinish={recordGameResult} />}
      </div>
    </div>
  );
}
