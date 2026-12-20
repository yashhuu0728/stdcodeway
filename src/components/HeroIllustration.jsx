import { CheckCircle2, Code2, Gamepad2, Sparkles, Terminal } from 'lucide-react';

export default function HeroIllustration() {
  return (
    <div
      className="relative mx-auto w-full max-w-lg select-none pb-8 pt-4 sm:pb-10 sm:pt-5"
      aria-label="Illustration of a playful code editor, game controller, and coding achievements"
    >
      {/* Ambient soft backdrop glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-4 right-2 h-44 w-44 rounded-full bg-purple-500/20 blur-3xl dark:bg-purple-500/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-2 h-44 w-44 rounded-full bg-emerald-500/20 blur-3xl dark:bg-emerald-500/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 top-1/3 h-40 w-40 rounded-full bg-blue-500/15 blur-3xl dark:bg-blue-500/25"
      />

      {/* Main Frosted Outer Frame */}
      <div className="relative rounded-[2rem] border border-slate-200/80 bg-white/85 p-4 pb-8 shadow-2xl shadow-blue-900/10 backdrop-blur-xl sm:p-5 sm:pb-9 dark:border-slate-800/90 dark:bg-slate-900/80 dark:shadow-black/50">
        {/* Code Editor Window */}
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] shadow-xl">
          {/* Window Bar */}
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-slate-400">
              <Terminal className="h-3.5 w-3.5 text-emerald-400" />
              <span>quest.py</span>
            </div>
            <span className="rounded-md bg-blue-500/20 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
              LIVE
            </span>
          </div>

          {/* Code Lines */}
          <div className="space-y-1.5 px-4 py-4 font-mono text-xs leading-relaxed sm:px-5 sm:py-5 sm:text-[13px]">
            <div className="flex items-center gap-3">
              <span className="w-4 text-right text-slate-600">1</span>
              <p>
                <span className="text-purple-400">def</span>{' '}
                <span className="text-blue-300">level_up</span>
                <span className="text-slate-300">(xp):</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-4 text-right text-slate-600">2</span>
              <p className="pl-4">
                <span className="text-slate-300">streak</span>{' '}
                <span className="text-purple-400">=</span>{' '}
                <span className="text-emerald-300">xp + 50</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-4 text-right text-slate-600">3</span>
              <p className="pl-4">
                <span className="text-purple-400">return</span>{' '}
                <span className="text-amber-300">f&quot;Next Rank: &#123;streak&#125; XP&quot;</span>
              </p>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <span className="w-4 text-right text-slate-600">4</span>
              <p>
                <span className="text-blue-400">print</span>
                <span className="text-slate-300">(</span>
                <span className="text-blue-300">level_up</span>
                <span className="text-slate-300">(</span>
                <span className="text-emerald-300">150</span>
                <span className="text-slate-300">))</span>
              </p>
            </div>
          </div>

          {/* Simulated Output Strip */}
          <div className="flex items-center justify-between border-t border-slate-800/90 bg-slate-950/70 px-4 py-2.5 text-xs sm:px-5">
            <span className="inline-flex items-center gap-1.5 font-mono text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Next Rank: 200 XP</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              <Sparkles className="h-2.5 w-2.5" />
              +50 XP
            </span>
          </div>
        </div>

        {/* Language Pills Row */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 pr-4">
          {[
            { label: 'Java', cls: 'bg-blue-500/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300' },
            { label: 'Python', cls: 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' },
            { label: 'C', cls: 'bg-purple-500/12 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300' },
            { label: 'C++', cls: 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300' },
            { label: 'JS', cls: 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' },
            { label: 'HTML', cls: 'bg-sky-500/12 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300' },
            { label: 'CSS', cls: 'bg-violet-500/12 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300' },
          ].map((pill) => (
            <span
              key={pill.label}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${pill.cls}`}
            >
              {pill.label}
            </span>
          ))}
        </div>
      </div>

      {/* Floating Game Controller Badge (bottom-right, cleanly clear of pills) */}
      <div
        aria-hidden="true"
        className="animate-float-slow absolute bottom-0 right-1 flex items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white px-3.5 py-2.5 shadow-xl shadow-purple-900/15 sm:-right-3 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/40"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-purple-600 to-emerald-500 text-white shadow-md">
          <Gamepad2 className="h-5 w-5" />
        </span>
        <div className="pr-1">
          <p className="font-display text-xs font-extrabold text-slate-900 dark:text-white">
            5 Mini-Games
          </p>
          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            Predict • Flex • Quiz
          </p>
        </div>
      </div>

      {/* Floating Code Brackets Chip (top-left) */}
      <div
        aria-hidden="true"
        className="absolute -left-1 -top-1 hidden items-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-3 py-2 shadow-lg shadow-blue-900/10 sm:-left-3 sm:flex dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/40"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
          <Code2 className="h-4 w-4" />
        </span>
        <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">
          &lt;/&gt; Play Mode
        </span>
      </div>
    </div>
  );
}
