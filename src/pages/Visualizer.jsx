import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  ChevronLeft,
  ChevronRight,
  Code2,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
} from 'lucide-react';
import LiveCodeEditor from '../components/ide/LiveCodeEditor';
import CodeSpace3DCanvas from '../components/visualizer/CodeSpace3DCanvas';
import { traceCodeExecution } from '../utils/codeVisualizer';
import { parseDomTree } from '../utils/webVisualizer';
import { sanitizeCodeInput, sanitizeUrlParam } from '../utils/security';
import { useWorkspace } from '../context/WorkspaceContext';

const LANG_OPTIONS = [
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'java', label: 'Java' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
];

const LANG_IDS = LANG_OPTIONS.map((l) => l.id);

const PRESETS = [
  {
    id: 'bubble-sort',
    label: 'Bubble Sort Towers',
    lang: 'python',
    code: `nums = [29, 10, 14, 37, 13, 22]
n = len(nums)
for i in range(n - 1):
    for j in range(n - i - 1):
        if nums[j] > nums[j + 1]:
            nums[j], nums[j + 1] = nums[j + 1], nums[j]
print(nums)`,
  },
  {
    id: 'recursion',
    label: 'Call Stack Recursion',
    lang: 'javascript',
    code: `function factorial(n) {
  if (n <= 1) {
    return 1;
  }
  return n * factorial(n - 1);
}

const result = factorial(4);
console.log("Result:", result);`,
  },
  {
    id: 'variables',
    label: 'Variables & Loop',
    lang: 'c',
    code: `#include <stdio.h>

int main() {
  int total = 0;
  int bonus = 5;
  for (int i = 1; i <= 5; i++) {
    total = total + i * bonus;
  }
  printf("%d\\n", total);
  return 0;
}`,
  },
  {
    id: 'java-array',
    label: 'Java Array Scan',
    lang: 'java',
    code: `public class Main {
  public static void main(String[] args) {
    int[] scores = {12, 28, 19, 34, 24};
    int best = scores[0];
    for (int i = 1; i < scores.length; i++) {
      if (scores[i] > best) {
        best = scores[i];
      }
    }
    System.out.println(best);
  }
}`,
  },
  {
    id: 'dom-layers',
    label: '3D DOM Layers',
    lang: 'html',
    code: `<main class="archive-card">
  <header class="card-head">
    <h1>Digital Archive</h1>
    <p class="subtitle">Spatial layer view</p>
  </header>
  <section class="card-body">
    <div class="badge">Live 3D</div>
    <button class="cta">Explore</button>
  </section>
</main>`,
  },
];

const SPEEDS = [
  { label: '0.5×', ms: 1200 },
  { label: '1×', ms: 700 },
  { label: '2×', ms: 340 },
];

