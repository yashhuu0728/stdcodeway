import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bug,
  Clock,
  Flame,
  Heart,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { ARCADE_CODE_TOKENS } from '../../data/gamesData';
import { playArcadeSound } from '../../utils/arcadeSound';

const GAME_DURATION = 45;
const MAX_LIVES = 3;
const TICK_MS = 50;
const SPAWN_INTERVAL_MS = 1450;
const LANES = [18, 50, 82];

let nextTokenId = 1;

function pickNextToken(usedLanes) {
  const availableLanes = LANES.filter((l) => !usedLanes.includes(l));
  const lane =
    availableLanes.length > 0
      ? availableLanes[Math.floor(Math.random() * availableLanes.length)]
      : LANES[Math.floor(Math.random() * LANES.length)];

  // ~60% buggy tokens so action stays lively and rewarding
  const buggyPool = ARCADE_CODE_TOKENS.filter((t) => t.isBug);
  const cleanPool = ARCADE_CODE_TOKENS.filter((t) => !t.isBug);
  const isBug = Math.random() < 0.6;
  const pool = isBug ? buggyPool : cleanPool;
  const sample = pool[Math.floor(Math.random() * pool.length)];

  return {
    id: nextTokenId++,
    ...sample,
    lane,
    y: -10,
    speed: 1.05 + Math.random() * 0.45, // percent per tick (~21-30%/sec)
  };
}

