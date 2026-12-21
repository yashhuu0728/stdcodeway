import { Bot, ShieldAlert, Sparkles } from 'lucide-react';

// Deterministic radial burst particle trajectories (angle + distance + soft anime neon colors)
const BLAST_PARTICLES = [
  { tx: '-58px', ty: '-34px', size: 7, color: 'bg-rose-400', delay: '0ms' },
  { tx: '62px', ty: '-28px', size: 6, color: 'bg-pink-400', delay: '15ms' },
  { tx: '-42px', ty: '40px', size: 6, color: 'bg-amber-300', delay: '20ms' },
  { tx: '48px', ty: '36px', size: 7, color: 'bg-sky-300', delay: '10ms' },
  { tx: '0px', ty: '-54px', size: 8, color: 'bg-rose-300', delay: '0ms' },
  { tx: '-68px', ty: '4px', size: 5, color: 'bg-pink-300', delay: '30ms' },
  { tx: '70px', ty: '8px', size: 5, color: 'bg-amber-200', delay: '25ms' },
  { tx: '-24px', ty: '-48px', size: 5, color: 'bg-sky-400', delay: '15ms' },
  { tx: '28px', ty: '-46px', size: 5, color: 'bg-rose-500', delay: '35ms' },
  { tx: '-18px', ty: '46px', size: 5, color: 'bg-pink-400', delay: '20ms' },
  { tx: '22px', ty: '48px', size: 6, color: 'bg-rose-300', delay: '10ms' },
  { tx: '-48px', ty: '-12px', size: 4, color: 'bg-amber-300', delay: '40ms' },
  { tx: '50px', ty: '-12px', size: 4, color: 'bg-cyan-300', delay: '45ms' },
  { tx: '0px', ty: '52px', size: 5, color: 'bg-pink-300', delay: '20ms' },
];

export default function ErrorBlastDiagnostic({
  error,
  languageLabel,
  panelId = 'playground-error-panel',
  blastKey = '',
}) {
  if (!error) return null;

  const codeLine = error.codeLine ?? '';
  const colIdx = Math.max(0, (error.column || 1) - 1);
  const tokLen = Math.max(1, error.token ? error.token.length : 1);

  const beforeTok = codeLine.slice(0, colIdx);
  const tokSlice = codeLine.slice(colIdx, colIdx + tokLen) || error.token || ' ';
  const afterTok = codeLine.slice(colIdx + tokSlice.length);
  const caretPad = ' '.repeat(colIdx);
  const caretMarks = '^'.repeat(Math.max(1, tokSlice.length));

  const renderKey =
    blastKey || `${error.line}-${error.column}-${error.kind}-${error.token}`;

  return (
    <div
      key={renderKey}
      id={panelId}
      role="alert"
      data-blast-active="true"
      className="animate-shake-soft animate-error-flash relative overflow-hidden rounded-2xl border border-rose-500/45 bg-gradient-to-br from-rose-950/60 via-slate-950/80 to-pink-950/45 p-4 text-left font-sans text-rose-100 backdrop-blur-md sm:p-5"
    >
      {/* Header with radial shockwave blast & particle burst anchored to the alert badge */}
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex items-center gap-2.5">
          <span className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-500/25 text-rose-300 ring-1 ring-rose-400/50">
            <ShieldAlert className="relative z-10 h-4 w-4" />
            {/* Dual shockwave rings */}
            <span
              aria-hidden="true"
              className="animate-blast-ring pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 rounded-full border-2 border-rose-400/80"
            />
            <span
              aria-hidden="true"
              style={{ animationDelay: '70ms' }}
              className="animate-blast-ring pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 rounded-full border border-pink-300/70"
            />
            {/* Glowing burst particles */}
            {BLAST_PARTICLES.map((p, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className={`animate-blast-particle pointer-events-none absolute left-1/2 top-1/2 rounded-full shadow-[0_0_8px_rgba(251,113,133,0.9)] ${p.color}`}
                style={{
                  '--tx': p.tx,
                  '--ty': p.ty,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  animationDelay: p.delay,
                }}
              />
            ))}
          </span>
          <div>
            <span className="font-display text-sm font-extrabold text-rose-200">
              Execution Halted — {error.kind || 'SyntaxError'}
            </span>
            <span className="ml-2 hidden items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-pink-200 sm:inline-flex">
              <Sparkles className="h-2.5 w-2.5" />
              Strict Mode
            </span>
          </div>
        </div>
        <span className="rounded-full border border-rose-400/35 bg-rose-500/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-200">
          Line {error.line}, Col {error.column} • {languageLabel}
        </span>
      </div>

      <p className="mt-3 text-sm font-medium text-white">{error.message}</p>

      {/* Highlighted source line + caret pointer */}
      <div className="mt-3 overflow-x-auto rounded-xl border border-rose-500/35 bg-[#080d1b] p-3 font-mono text-xs leading-relaxed sm:text-sm">
        <div className="flex">
          <span className="mr-3 select-none border-r border-slate-700/80 pr-3 text-rose-400/90">
            {String(error.line).padStart(2, ' ')}
          </span>
          <div className="whitespace-pre text-slate-200">
            <span>{beforeTok}</span>
            <mark className="rounded bg-rose-500/45 px-0.5 font-bold text-rose-50 ring-1 ring-pink-300/80">
              {tokSlice}
            </mark>
            <span>{afterTok}</span>
          </div>
        </div>
        <div className="flex">
          <span className="mr-3 select-none border-r border-transparent pr-3 text-transparent">
            {String(error.line).padStart(2, ' ')}
          </span>
          <span className="whitespace-pre font-bold text-rose-400">
            {caretPad}
            {caretMarks}
          </span>
        </div>
      </div>

      {/* Delayed AI Assistant Hint reveal after the blast pop */}
      {error.hint && (
        <div className="animate-ai-reveal mt-3 flex items-start gap-2.5 rounded-xl border border-sky-400/35 bg-gradient-to-r from-sky-500/12 via-indigo-500/12 to-pink-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-sky-100">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-sky-500/20 text-sky-300">
            <Bot className="h-3.5 w-3.5" />
          </span>
          <p>
            <strong className="font-bold text-sky-200">AI Assistant Hint: </strong>
            {error.hint}
          </p>
        </div>
      )}
    </div>
  );
}
