import {
  Activity,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GitBranch,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Terminal as TerminalIcon,
  X,
} from 'lucide-react';

const SPEEDS = [
  { label: '0.5×', ms: 1400 },
  { label: '1×', ms: 850 },
  { label: '2×', ms: 420 },
  { label: '4×', ms: 200 },
];

const EVENT_BADGE = {
  START: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
  DONE: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  LIMIT: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  DECLARE: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
  UPDATE: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  LOOP: 'bg-violet-500/20 text-violet-300 border-violet-400/30',
  TRUE: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  FALSE: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
  'PUSH FRAME': 'bg-pink-500/20 text-pink-300 border-pink-400/30',
  'POP FRAME': 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  SWAP: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
  WRITE: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  STDOUT: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
  RETURN: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
  'EXIT LOOP': 'bg-slate-600/35 text-slate-200 border-slate-500/40',
  'NEW OBJECT': 'bg-violet-500/20 text-violet-200 border-violet-400/35',
  'NEW STACK': 'bg-pink-500/20 text-pink-200 border-pink-400/35',
  'NEW QUEUE': 'bg-cyan-500/20 text-cyan-200 border-cyan-400/35',
  'NEW NODE': 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
  CALL: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/35',
  METHOD: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/35',
  STEP: 'bg-slate-600/30 text-slate-200 border-slate-500/30',
};

function BinaryTreeSvg({ root }) {
  if (!root) return null;
  const nodes = [];
  const edges = [];

  const layout = (node, x, y, spread, depth = 0) => {
    if (!node || depth > 4) return;
    nodes.push({ id: node.id, val: node.val, x, y });
    if (node.left) {
      const lx = x - spread;
      const ly = y + 54;
      edges.push({ x1: x, y1: y, x2: lx, y2: ly });
      layout(node.left, lx, ly, Math.max(24, spread * 0.55), depth + 1);
    }
    if (node.right) {
      const rx = x + spread;
      const ry = y + 54;
      edges.push({ x1: x, y1: y, x2: rx, y2: ry });
      layout(node.right, rx, ry, Math.max(24, spread * 0.55), depth + 1);
    }
  };

  layout(root, 150, 26, 70, 0);
  const maxY = Math.max(...nodes.map((n) => n.y)) + 28;

  return (
    <svg
      viewBox={`0 0 300 ${Math.max(88, maxY)}`}
      className="h-auto w-full max-w-[340px]"
      role="img"
      aria-label="Binary tree diagram"
    >
      {edges.map((e, i) => (
        <line
          key={i}
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          stroke="rgba(56,189,248,0.55)"
          strokeWidth="2"
        />
      ))}
      {nodes.map((n) => (
        <g key={n.id} transform={`translate(${n.x},${n.y})`}>
          <circle
            r="16"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fill="#f8fafc"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
          >
            {String(n.val)}
          </text>
        </g>
      ))}
    </svg>
  );
}

