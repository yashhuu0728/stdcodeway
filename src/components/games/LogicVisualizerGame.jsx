import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import { VISUALIZER_PROGRAMS } from '../../data/gamesData';
import { playArcadeSound } from '../../utils/arcadeSound';

function highlightLine(line) {
  // Simple lightweight visual coloring for tracer lines
  const trimmed = line.trim();
  if (trimmed.startsWith('print') || trimmed.startsWith('console.log') || trimmed.startsWith('cout')) {
    return 'text-sky-300';
  }
  if (trimmed.startsWith('for') || trimmed.startsWith('if')) {
    return 'text-purple-300';
  }
  if (trimmed.startsWith('let ') || trimmed.startsWith('int ') || trimmed.startsWith('nums ')) {
    return 'text-emerald-300';
  }
  return 'text-slate-100';
}

export default function LogicVisualizerGame({
  onFinish,
  soundEnabled = true,
  onFeedback,
  onComboChange,
  onWin,
}) {
  const [programIdx, setProgramIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [checkpointPick, setCheckpointPick] = useState(null);
  const [solvedIds, setSolvedIds] = useState([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);

  const completedProgramRef = useRef(new Set());
  const soundRef = useRef(soundEnabled);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const program = VISUALIZER_PROGRAMS[programIdx];
  const step = program.steps[stepIdx];
  const prevStep = stepIdx > 0 ? program.steps[stepIdx - 1] : null;
  const isLastStep = stepIdx === program.steps.length - 1;
  const needsCheckpoint =
    stepIdx === program.checkpointStep && checkpointPick === null;
  const checkpointCorrect = checkpointPick === program.checkpointAnswer;
  const allProgramsDone = solvedIds.length === VISUALIZER_PROGRAMS.length;

  const finalizeProgram = useCallback(
    (prog, wasCorrect) => {
      if (completedProgramRef.current.has(prog.id)) return;
      completedProgramRef.current.add(prog.id);

      const bonus = wasCorrect ? 40 : 15;
      const nextScore = score + bonus;
      setScore(nextScore);
      setSolvedIds((prev) => (prev.includes(prog.id) ? prev : [...prev, prog.id]));

      const xpEarned = wasCorrect ? 35 : 15;
      onFinish?.('logicVisualizer', 'Logic Visualizer', nextScore, xpEarned);
      onFeedback?.({
        text: wasCorrect ? `Trace Complete! +${xpEarned} XP` : `Traced! +${xpEarned} XP`,
        tone: wasCorrect ? 'combo' : 'xp',
        x: 50,
      });

      if (wasCorrect) {
        playArcadeSound('win', soundRef.current);
        onWin?.();
      }
    },
    [onFeedback, onFinish, onWin, score]
  );

  const handleStepForward = useCallback(() => {
    if (needsCheckpoint || isLastStep) {
      setIsPlaying(false);
      return;
    }
    const nextIdx = Math.min(program.steps.length - 1, stepIdx + 1);
    setStepIdx(nextIdx);
    playArcadeSound('step', soundRef.current);

    if (nextIdx === program.steps.length - 1) {
      setIsPlaying(false);
      finalizeProgram(program, checkpointPick === program.checkpointAnswer);
    } else if (nextIdx === program.checkpointStep && checkpointPick === null) {
      setIsPlaying(false);
    }
  }, [checkpointPick, finalizeProgram, isLastStep, needsCheckpoint, program, stepIdx]);

  const handleStepBack = () => {
    setIsPlaying(false);
    setStepIdx((prev) => Math.max(0, prev - 1));
    playArcadeSound('step', soundRef.current);
  };

  const handleResetProgram = () => {
    setIsPlaying(false);
    setStepIdx(0);
    setCheckpointPick(null);
    playArcadeSound('step', soundRef.current);
  };

  const handleSelectProgram = (idx) => {
    setProgramIdx(idx);
    setStepIdx(0);
    setIsPlaying(false);
    setCheckpointPick(null);
    playArcadeSound('step', soundRef.current);
  };

  const handleCheckpointPick = (optIdx) => {
    if (checkpointPick !== null) return;
    setCheckpointPick(optIdx);
    const correct = optIdx === program.checkpointAnswer;
    if (correct) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      onComboChange?.(nextStreak);
      playArcadeSound('correct', soundRef.current, nextStreak);
      onFeedback?.({
        text: nextStreak >= 2 ? `COMBO x${nextStreak}! Prediction Correct!` : 'Prediction Correct! +25 bonus',
        tone: nextStreak >= 2 ? 'combo' : 'xp',
        x: 50,
      });
    } else {
      setStreak(0);
      setShakeCount((s) => s + 1);
      onComboChange?.(0);
      playArcadeSound('wrong', soundRef.current);
      onFeedback?.({
        text: 'Good try — watch the final step!',
        tone: 'error',
        x: 50,
      });
    }
  };

  // Auto-play ticker
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      handleStepForward();
    }, 1050);
    return () => clearInterval(id);
  }, [handleStepForward, isPlaying]);

  const varEntries = Object.entries(step.vars || {});
  const progressPct = Math.round(((stepIdx + 1) / program.steps.length) * 100);

  return (
    <div>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {VISUALIZER_PROGRAMS.map((item, idx) => {
            const active = idx === programIdx;
            const solved = solvedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectProgram(idx)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm dark:border-blue-500 dark:bg-blue-500'
                    : solved
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300'
                }`}
              >
                {solved && <CheckCircle2 className="h-3.5 w-3.5" />}
                <span>{item.title}</span>
                <span className="opacity-75">({item.language})</span>
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/10 px-3 py-1 text-xs font-bold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
          <Trophy className="h-3.5 w-3.5" />
          Score: {score} pts
        </span>
      </div>

      {/* Step Progress */}
      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
        <span>
          Step {stepIdx + 1} / {program.steps.length} • {program.filename}
        </span>
        <span>
          Traced: {solvedIds.length}/{VISUALIZER_PROGRAMS.length} programs
        </span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Tracer Split Stage */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Code Panel */}
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] shadow-inner lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-2.5 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-blue-400" />
              {program.filename}
            </span>
            <span className="rounded-md bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-300">
              Line {step.line + 1}
            </span>
          </div>

          <div className="space-y-1 p-3 font-mono text-xs sm:text-sm">
            {program.lines.map((line, idx) => {
              const isActive = idx === step.line;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 transition-all duration-300 ${
                    isActive
                      ? 'bg-emerald-500/20 ring-1 ring-emerald-400/60 shadow-sm shadow-emerald-500/10'
                      : 'opacity-70'
                  }`}
                >
                  <span className="flex w-7 shrink-0 items-center justify-end gap-1 text-[11px] text-slate-500">
                    {isActive && (
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                    {idx + 1}
                  </span>
                  <span
                    className={`overflow-x-auto whitespace-pre ${
                      isActive ? 'font-bold text-white' : highlightLine(line)
                    }`}
                  >
                    {line}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Memory & Console Panel */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Variables */}
          <div className="flex-1 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-700 dark:text-purple-300">
              <Sparkles className="h-3.5 w-3.5" />
              Live Memory / Variables
            </p>
            <div className="mt-3 space-y-2">
              {varEntries.map(([name, value]) => {
                const changed =
                  !prevStep || String(prevStep.vars?.[name]) !== String(value);
                return (
                  <div
                    key={name}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 font-mono text-xs transition-all duration-300 sm:text-sm ${
                      changed
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 shadow-sm dark:text-emerald-200'
                        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    <span className="font-bold">{name}</span>
                    <span className="flex items-center gap-1.5">
                      <span>{String(value)}</span>
                      {changed && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-sans text-[9px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                          updated
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Console Output */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-4 font-mono text-xs">
            <p className="flex items-center gap-1.5 font-sans text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <Terminal className="h-3.5 w-3.5 text-emerald-400" />
              Console Output
            </p>
            <div className="mt-2 min-h-[38px] text-emerald-300">
              {step.output.length > 0 ? (
                step.output.map((out, idx) => (
                  <p key={idx} className="animate-fade-up font-bold">
                    &gt; {out}
                  </p>
                ))
              ) : (
                <p className="text-slate-500 italic">Waiting for output statement…</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Step Explanation Banner */}
      <div className="mt-4 rounded-2xl border border-blue-500/25 bg-blue-50/70 px-4 py-3 text-sm text-slate-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-slate-200">
        <strong className="text-blue-700 dark:text-blue-300">What happened: </strong>
        {step.note}
      </div>

      {/* Predict Next Output Checkpoint */}
      {stepIdx === program.checkpointStep && (
        <div
          key={shakeCount}
          className={`mt-4 rounded-2xl border border-purple-500/40 bg-purple-500/10 p-4 sm:p-5 ${
            shakeCount > 0 && checkpointPick !== null && !checkpointCorrect
              ? 'animate-shake-soft'
              : ''
          }`}
        >
          <p className="text-xs font-extrabold uppercase tracking-wider text-purple-700 dark:text-purple-300">
            Predict Checkpoint
          </p>
          <h4 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
            {program.checkpointPrompt}
          </h4>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {program.checkpointOptions.map((opt, idx) => {
              let style =
                'border-slate-200 bg-white text-slate-800 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
              if (checkpointPick !== null) {
                if (idx === program.checkpointAnswer) {
                  style =
                    'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                } else if (idx === checkpointPick) {
                  style = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                } else {
                  style = 'border-slate-200 bg-slate-100/50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40';
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={checkpointPick !== null}
                  onClick={() => handleCheckpointPick(idx)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 font-mono text-xs font-bold transition-all ${style}`}
                >
                  <span>{opt}</span>
                  {checkpointPick !== null && idx === program.checkpointAnswer && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  )}
                  {checkpointPick === idx && idx !== program.checkpointAnswer && (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                  )}
                </button>
              );
            })}
          </div>
          {checkpointPick !== null && (
            <p className="mt-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              {checkpointCorrect
                ? 'Awesome trace! Click Step Forward to watch the output print.'
                : `Expected "${program.checkpointOptions[program.checkpointAnswer]}". Step forward to see it happen live!`}
            </p>
          )}
        </div>
      )}

      {/* Playback Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={handleStepBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Step Back
          </button>

          <button
            type="button"
            disabled={needsCheckpoint || isLastStep}
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-purple-500 disabled:opacity-40"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
            {isPlaying ? 'Pause' : 'Auto-Play'}
          </button>

          <button
            id="vis-step-next-btn"
            type="button"
            disabled={needsCheckpoint || isLastStep}
            onClick={handleStepForward}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-500 disabled:opacity-40"
          >
            Step Forward
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetProgram}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          {isLastStep && programIdx + 1 < VISUALIZER_PROGRAMS.length && (
            <button
              type="button"
              onClick={() => handleSelectProgram(programIdx + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-500"
            >
              Next Trace
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {allProgramsDone && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <Trophy className="h-4 w-4 shrink-0" />
          All 3 execution traces completed! Feel free to replay any trace to sharpen your mental debugger.
        </div>
      )}
    </div>
  );
}
