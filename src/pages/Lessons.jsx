import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Eye,
  Lightbulb,
  ListChecks,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import CodeBlock from '../components/CodeBlock';
import LiveCodeEditor from '../components/ide/LiveCodeEditor';
import {
  LESSON_TRACK_LIST,
  TOTAL_LESSONS,
  getLessonTrack,
} from '../data/lessons';
import { simulateCode } from '../utils/codeRunner';
import { validateCodeStrict } from '../utils/strictValidator';
import { buildWebPreviewDoc } from '../utils/webPreview';
import { useWorkspace } from '../context/WorkspaceContext';

const LESSONS_STORAGE_KEY = 'stdcodeway-lessons-progress-v1';

const LEVEL_BADGE = {
  Beginner:
    'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  Intermediate:
    'bg-purple-500/12 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
};

function renderInlineCode(text) {
  if (!text) return null;
  const parts = String(text).split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code
        key={idx}
        className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-sky-700 dark:bg-slate-800 dark:text-sky-300"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

function readCompletedIds() {
  try {
    const raw = localStorage.getItem(LESSONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function Lessons() {
  const { workspace, updateLessons } = useWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramLang = searchParams.get('lang');
  const activeTrack = getLessonTrack(paramLang || workspace.lessons.activeLang || 'java');

  const [completedIds, setCompletedIds] = useState(readCompletedIds);
  const activeIndexByLang = workspace.lessons.activeIndexByLang || {};
  const draftCodeByLesson = workspace.lessons.draftCodeByLesson || {};
  const [showHintByLesson, setShowHintByLesson] = useState({});
  const [runResultByLesson, setRunResultByLesson] = useState({});

  const setActiveIndexByLang = (updater) => {
    updateLessons((prev) => {
      const nextMap = typeof updater === 'function' ? updater(prev.activeIndexByLang || {}) : updater;
      return { ...prev, activeIndexByLang: nextMap };
    });
  };

  const setDraftCodeByLesson = (updater) => {
    updateLessons((prev) => {
      const nextDrafts = typeof updater === 'function' ? updater(prev.draftCodeByLesson || {}) : updater;
      return { ...prev, draftCodeByLesson: nextDrafts };
    });
  };

  // Remember last selected language tab across route navigation
  useEffect(() => {
    if (workspace.lessons.activeLang !== activeTrack.id) {
      updateLessons((prev) => ({ ...prev, activeLang: activeTrack.id }));
    }
  }, [activeTrack.id, workspace.lessons.activeLang, updateLessons]);

  // Persist completed lesson IDs in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota/privacy errors
    }
  }, [completedIds]);

  const activeIndex = activeIndexByLang[activeTrack.id] ?? 0;
  const activeLesson = activeTrack.lessons[activeIndex] || activeTrack.lessons[0];
  const isCompleted = completedIds.includes(activeLesson.id);
  const code = draftCodeByLesson[activeLesson.id] ?? activeLesson.starterCode;
  const showHint = Boolean(showHintByLesson[activeLesson.id]);
  const runResult = runResultByLesson[activeLesson.id] || null;

  const trackCompletedCount = activeTrack.lessons.filter((l) =>
    completedIds.includes(l.id)
  ).length;
  const trackPct = Math.round(
    (trackCompletedCount / activeTrack.lessons.length) * 100
  );
  const overallPct = Math.round((completedIds.length / TOTAL_LESSONS) * 100);

  const webValidation = useMemo(() => {
    if (activeTrack.mode !== 'web') return { ok: true, error: null };
    return validateCodeStrict(activeTrack.id, code);
  }, [activeTrack.mode, activeTrack.id, code]);

  const previewDoc = useMemo(() => {
    if (activeTrack.mode !== 'web' || !webValidation.ok) return '';
    return buildWebPreviewDoc({
      mode: activeTrack.id === 'css' ? 'css' : 'html',
      htmlCode: code,
      cssCode: code,
      companionHtml: activeLesson.companionHtml || '',
      allowCompanionCss: false,
    });
  }, [activeTrack.mode, activeTrack.id, code, activeLesson.companionHtml, webValidation.ok]);

  const setActiveIndex = (nextIdx) => {
    const safeIdx = Math.max(0, Math.min(activeTrack.lessons.length - 1, nextIdx));
    setActiveIndexByLang((prev) => ({
      ...prev,
      [activeTrack.id]: safeIdx,
    }));
  };

  const handleSelectLanguage = (langId) => {
    setSearchParams({ lang: langId });
  };

  const handleToggleComplete = (lessonId) => {
    setCompletedIds((prev) =>
      prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId]
    );
  };

  const handleResetCode = () => {
    setDraftCodeByLesson((prev) => ({
      ...prev,
      [activeLesson.id]: activeLesson.starterCode,
    }));
    setRunResultByLesson((prev) => {
      const next = { ...prev };
      delete next[activeLesson.id];
      return next;
    });
  };

  const handleRunCode = () => {
    if (activeTrack.mode !== 'simulated') return;
    const result = simulateCode(activeTrack.id, code);
    setRunResultByLesson((prev) => ({
      ...prev,
      [activeLesson.id]: result,
    }));
  };

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Page Header + Overall Progress */}
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-700 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-300">
            <BookOpen className="h-3.5 w-3.5" />
            25 Hands-On Lessons
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Interactive Learning Module
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            Step through structured Beginner and Intermediate lessons across Java, Python, C, HTML,
            and CSS — edit code live, inspect outputs, and save your progress locally.
          </p>
        </div>

        {/* Overall Progress Indicator */}
        <div
          id="lessons-overall-progress"
          className="glass-panel w-full shrink-0 rounded-2xl p-4 md:w-72"
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-600 dark:text-slate-300">Overall Progress</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400">
              {completedIds.length} / {TOTAL_LESSONS} ({overallPct}%)
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Language Tab Switcher */}
      <div
        role="tablist"
        aria-label="Choose learning language"
        className="mt-7 flex flex-wrap gap-2.5"
      >
        {LESSON_TRACK_LIST.map((track) => {
          const active = track.id === activeTrack.id;
          const doneCount = track.lessons.filter((l) =>
            completedIds.includes(l.id)
          ).length;
          return (
            <button
              key={track.id}
              id={`lessons-tab-${track.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectLanguage(track.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                active
                  ? 'border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20 dark:border-blue-500 dark:bg-blue-500'
                  : 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-sky-400/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-400/50'
              }`}
            >
              <span>{track.name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {doneCount}/{track.lessons.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Split Workspace: Sidebar Lesson List + Interactive Lesson View */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar: Language Progress Bar & Lesson Cards */}
        <aside className="min-w-0 lg:col-span-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${activeTrack.accent} font-display text-base font-extrabold text-white shadow-sm`}
              >
                {activeTrack.shortCode}
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {activeTrack.name} Lessons
                </h2>
                <p
                  id="lessons-track-progress-label"
                  className="text-xs font-semibold text-slate-500 dark:text-slate-400"
                >
                  {trackCompletedCount} / {activeTrack.lessons.length} Lessons Completed
                </p>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${activeTrack.barColor}`}
                style={{ width: `${trackPct}%` }}
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {activeTrack.description}
            </p>

            {/* Lesson List */}
            <div className="mt-4 space-y-2">
              {activeTrack.lessons.map((lesson, idx) => {
                const selected = idx === activeIndex;
                const finished = completedIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    id={`interactive-lesson-btn-${lesson.id}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-all duration-150 ${
                      selected
                        ? 'border-blue-500/70 bg-blue-50/70 shadow-sm dark:border-blue-500/50 dark:bg-blue-500/15'
                        : 'border-slate-200/60 bg-slate-50/60 hover:border-sky-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {finished ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Circle
                          className={`h-4 w-4 ${
                            selected
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-slate-400">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${LEVEL_BADGE[lesson.level]}`}
                        >
                          {lesson.level}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                        {lesson.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Interactive Lesson View */}
        <section className="min-w-0 lg:col-span-8">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900/90">
            {/* Lesson Header + Mark as Complete */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-start dark:border-slate-800">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {activeTrack.name} • Lesson {activeIndex + 1} / {activeTrack.lessons.length}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${LEVEL_BADGE[activeLesson.level]}`}
                  >
                    {activeLesson.level}
                  </span>
                </div>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                  {activeLesson.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {activeLesson.summary}
                </p>
              </div>

              <button
                id="lesson-mark-complete-btn"
                type="button"
                onClick={() => handleToggleComplete(activeLesson.id)}
                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-all ${
                  isCompleted
                    ? 'border-emerald-500 bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isCompleted ? 'Completed' : 'Mark as Complete'}</span>
              </button>
            </div>

            {/* Concept Explanation */}
            <div className="mt-6">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Concept Explanation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {renderInlineCode(activeLesson.explanation)}
              </p>
            </div>

            {/* Syntax-Styled Code Example */}
            <div className="mt-5 min-w-0">
              <CodeBlock
                code={activeLesson.codeExample}
                filename={activeTrack.filename}
                language={activeTrack.name}
              />
            </div>

            {/* Challenge Prompt + Toggleable Hint */}
            <div className="mt-6 rounded-2xl border border-amber-500/25 bg-amber-500/8 p-4 dark:border-amber-400/20 dark:bg-amber-500/10">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    Mini Challenge
                  </p>
                  <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                    {renderInlineCode(activeLesson.challengePrompt)}
                  </p>
                </div>
                <button
                  id="lesson-show-hint-btn"
                  type="button"
                  onClick={() =>
                    setShowHintByLesson((prev) => ({
                      ...prev,
                      [activeLesson.id]: !prev[activeLesson.id],
                    }))
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-500/35 bg-white/80 px-3 py-1.5 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100 dark:bg-slate-900/70 dark:text-amber-300 dark:hover:bg-slate-800"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                </button>
              </div>
              {showHint && (
                <p className="animate-fade-up mt-3 rounded-xl border border-amber-400/25 bg-white/75 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 dark:bg-slate-950/60 dark:text-amber-100">
                  <strong className="font-bold text-amber-800 dark:text-amber-300">Hint: </strong>
                  {renderInlineCode(activeLesson.solutionHint)}
                </p>
              )}
            </div>

            {/* Try It Editable Code Box */}
            <div className="mt-6 overflow-hidden rounded-3xl border border-slate-800 bg-[#0F172A] shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/95 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-1 font-mono text-xs font-semibold text-slate-300">
                    Try It — {activeTrack.filename}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    id="lesson-reset-code-btn"
                    type="button"
                    onClick={handleResetCode}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                  {activeTrack.mode === 'simulated' && (
                    <button
                      id="lesson-run-code-btn"
                      type="button"
                      onClick={handleRunCode}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      Run Code
                    </button>
                  )}
                </div>
              </div>

              <LiveCodeEditor
                id={`lesson-tryit-${activeLesson.id}`}
                language={activeTrack.id}
                languageLabel={activeTrack.name}
                value={code}
                heightClass="h-[210px]"
                compact
                onRun={activeTrack.mode === 'simulated' ? handleRunCode : undefined}
                onChange={(nextVal) =>
                  setDraftCodeByLesson((prev) => ({
                    ...prev,
                    [activeLesson.id]: nextVal,
                  }))
                }
              />
            </div>

            {/* Live Preview (HTML/CSS) OR Simulated Console Output & Trace (Java/Python/C) */}
            {activeTrack.mode === 'web' ? (
              <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-sky-500" />
                    Live Preview ({activeTrack.name})
                  </span>
                  {!webValidation.ok && (
                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Fix syntax on line {webValidation.error?.line}
                    </span>
                  )}
                </div>
                {webValidation.ok ? (
                  <iframe
                    title={`${activeTrack.name} lesson preview`}
                    srcDoc={previewDoc}
                    sandbox="allow-scripts allow-modals"
                    className="h-[200px] w-full border-0 bg-white"
                  />
                ) : (
                  <div className="p-4 font-mono text-xs text-rose-600 dark:text-rose-300">
                    Line {webValidation.error?.line}: {webValidation.error?.message}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Simulated Console Output */}
                <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120]">
                  <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                      {runResult ? 'Live Console Output' : 'Expected Output'}
                    </span>
                    {runResult && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          runResult.ok
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {runResult.ok ? `OK (${runResult.elapsedMs}ms)` : 'Error'}
                      </span>
                    )}
                  </div>
                  <div className="custom-scroll max-h-[170px] overflow-auto p-3.5 font-mono text-xs leading-relaxed">
                    {runResult ? (
                      runResult.ok ? (
                        <pre className="whitespace-pre-wrap text-emerald-300">
                          {runResult.output}
                        </pre>
                      ) : (
                        <pre className="whitespace-pre-wrap text-rose-300">
                          [{runResult.error?.kind}] Line {runResult.error?.line}:{' '}
                          {runResult.error?.message}
                        </pre>
                      )
                    ) : (
                      <pre className="whitespace-pre-wrap text-slate-300">
                        {activeLesson.expectedOutput}
                      </pre>
                    )}
                  </div>
                </div>

                {/* Step-by-Step Trace Hints */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <ListChecks className="h-3.5 w-3.5 text-sky-500" />
                    Step-by-Step Trace
                  </p>
                  <ol className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {(activeLesson.traceSteps || []).map((step, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2">
                        <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-500/15 font-mono text-[10px] font-bold text-sky-700 dark:text-sky-300">
                          {sIdx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {/* Previous / Next Navigation */}
            <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <button
                id="lesson-prev-btn"
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex(activeIndex - 1)}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              <span className="hidden text-xs font-semibold text-slate-400 sm:inline">
                Lesson {activeIndex + 1} of {activeTrack.lessons.length}
              </span>

              <button
                id="lesson-next-btn"
                type="button"
                disabled={activeIndex >= activeTrack.lessons.length - 1}
                onClick={() => setActiveIndex(activeIndex + 1)}
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm dark:bg-blue-500 dark:hover:bg-blue-400"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