export default function BugHunterArcadeGame({
  onFinish,
  soundEnabled = true,
  onFeedback,
  onComboChange,
  onWin,
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused' | 'done'
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [lives, setLives] = useState(MAX_LIVES);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [bugsSquashed, setBugsSquashed] = useState(0);
  const [cleanPassed, setCleanPassed] = useState(0);
  const [tokens, setTokens] = useState([]);
  const [bursts, setBursts] = useState([]);
  const [lastEvent, setLastEvent] = useState(null);
  const [shakeCount, setShakeCount] = useState(0);

  const tokensRef = useRef([]);
  const livesRef = useRef(MAX_LIVES);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const bugsRef = useRef(0);
  const cleanRef = useRef(0);
  const timeRef = useRef(GAME_DURATION);
  const elapsedRef = useRef(0);
  const spawnAccumRef = useRef(0);
  const finishedRef = useRef(false);
  const soundRef = useRef(soundEnabled);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const emitFeedback = useCallback(
    (payload) => {
      onFeedback?.(payload);
    },
    [onFeedback]
  );

  const triggerEndGame = useCallback(
    (finalLives, finalScore, finalBugs, finalMaxCombo) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setStatus('done');
      const xpEarned = Math.max(20, Math.round(finalScore * 0.45) + finalBugs * 4);
      onFinish?.('bugHunterArcade', 'Bug Hunter Arcade', finalScore, xpEarned);
      onComboChange?.(0);
      if (finalScore > 0 && (finalLives > 0 || finalBugs >= 4 || finalMaxCombo >= 3)) {
        playArcadeSound('win', soundRef.current);
        onWin?.();
      }
    },
    [onComboChange, onFinish, onWin]
  );

  const spawnBurst = useCallback((lane, y, label, tone) => {
    const id = `${Date.now()}-${Math.random()}`;
    setBursts((prev) => [...prev.slice(-6), { id, lane, y, label, tone }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 650);
  }, []);

  const resetAndStart = useCallback(() => {
    finishedRef.current = false;
    tokensRef.current = [pickNextToken([])];
    livesRef.current = MAX_LIVES;
    scoreRef.current = 0;
    comboRef.current = 0;
    maxComboRef.current = 0;
    bugsRef.current = 0;
    cleanRef.current = 0;
    timeRef.current = GAME_DURATION;
    elapsedRef.current = 0;
    spawnAccumRef.current = 0;

    setTokens(tokensRef.current);
    setLives(MAX_LIVES);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setBugsSquashed(0);
    setCleanPassed(0);
    setTimeLeft(GAME_DURATION);
    setBursts([]);
    setLastEvent({
      tone: 'info',
      text: 'Tap only the BUGGY code chips before they hit the firewall!',
    });
    setStatus('playing');
    onComboChange?.(0);
    playArcadeSound('step', soundRef.current);
  }, [onComboChange]);

  useEffect(() => {
    if (status !== 'playing') return;

    const timerId = setInterval(() => {
      elapsedRef.current += TICK_MS;
      spawnAccumRef.current += TICK_MS;

      // Update countdown every tick using real accumulated ms
      const nextTime = Math.max(0, GAME_DURATION - Math.floor(elapsedRef.current / 1000));
      if (nextTime !== timeRef.current) {
        timeRef.current = nextTime;
        setTimeLeft(nextTime);
      }

      // Gentle speed ramp as the round progresses
      const speedRamp = 1 + Math.min(0.75, (GAME_DURATION - nextTime) * 0.016);
      const activeTokens = [];
      let lostLife = false;
      let escapedBug = null;
      let passedCleanCount = 0;

      for (const token of tokensRef.current) {
        const nextY = token.y + token.speed * speedRamp;
        if (nextY >= 90) {
          if (token.isBug) {
            lostLife = true;
            escapedBug = token;
          } else {
            passedCleanCount += 1;
          }
        } else {
          activeTokens.push({ ...token, y: nextY });
        }
      }

      // Spawn new token dynamically faster over time
      const dynamicInterval = Math.max(850, SPAWN_INTERVAL_MS - (GAME_DURATION - nextTime) * 14);
      if (spawnAccumRef.current >= dynamicInterval && activeTokens.length < 5) {
        spawnAccumRef.current = 0;
        const recentLanes = activeTokens.filter((t) => t.y < 28).map((t) => t.lane);
        activeTokens.push(pickNextToken(recentLanes));
      }

      tokensRef.current = activeTokens;
      setTokens(activeTokens);

      if (passedCleanCount > 0) {
        cleanRef.current += passedCleanCount;
        scoreRef.current += passedCleanCount * 5;
        setCleanPassed(cleanRef.current);
        setScore(scoreRef.current);
      }

      if (lostLife && escapedBug) {
        livesRef.current = Math.max(0, livesRef.current - 1);
        comboRef.current = 0;
        setLives(livesRef.current);
        setCombo(0);
        setShakeCount((s) => s + 1);
        onComboChange?.(0);
        playArcadeSound('wrong', soundRef.current);
        setLastEvent({
          tone: 'error',
          text: `Bug breached firewall: ${escapedBug.code} — ${escapedBug.reason}`,
        });
        emitFeedback({ text: '-1 Heart (Bug slipped!)', tone: 'error', x: escapedBug.lane });
      }

      if (livesRef.current <= 0 || nextTime <= 0) {
        clearInterval(timerId);
        triggerEndGame(livesRef.current, scoreRef.current, bugsRef.current, maxComboRef.current);
      }
    }, TICK_MS);

    return () => clearInterval(timerId);
  }, [emitFeedback, onComboChange, status, triggerEndGame]);

  const handleTokenClick = (token) => {
    if (status !== 'playing') return;

    // Remove token immediately
    tokensRef.current = tokensRef.current.filter((t) => t.id !== token.id);
    setTokens(tokensRef.current);

    if (token.isBug) {
      const nextCombo = comboRef.current + 1;
      const mult = Math.min(nextCombo, 4);
      const pts = 15 * mult;

      comboRef.current = nextCombo;
      maxComboRef.current = Math.max(maxComboRef.current, nextCombo);
      bugsRef.current += 1;
      scoreRef.current += pts;

      setCombo(nextCombo);
      setMaxCombo(maxComboRef.current);
      setBugsSquashed(bugsRef.current);
      setScore(scoreRef.current);
      onComboChange?.(nextCombo);

      playArcadeSound('zap', soundRef.current, nextCombo);
      spawnBurst(token.lane, Math.max(10, token.y), `+${pts}`, 'win');
      emitFeedback({
        text: nextCombo >= 2 ? `COMBO x${nextCombo}! +${pts}` : `+${pts} pts`,
        tone: nextCombo >= 2 ? 'combo' : 'xp',
        x: token.lane,
      });
      setLastEvent({
        tone: 'ok',
        text: `Squashed ${token.lang} bug: ${token.reason}`,
      });
    } else {
      livesRef.current = Math.max(0, livesRef.current - 1);
      comboRef.current = 0;

      setLives(livesRef.current);
      setCombo(0);
      setShakeCount((s) => s + 1);
      onComboChange?.(0);

      playArcadeSound('wrong', soundRef.current);
      spawnBurst(token.lane, Math.max(10, token.y), 'CLEAN!', 'error');
      emitFeedback({
        text: 'Oops! That code was valid',
        tone: 'error',
        x: token.lane,
      });
      setLastEvent({
        tone: 'error',
        text: `Oops! "${token.code}" is clean (${token.reason}). Let valid code pass!`,
      });

      if (livesRef.current <= 0) {
        triggerEndGame(0, scoreRef.current, bugsRef.current, maxComboRef.current);
      }
    }
  };

  const xpPreview = Math.max(20, Math.round(score * 0.45) + bugsSquashed * 4);
  const timerPct = Math.round((timeLeft / GAME_DURATION) * 100);

  if (status === 'idle') {
    return (
      <div className="py-6 text-center sm:py-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-rose-500 via-purple-600 to-blue-600 text-white shadow-xl shadow-purple-600/25">
          <Bug className="h-8 w-8" />
        </div>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-purple-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
          <Zap className="h-3.5 w-3.5" />
          Falling-Code Arcade
        </span>
        <h3 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          Bug Hunter Arcade
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Code snippets from Python, Java, C, C++, JavaScript, HTML, and CSS rain toward your firewall.
          Squash only the <strong className="text-rose-600 dark:text-rose-400">buggy chips</strong> to build combos — let{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">clean code</strong> pass safely!
        </p>

        <div className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-3 text-left sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3.5">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
            <div>
              <p className="font-mono text-xs font-bold text-rose-700 dark:text-rose-300">
                cout &gt;&gt; &quot;Hi&quot;;
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                Tap buggy snippets! Builds streak multipliers up to <strong>4x</strong>.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
            <div>
              <p className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                const xp = 100;
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                Don&apos;t tap clean code — letting it pass earns <strong>+5 pts</strong>!
              </p>
            </div>
          </div>
        </div>

        <button
          id="arcade-start-btn"
          type="button"
          onClick={resetAndStart}
          className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-purple-600/25 transition-transform hover:-translate-y-0.5"
        >
          <Play className="h-4 w-4 fill-current" />
          Start Arcade Run (45s)
        </button>
      </div>
    );
  }

  if (status === 'done') {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-purple-600 to-emerald-500 text-white shadow-lg">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="mt-5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          {lives > 0 ? 'Firewall Defended!' : 'Firewall Breached!'}
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Final score: <strong className="text-slate-900 dark:text-white">{score} pts</strong> • Earned{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">+{xpPreview} XP</strong>
        </p>

        <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <p className="font-display text-xl font-extrabold text-rose-600 dark:text-rose-400">
              {bugsSquashed}
            </p>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Bugs Squashed
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <p className="font-display text-xl font-extrabold text-purple-600 dark:text-purple-400">
              {maxCombo}x
            </p>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Max Combo
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <p className="font-display text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {cleanPassed}
            </p>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Clean Passed
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetAndStart}
          className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-purple-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-purple-600/20 transition-transform hover:-translate-y-0.5 hover:bg-purple-500"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1.5 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
            <Sparkles className="h-3.5 w-3.5" />
            Score: {score}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition-all ${
              combo >= 2
                ? 'animate-combo-glow bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-500 text-white'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            {combo}x Combo
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-3 py-1.5 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
            <Bug className="h-3.5 w-3.5" />
            {bugsSquashed}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Hearts */}
          <div className="flex items-center gap-1" aria-label={`${lives} lives left`}>
            {Array.from({ length: MAX_LIVES }).map((_, idx) => (
              <Heart
                key={idx}
                className={`h-5 w-5 transition-all ${
                  idx < lives
                    ? 'scale-100 fill-rose-500 text-rose-500'
                    : 'scale-90 text-slate-300 dark:text-slate-700'
                }`}
              />
            ))}
          </div>

          {/* Timer */}
          <span
            className={`inline-flex items-center gap-1 font-mono text-sm font-extrabold ${
              timeLeft <= 10
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            <Clock className="h-4 w-4" />
            {timeLeft}s
          </span>

          {/* Pause */}
          <button
            type="button"
            onClick={() => setStatus((s) => (s === 'paused' ? 'playing' : 'paused'))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            aria-label={status === 'paused' ? 'Resume game' : 'Pause game'}
          >
            {status === 'paused' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>

          {/* Restart */}
          <button
            type="button"
            onClick={resetAndStart}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            aria-label="Restart arcade game"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Timer Bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            timeLeft <= 10
              ? 'bg-rose-500'
              : 'bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500'
          }`}
          style={{ width: `${timerPct}%` }}
        />
      </div>

      {/* Falling-Code Arena */}
      <div
        key={shakeCount}
        className={`relative mt-4 h-[360px] overflow-hidden rounded-3xl border border-slate-700/80 bg-[#0B1221] shadow-inner select-none sm:h-[390px] ${
          shakeCount > 0 ? 'animate-shake-soft' : ''
        }`}
      >
        {/* Subtle cyber grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(56,189,248,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(124,58,237,0.22) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />

        {/* Lane guides */}
        {LANES.map((lane) => (
          <div
            key={lane}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-white/5"
            style={{ left: `${lane}%` }}
          />
        ))}

        {/* Falling code chips */}
        {tokens.map((token) => (
          <button
            key={token.id}
            type="button"
            onClick={() => handleTokenClick(token)}
            style={{
              left: `${token.lane}%`,
              top: `${token.y}%`,
              transform: 'translate(-50%, 0)',
              transition: 'top 55ms linear',
            }}
            className={`arcade-token group absolute z-10 flex w-[136px] flex-col items-start rounded-2xl border px-3 py-2 text-left shadow-xl backdrop-blur-sm transition-transform hover:scale-105 active:scale-95 sm:w-[178px] ${
              token.isBug
                ? 'border-rose-400/80 bg-rose-950/90 text-rose-100 shadow-rose-500/20 hover:border-amber-300'
                : 'border-emerald-400/65 bg-slate-900/90 text-emerald-100 shadow-emerald-500/15 hover:border-sky-300'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider">
              <span className={token.isBug ? 'text-amber-300' : 'text-sky-300'}>
                {token.lang}
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                  token.isBug
                    ? 'bg-rose-500/30 text-rose-200'
                    : 'bg-emerald-500/25 text-emerald-200'
                }`}
              >
                {token.isBug ? 'BUG' : 'CLEAN'}
              </span>
            </div>
            <span className="mt-1 w-full truncate font-mono text-[11px] font-semibold sm:text-xs">
              {token.code}
            </span>
          </button>
        ))}

        {/* Hit burst pings */}
        {bursts.map((b) => (
          <div
            key={b.id}
            style={{ left: `${b.lane}%`, top: `${b.y}%` }}
            className={`animate-xp-pop pointer-events-none absolute z-20 rounded-full px-2.5 py-0.5 font-mono text-xs font-extrabold shadow-lg ${
              b.tone === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-500 text-white'
            }`}
          >
            {b.label}
          </div>
        ))}

        {/* Firewall Bottom Danger Line */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-between border-t-2 border-dashed border-rose-500/70 bg-gradient-to-t from-rose-950/60 to-transparent px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-rose-300">
          <span>Firewall Line</span>
          <span>Tap Bugs Only</span>
        </div>

        {/* Pause Overlay */}
        {status === 'paused' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-sm">
            <p className="font-display text-2xl font-extrabold text-white">Paused</p>
            <button
              type="button"
              onClick={() => setStatus('playing')}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
            >
              <Play className="h-4 w-4 fill-current" />
              Resume
            </button>
          </div>
        )}
      </div>

      {/* Live Status Strip */}
      {lastEvent && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold ${
            lastEvent.tone === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : lastEvent.tone === 'error'
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300'
          }`}
        >
          {lastEvent.tone === 'ok' ? (
            <ShieldCheck className="h-4 w-4 shrink-0" />
          ) : lastEvent.tone === 'error' ? (
            <ShieldAlert className="h-4 w-4 shrink-0" />
          ) : (
            <Zap className="h-4 w-4 shrink-0 text-blue-500" />
          )}
          <span>{lastEvent.text}</span>
        </div>
      )}
    </div>
  );
}