export default function Visualizer() {
  const { workspace, updateVisualizer } = useWorkspace();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const incomingState = location.state;

  const initialLang =
    incomingState?.lang && LANG_IDS.includes(incomingState.lang)
      ? incomingState.lang
      : searchParams.get('lang')
        ? sanitizeUrlParam(searchParams.get('lang'), LANG_IDS, 'python')
        : workspace.visualizer.activeLang || 'python';

  const initialPreset = PRESETS.find((p) => p.lang === initialLang) || PRESETS[0];
  const initialCode =
    typeof incomingState?.code === 'string' && incomingState.code.trim()
      ? sanitizeCodeInput(incomingState.code)
      : workspace.visualizer.code && workspace.visualizer.activeLang === initialLang
        ? workspace.visualizer.code
        : initialPreset.code;

  const [activeLang, setActiveLang] = useState(initialLang);
  const [code, setCode] = useState(initialCode);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speedIdx, setSpeedIdx] = useState(1);

  useEffect(() => {
    updateVisualizer({ activeLang, code });
  }, [activeLang, code, updateVisualizer]);

  const isWebMode = activeLang === 'html' || activeLang === 'css';

  const trace = useMemo(() => {
    if (isWebMode) return { steps: [], error: null };
    try {
      return traceCodeExecution(activeLang, sanitizeCodeInput(code));
    } catch {
      return { steps: [], error: null };
    }
  }, [activeLang, code, isWebMode]);

  const domTree = useMemo(() => {
    if (!isWebMode) return null;
    if (activeLang === 'css') {
      return parseDomTree(
        `<main class="preview"><header class="hero"><h1>CSS Layers</h1></header><section class="grid"><div class="card">Box A</div><div class="card">Box B</div></section></main>`
      );
    }
    return parseDomTree(sanitizeCodeInput(code));
  }, [activeLang, code, isWebMode]);

  const steps = trace?.steps || [];
  const safeStepIdx = steps.length > 0 ? Math.min(stepIdx, steps.length - 1) : 0;
  const activeStep = steps[safeStepIdx] || null;

  useEffect(() => {
    if (!playing || isWebMode || steps.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % steps.length);
    }, SPEEDS[speedIdx].ms);
    return () => window.clearInterval(timer);
  }, [playing, isWebMode, steps.length, speedIdx]);

  const handleSelectLang = (id) => {
    setActiveLang(id);
    setSearchParams({ lang: id });
    const match = PRESETS.find((p) => p.lang === id);
    if (match) setCode(match.code);
    setStepIdx(0);
  };

  const handlePreset = (preset) => {
    setActiveLang(preset.lang);
    setSearchParams({ lang: preset.lang });
    setCode(preset.code);
    setStepIdx(0);
    setPlaying(true);
  };

  const varCount = activeStep?.vars
    ? Array.isArray(activeStep.vars)
      ? activeStep.vars.length
      : Object.keys(activeStep.vars).length
    : activeStep?.variables?.length || 0;
  const arrCount = activeStep?.arrays?.length || 0;
  const stackCount = activeStep?.stack?.length || activeStep?.callStack?.length || 0;

  return (
    <div className="animate-fade-up mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/10 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-300">
            <Box className="h-3.5 w-3.5" />
            Spatial Zone 02 • Live 3D Engine
          </span>
          <h1 className="font-editorial mt-3 text-3xl font-semibold text-slate-900 sm:text-5xl dark:text-white">
            Interactive 3D{' '}
            <span className="italic font-medium text-sky-600 dark:text-sky-400">
              Logic Visualizer
            </span>
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Edit real code and watch variables, array towers, swap arcs, call stacks, and HTML DOM
            planes animate in true 3D perspective—powered by the shared real-time AI typo &amp;
            syntax analyzer.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to={`/playground?lang=${activeLang}`}
            state={{ lang: activeLang, code }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300/80 bg-white/80 px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-100"
          >
            <Code2 className="h-3.5 w-3.5" />
            Open in Playground
          </Link>
          <Link
            to="/terminal"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300/80 bg-white/80 px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-100"
          >
            <Terminal className="h-3.5 w-3.5" />
            Terminal Studio
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Presets Row */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          Presets:
        </span>
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            id={`viz-preset-${preset.id}`}
            type="button"
            onClick={() => handlePreset(preset)}
            className="rounded-full border border-slate-200/80 bg-white/75 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-sky-400/60 hover:text-sky-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:text-sky-200"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Main Split: 3D Stage + Live Editor */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: 3D Canvas & Playback */}
        <section className="xl:col-span-7">
          <CodeSpace3DCanvas
            mode={isWebMode ? 'web' : 'code'}
            snapshot={activeStep}
            domTree={domTree}
            eventLabel={isWebMode ? 'DOM STACK' : activeStep?.event || 'READY'}
          />

          {/* Step Controls */}
          <div className="glass-panel mt-4 rounded-2xl p-4">
            {isWebMode ? (
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <Layers className="h-4 w-4 text-sky-500" />
                  Live 3D HTML/DOM layer extrusion updates as you type.
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  Edit tags in the editor to inspect nested planes
                </span>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx(0);
                      }}
                      aria-label="Reset trace"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={steps.length === 0}
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx((prev) => Math.max(0, prev - 1));
                      }}
                      aria-label="Previous step"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      id="viz-play-toggle"
                      type="button"
                      disabled={steps.length <= 1}
                      onClick={() => setPlaying((v) => !v)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sky-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-40 dark:bg-sky-500 dark:text-slate-950"
                    >
                      {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      <span>{playing ? 'Pause' : 'Play'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={steps.length === 0}
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
                      }}
                      aria-label="Next step"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                      Step {steps.length ? safeStepIdx + 1 : 0}/{steps.length}
                    </span>
                    <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                      {SPEEDS.map((s, idx) => (
                        <button
                          key={s.label}
                          type="button"
                          onClick={() => setSpeedIdx(idx)}
                          className={`rounded-lg px-2 py-1 font-mono text-[10.5px] font-bold transition ${
                            idx === speedIdx
                              ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-sky-300'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {steps.length > 1 && (
                  <input
                    type="range"
                    min={0}
                    max={steps.length - 1}
                    value={safeStepIdx}
                    aria-label="Execution timeline scrubber"
                    onChange={(e) => {
                      setPlaying(false);
                      setStepIdx(Number(e.target.value));
                    }}
                    className="mt-3 w-full accent-sky-500"
                  />
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="truncate font-mono">
                    {activeStep?.action || activeStep?.message || 'Ready to trace execution.'}
                  </span>
                  <span className="flex shrink-0 items-center gap-3 font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                    <span>Vars: {varCount}</span>
                    <span>Arrays: {arrCount}</span>
                    <span>Frames: {stackCount}</span>
                  </span>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Right: Language Switcher & LiveCodeEditor */}
        <section className="xl:col-span-5">
          <div className="glass-panel rounded-3xl p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Visualizer language">
              {LANG_OPTIONS.map((opt) => {
                const active = activeLang === opt.id;
                return (
                  <button
                    key={opt.id}
                    id={`viz-lang-${opt.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectLang(opt.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <LiveCodeEditor
              id="visualizer-live-editor"
              language={activeLang}
              value={code}
              onChange={(next) => {
                setCode(sanitizeCodeInput(next));
                setStepIdx(0);
              }}
              highlightLine={!isWebMode ? activeStep?.line || null : null}
              heightClass="h-[270px]"
              ariaLabel="3D Visualizer code editor"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