function DataStructureCard({ ds }) {
  if (ds.kind === 'stack') {
    const items = [...ds.items].reverse();
    return (
      <div className="rounded-xl border border-pink-400/25 bg-slate-950/70 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-pink-300">
            Stack: <span className="text-white">{ds.name}</span>
          </span>
          <span className="rounded-full bg-pink-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-pink-200">
            {ds.op || 'LIFO'}
          </span>
        </div>
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-700 py-3 text-center font-mono text-[11px] text-slate-500">
            empty stack
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {items.map((item, idx) => (
              <div
                key={`${ds.name}-${items.length - idx}-${String(item)}`}
                className={`animate-node-pop flex items-center justify-between rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                  idx === 0
                    ? 'border-pink-400/60 bg-pink-500/20 text-pink-100'
                    : 'border-slate-700/80 bg-slate-900/90 text-slate-200'
                }`}
              >
                <span>{String(item)}</span>
                {idx === 0 && (
                  <span className="rounded bg-pink-500/40 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-white">
                    TOP
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (ds.kind === 'queue') {
    return (
      <div className="rounded-xl border border-cyan-400/25 bg-slate-950/70 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-cyan-300">
            Queue: <span className="text-white">{ds.name}</span>
          </span>
          <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-200">
            {ds.op || 'FIFO'}
          </span>
        </div>
        {ds.items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-700 py-3 text-center font-mono text-[11px] text-slate-500">
            empty queue
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {ds.items.map((item, idx) => (
              <div key={`${ds.name}-${idx}-${String(item)}`} className="flex flex-col items-center">
                <span className="mb-0.5 font-mono text-[9px] font-bold uppercase text-cyan-300">
                  {idx === 0 ? 'FRONT' : idx === ds.items.length - 1 ? 'REAR' : '\u00A0'}
                </span>
                <div
                  className={`animate-node-pop rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                    idx === 0
                      ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                      : 'border-slate-700/80 bg-slate-900/90 text-slate-200'
                  }`}
                >
                  {String(item)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (ds.kind === 'linkedlist') {
    return (
      <div className="rounded-xl border border-emerald-400/25 bg-slate-950/70 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-emerald-300">
            Linked List: <span className="text-white">{ds.name}</span>
          </span>
          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-200">
            {ds.op || `${ds.nodes.length} nodes`}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1">
          {ds.nodes.map((node, idx) => (
            <div key={node.id} className="flex items-center gap-1.5">
              <div className="animate-node-pop flex flex-col items-center">
                {idx === 0 && (
                  <span className="mb-0.5 rounded bg-emerald-500/30 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-200">
                    HEAD
                  </span>
                )}
                <div className="flex overflow-hidden rounded-lg border border-emerald-400/50 bg-slate-900 font-mono text-xs">
                  <span className="px-2.5 py-1.5 font-bold text-white">{String(node.val)}</span>
                  <span className="border-l border-emerald-400/30 bg-emerald-500/15 px-1.5 py-1.5 text-[10px] text-emerald-300">
                    •
                  </span>
                </div>
              </div>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            </div>
          ))}
          <span className="rounded-lg border border-dashed border-slate-700 px-2 py-1 font-mono text-[11px] text-slate-500">
            null
          </span>
        </div>
      </div>
    );
  }

  if (ds.kind === 'tree') {
    return (
      <div className="rounded-xl border border-sky-400/25 bg-slate-950/70 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-sky-300">
            Binary Tree: <span className="text-white">{ds.name}</span>
          </span>
          <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-200">
            {ds.op || 'TREE'}
          </span>
        </div>
        <div className="flex justify-center overflow-x-auto">
          <BinaryTreeSvg root={ds.root} />
        </div>
      </div>
    );
  }

  return null;
}

export default function CodeMemoryVisualizer({
  trace,
  stepIndex,
  isPlaying,
  speedMs,
  runSeq = 0,
  onStepChange,
  onStepBack,
  onStepForward,
  onTogglePlay,
  onSpeedChange,
  onReset,
  onClose,
  languageLabel,
}) {
  if (!trace || !trace.steps?.length) return null;

  const total = trace.steps.length;
  const safeIdx = Math.max(0, Math.min(stepIndex, total - 1));
  const current = trace.steps[safeIdx];
  const varEntries = Object.values(current.vars || {});
  const badgeClass =
    EVENT_BADGE[current.event] || 'bg-slate-700/60 text-slate-200 border-slate-600/50';
  const playbackState = isPlaying
    ? 'playing'
    : safeIdx >= total - 1
      ? 'finished'
      : 'paused';

  return (
    <div
      id="code-memory-visualizer"
      data-viz-state={playbackState}
      data-viz-step={safeIdx + 1}
      data-viz-total={total}
      className="animate-fade-up border-t border-sky-400/25 bg-[#070d1f] p-3.5 sm:p-4"
    >
      {/* Header + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800/80 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-white sm:text-sm">
            <Cpu className="h-4 w-4 text-sky-400" />
            Visualize &amp; Memory Stepper
          </span>
          <span className="rounded-full bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-sky-300">
            {languageLabel}
          </span>
          {trace.summary?.hasRecursion && (
            <span className="rounded-full bg-pink-500/15 px-2 py-0.5 text-[10px] font-bold text-pink-300">
              Recursion
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            id="viz-step-back-btn"
            type="button"
            disabled={safeIdx === 0}
            onClick={() => (onStepBack ? onStepBack() : onStepChange(Math.max(0, safeIdx - 1)))}
            aria-label="Step Back"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 transition-colors hover:border-sky-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <button
            id="viz-play-pause-btn"
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm shadow-sky-500/25 transition-transform hover:-translate-y-0.5"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            <span>{isPlaying ? 'Pause' : safeIdx >= total - 1 ? 'Replay' : 'Play'}</span>
          </button>

          <button
            id="viz-step-forward-btn"
            type="button"
            disabled={safeIdx >= total - 1}
            onClick={() => (onStepForward ? onStepForward() : onStepChange(Math.min(total - 1, safeIdx + 1)))}
            aria-label="Step Forward"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 transition-colors hover:border-sky-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            id="viz-reset-btn"
            type="button"
            onClick={onReset}
            aria-label="Reset visualization"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] font-semibold text-slate-300 transition-colors hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <div className="ml-0.5 inline-flex items-center rounded-lg border border-slate-800 bg-slate-950 p-0.5">
            {SPEEDS.map((sp) => (
              <button
                key={sp.label}
                type="button"
                onClick={() => onSpeedChange(sp.ms)}
                className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                  speedMs === sp.ms
                    ? 'bg-sky-500/30 text-sky-200'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close visualizer"
            className="ml-0.5 rounded-lg border border-slate-800 p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Step scrubber & live action banner */}
      <div className="mt-3 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
              Line {current.line}
            </span>
            {current.event && (
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeClass}`}>
                {current.event}
              </span>
            )}
            <span className="font-mono text-xs text-slate-100">{current.action}</span>
          </div>
          <span
            id="viz-step-counter"
            className="shrink-0 font-mono text-[11px] font-bold text-sky-300"
          >
            Step {safeIdx + 1} / {total}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(0, total - 1)}
          value={safeIdx}
          aria-label="Execution step timeline"
          onChange={(e) => onStepChange(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-sky-400"
        />
      </div>

      {/* Inspector Grid */}
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        {/* Variables & Memory Boxes */}
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/55 p-3 lg:col-span-2">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
              Variables &amp; Memory Boxes
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              {varEntries.length} active
            </span>
          </div>

          {varEntries.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-800 py-4 text-center font-mono text-[11px] text-slate-500">
              No scalar variables declared yet — step forward to watch boxes appear.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {varEntries.map((v) => {
                const isMutated = v.changed || v.isNew;
                return (
                  <div
                    key={
                      isMutated
                        ? `${v.name}-${v.scope}-s${safeIdx}-r${runSeq}`
                        : `${v.name}-${v.scope}`
                    }
                    data-var-name={v.name}
                    data-var-mutated={isMutated ? 'true' : 'false'}
                    className={`rounded-xl border p-2.5 transition-colors ${
                      v.isNew
                        ? 'animate-node-pop animate-var-pulse border-sky-400/70 bg-sky-500/14'
                        : v.changed
                          ? 'animate-var-pulse border-emerald-400/70 bg-emerald-500/14'
                          : 'border-slate-800 bg-slate-950/75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-mono text-[11px] font-bold text-sky-300">
                        {v.name}
                      </span>
                      {v.isNew ? (
                        <span className="rounded bg-sky-500/35 px-1.5 py-0.5 font-mono text-[8px] font-extrabold uppercase text-sky-100">
                          NEW
                        </span>
                      ) : v.changed ? (
                        <span className="rounded bg-emerald-500/35 px-1.5 py-0.5 font-mono text-[8px] font-extrabold uppercase text-emerald-100">
                          UPD
                        </span>
                      ) : (
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-slate-400">
                          {v.type}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 truncate font-mono text-sm font-extrabold text-white">
                      {v.value}
                    </div>
                    {v.changed && v.prevValue !== null ? (
                      <div className="mt-0.5 truncate font-mono text-[10px] text-emerald-300">
                        {v.prevValue} → {v.value}
                      </div>
                    ) : v.isNew ? (
                      <div className="mt-0.5 truncate font-mono text-[9px] text-sky-300/85">
                        {v.type}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}

          {/* Arrays & 2D Matrices */}
          {current.arrays.length > 0 && (
            <div className="mt-3 space-y-2.5 border-t border-slate-800/80 pt-3">
              {current.arrays.map((arr) => (
                <div
                  key={arr.isNew ? `${arr.name}-s${safeIdx}-r${runSeq}` : arr.name}
                  className={`rounded-xl border p-2.5 ${
                    arr.isNew
                      ? 'animate-node-pop border-violet-400/55 bg-violet-500/10'
                      : 'border-violet-400/25 bg-slate-950/70'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-violet-300">
                      {arr.isMatrix ? 'Matrix' : 'Array'}: <span className="text-white">{arr.name}</span>
                    </span>
                    {arr.op && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                          arr.op === 'swap'
                            ? 'bg-amber-500/25 text-amber-200'
                            : arr.op === 'write'
                              ? 'bg-emerald-500/25 text-emerald-200'
                              : arr.op === 'init'
                                ? 'bg-violet-500/25 text-violet-200'
                                : 'bg-sky-500/25 text-sky-200'
                        }`}
                      >
                        {arr.op}
                      </span>
                    )}
                  </div>

                  {arr.isMatrix ? (
                    <div className="overflow-x-auto">
                      <table className="border-separate border-spacing-1 font-mono text-xs">
                        <tbody>
                          {arr.values.map((row, rIdx) => (
                            <tr key={rIdx}>
                              <td className="pr-1.5 text-[10px] text-slate-500">[{rIdx}]</td>
                              {row.map((cell, cIdx) => {
                                const coord = `${rIdx},${cIdx}`;
                                const isActive = arr.activeIndices?.includes(coord);
                                const prevCell = arr.changedCells?.[coord];
                                const isPtr = arr.pointers?.i === rIdx && arr.pointers?.j === cIdx;
                                const cellMut = isActive || prevCell !== undefined;
                                return (
                                  <td
                                    key={cellMut ? `${cIdx}-s${safeIdx}-r${runSeq}` : cIdx}
                                    className={`min-w-[42px] rounded-lg border px-2.5 py-1.5 text-center font-bold ${
                                      isActive || prevCell !== undefined
                                        ? 'animate-var-pulse border-emerald-400 bg-emerald-500/25 text-white'
                                        : isPtr
                                          ? 'border-sky-400/70 bg-sky-500/20 text-sky-100'
                                          : 'border-slate-700 bg-slate-900 text-slate-200'
                                    }`}
                                  >
                                    <div>{String(cell)}</div>
                                    {prevCell !== undefined && (
                                      <div className="text-[9px] font-normal text-emerald-200">
                                        {prevCell}→
                                      </div>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {arr.values.map((cell, idx) => {
                        const isActive = arr.activeIndices?.includes(idx);
                        const prevCell = arr.changedCells?.[idx];
                        const cellMut = isActive || prevCell !== undefined;
                        const ptrLabels = Object.entries(arr.pointers || {})
                          .filter(([, pv]) => pv === idx)
                          .map(([pk]) => pk);
                        return (
                          <div key={cellMut ? `${idx}-s${safeIdx}-r${runSeq}` : idx} className="flex flex-col items-center">
                            <div className="mb-0.5 flex min-h-[14px] flex-wrap justify-center gap-0.5">
                              {ptrLabels.map((pl) => (
                                <span
                                  key={pl}
                                  className="rounded bg-pink-500/35 px-1 py-0 font-mono text-[9px] font-bold text-pink-200"
                                >
                                  {pl}
                                </span>
                              ))}
                            </div>
                            <div
                              className={`min-w-[42px] rounded-lg border px-2.5 py-1.5 text-center font-mono text-xs font-bold ${
                                isActive && arr.op === 'swap'
                                  ? 'animate-var-pulse border-amber-400 bg-amber-500/25 text-amber-100'
                                  : (isActive && arr.op === 'write') || prevCell !== undefined
                                    ? 'animate-var-pulse border-emerald-400 bg-emerald-500/25 text-white'
                                    : isActive
                                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                                      : 'border-slate-700 bg-slate-900 text-slate-100'
                              }`}
                            >
                              {String(cell)}
                            </div>
                            <span className="mt-0.5 font-mono text-[9px] text-slate-500">
                              {prevCell !== undefined ? `${prevCell}→[${idx}]` : `[${idx}]`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Call Stack & Recursion */}
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/55 p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Layers className="h-3.5 w-3.5 text-pink-400" />
                Call Stack
              </h3>
              {current.stackAction && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                    current.stackAction === 'push'
                      ? 'bg-pink-500/25 text-pink-200'
                      : 'bg-amber-500/25 text-amber-200'
                  }`}
                >
                  {current.stackAction}
                </span>
              )}
            </div>
            <div className="flex flex-col-reverse gap-1.5">
              {current.stack.map((frame, idx) => (
                <div
                  key={
                    frame.active && current.stackAction
                      ? `${frame.fn}-${idx}-s${safeIdx}-r${runSeq}`
                      : `${frame.fn}-${idx}`
                  }
                  className={`rounded-xl border px-3 py-2 font-mono text-[11px] ${
                    frame.active
                      ? `${current.stackAction ? 'animate-node-pop ' : ''}border-pink-400/55 bg-pink-500/12 text-white`
                      : 'border-slate-800 bg-slate-950/70 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold">{frame.fn}</span>
                    {frame.returnValue !== null && (
                      <span className="shrink-0 rounded bg-emerald-500/25 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
                        ↩ {frame.returnValue}
                      </span>
                    )}
                  </div>
                  {Object.keys(frame.args || {}).length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1 text-[10px] text-slate-300">
                      {Object.entries(frame.args).map(([ak, av]) => (
                        <span key={ak} className="rounded bg-slate-900/90 px-1.5 py-0.5">
                          {ak}={av}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Live Console Output */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-950/80 p-3">
            <h3 className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <TerminalIcon className="h-3.5 w-3.5 text-cyan-400" />
              Output So Far
            </h3>
            {current.output.length === 0 ? (
              <p className="font-mono text-[11px] text-slate-600">(no output yet)</p>
            ) : (
              <pre className="custom-scroll max-h-24 overflow-y-auto whitespace-pre-wrap font-mono text-xs text-emerald-300">
                {current.output.join('\n')}
              </pre>
            )}
          </div>
        </div>
      </div>

      {/* Auto-detected Data Structures */}
      {current.dataStructures.length > 0 && (
        <div className="mt-3 rounded-2xl border border-slate-800/90 bg-slate-900/55 p-3">
          <h3 className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <GitBranch className="h-3.5 w-3.5 text-sky-400" />
            Detected Data Structures
          </h3>
          <div className="grid gap-2.5 md:grid-cols-2">
            {current.dataStructures.map((ds) => (
              <DataStructureCard key={`${ds.kind}-${ds.name}`} ds={ds} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
