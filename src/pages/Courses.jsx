import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Lightbulb,
  Play,
  Sparkles,
  SquareTerminal,
} from 'lucide-react';
import CodeBlock from '../components/CodeBlock';
import LessonQuiz from '../components/LessonQuiz';
import IsometricBookshelf from '../components/archive/IsometricBookshelf';
import { getLanguageById, LANGUAGES, MODULE_LEVELS } from '../data/languages';
import { useProgress } from '../context/ProgressContext';

const FILE_EXT = {
  java: 'Main.java',
  python: 'main.py',
  c: 'main.c',
  cpp: 'main.cpp',
  javascript: 'script.js',
  html: 'index.html',
  css: 'styles.css',
  linux: 'session.sh',
  windows: 'commands.bat',
};

const LEVEL_BADGE_STYLES = {
  Beginner: 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  Intermediate: 'bg-purple-500/12 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
  Advanced: 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
};

const LEVEL_DOT_STYLES = {
  Beginner: 'bg-emerald-500',
  Intermediate: 'bg-purple-500',
  Advanced: 'bg-amber-500',
};

export default function Courses() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLangId = searchParams.get('lang') || 'python';
  const language = getLanguageById(initialLangId);

  const [lessonIndexByLang, setLessonIndexByLang] = useState(() => {
    const incomingIdx = location.state?.lessonIndex;
    if (typeof incomingIdx === 'number' && incomingIdx >= 0) {
      return { [language.id]: incomingIdx };
    }
    return {};
  });
  const [levelFilter, setLevelFilter] = useState('All');
  const [collapsedModules, setCollapsedModules] = useState({});

  const lessonIndex = lessonIndexByLang[language.id] ?? 0;
  const setLessonIndex = (updater) => {
    setLessonIndexByLang((prev) => {
      const current = prev[language.id] ?? 0;
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [language.id]: next };
    });
  };

  const { isLessonComplete, toggleLessonComplete, completedLessons } = useProgress();

  const activeLesson = language.lessons[lessonIndex] || language.lessons[0];
  const isDone = isLessonComplete(activeLesson.id);
  const langDoneCount = language.lessons.filter((l) => completedLessons.includes(l.id)).length;
  const langPct = Math.round((langDoneCount / language.lessons.length) * 100);

  // Organize lessons into Beginner / Intermediate / Advanced modules
  const modules = MODULE_LEVELS.filter((lvl) => levelFilter === 'All' || levelFilter === lvl)
    .map((lvl) => {
      const items = language.lessons
        .map((lesson, globalIndex) => ({ lesson, globalIndex }))
        .filter(({ lesson }) => lesson.level === lvl);
      const doneCount = items.filter(({ lesson }) => completedLessons.includes(lesson.id)).length;
      return { level: lvl, items, doneCount };
    })
    .filter((mod) => mod.items.length > 0);

  const handleSelectLanguage = (id) => {
    setSearchParams({ lang: id });
  };

  const toggleModule = (lvl) => {
    const key = `${language.id}-${lvl}`;
    setCollapsedModules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">
            Spatial Zone 01 • Course Archive
          </p>
          <h1 className="font-editorial mt-1.5 text-3xl font-semibold text-slate-900 sm:text-5xl dark:text-white">
            Interactive Courses
          </h1>
          <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400">
            Pull a volume from the isometric shelf to browse its syllabus, or switch tracks below.
            Earn +50 XP for every lesson you complete — synced automatically when signed in.
          </p>
        </div>
        <Link
          to={
            ['java', 'python', 'c', 'html', 'css'].includes(language.id)
              ? `/lessons?lang=${language.id}`
              : '/lessons'
          }
          className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/10 px-3.5 py-2 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-500/20 dark:text-sky-300"
        >
          <span>Open Hands-On Lessons</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Sliding Isometric 3D Bookshelf Selector */}
      <div className="mt-6">
        <IsometricBookshelf
          selectedLangId={language.id}
          onSelectLanguage={handleSelectLanguage}
          onSelectLesson={(langId, idx) => {
            setSearchParams({ lang: langId });
            setLessonIndexByLang((prev) => ({ ...prev, [langId]: idx }));
          }}
          compact
          showSyllabusDrawer={false}
          defaultOpen={false}
        />
      </div>

      {/* Language Selector Tabs */}
      <div
        role="tablist"
        aria-label="Programming languages"
        className="mt-6 flex flex-wrap gap-2.5"
      >
        {LANGUAGES.map((lang) => {
          const active = lang.id === language.id;
          const count = lang.lessons.filter((l) => completedLessons.includes(l.id)).length;
          return (
            <button
              key={lang.id}
              id={`course-tab-${lang.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectLanguage(lang.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                active
                  ? 'border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20 dark:border-blue-500 dark:bg-blue-500'
                  : 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-blue-400/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-400/50'
              }`}
            >
              <span>{lang.name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {count}/{lang.lessons.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Grouped Modules */}
        <aside className="lg:col-span-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${language.iconBg} font-display text-base font-extrabold text-white`}
              >
                {language.shortCode}
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {language.name} Track
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {langDoneCount} of {language.lessons.length} completed ({langPct}%)
                </p>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${language.barColor}`}
                style={{ width: `${langPct}%` }}
              />
            </div>

            {/* Module Level Filter Pills */}
            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter by module level">
              {['All', ...MODULE_LEVELS].map((lvl) => {
                const active = levelFilter === lvl;
                return (
                  <button
                    key={lvl}
                    id={`module-filter-${lvl.toLowerCase()}`}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>

            {/* Grouped Accordion Modules */}
            <div className="mt-4 space-y-3">
              {modules.map(({ level, items, doneCount }) => {
                const key = `${language.id}-${level}`;
                const collapsed = Boolean(collapsedModules[key]) && levelFilter === 'All';
                return (
                  <div
                    key={level}
                    className="rounded-2xl border border-slate-200/70 bg-slate-50/50 p-2 dark:border-slate-800 dark:bg-slate-800/30"
                  >
                    <button
                      type="button"
                      onClick={() => toggleModule(level)}
                      aria-expanded={!collapsed}
                      className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-left transition-colors hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
                    >
                      <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        <span className={`h-2 w-2 rounded-full ${LEVEL_DOT_STYLES[level]}`} />
                        {level}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        <span>
                          {doneCount}/{items.length}
                        </span>
                        {collapsed ? (
                          <ChevronRight className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </button>

                    {!collapsed && (
                      <div className="mt-1 space-y-1">
                        {items.map(({ lesson, globalIndex }) => {
                          const selected = globalIndex === lessonIndex;
                          const finished = isLessonComplete(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              id={`lesson-nav-${lesson.id}`}
                              type="button"
                              onClick={() => setLessonIndex(globalIndex)}
                              className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition-all duration-150 ${
                                selected
                                  ? 'border-blue-500/60 bg-white shadow-sm dark:border-blue-500/50 dark:bg-blue-500/15'
                                  : 'border-transparent hover:bg-white/80 dark:hover:bg-slate-800/60'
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
                                <p
                                  className={`text-xs font-semibold leading-snug sm:text-[13px] ${
                                    selected
                                      ? 'text-blue-700 dark:text-blue-300'
                                      : 'text-slate-800 dark:text-slate-200'
                                  }`}
                                >
                                  {globalIndex + 1}. {lesson.title}
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                  <Clock className="h-3 w-3" />
                                  {lesson.duration}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Active Lesson Content */}
        <article className="lg:col-span-8">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${language.softBg}`}>
                  Lesson {lessonIndex + 1} of {language.lessons.length}
                </span>
                {activeLesson.level && (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      LEVEL_BADGE_STYLES[activeLesson.level] || LEVEL_BADGE_STYLES.Beginner
                    }`}
                  >
                    {activeLesson.level} Module
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                {activeLesson.duration} read
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              {activeLesson.title}
            </h2>
            <p className="mt-2 text-base font-medium text-slate-600 dark:text-slate-300">
              {activeLesson.summary}
            </p>

            {/* Clear Explanation */}
            <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-sm leading-relaxed text-slate-700 sm:text-base dark:bg-slate-800/60 dark:text-slate-300">
              {activeLesson.concept}
            </div>

            {/* Key Terms Defined */}
            {activeLesson.keyTerms?.length > 0 && (
              <section
                aria-label="Key terms"
                className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                  <BookMarked className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  Key Terms
                </h3>
                <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {activeLesson.keyTerms.map(({ term, definition }) => (
                    <div
                      key={term}
                      className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                    >
                      <dt className="font-mono text-xs font-bold text-blue-700 dark:text-blue-300">
                        {term}
                      </dt>
                      <dd className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {definition}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {/* Commented Runnable Code Example */}
            <div className="mt-6">
              <CodeBlock
                code={activeLesson.code}
                filename={FILE_EXT[language.id] || 'example'}
                language={language.name}
              />
            </div>

            {/* Pro Tip */}
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-emerald-500/10 p-4 text-sm text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <p>
                <strong className="font-semibold">Quick Tip:</strong> {activeLesson.tip}
              </p>
            </div>

            {/* Randomized Quick Quiz */}
            <LessonQuiz
              key={activeLesson.id}
              questions={activeLesson.quiz}
              courseId={language.id}
              courseName={language.name}
            />

            {/* Lesson Actions */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  id="complete-lesson-btn"
                  type="button"
                  onClick={() =>
                    toggleLessonComplete(activeLesson.id, activeLesson.title, language.name)
                  }
                  className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 ${
                    isDone
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700'
                      : 'bg-blue-600 text-white shadow-md shadow-blue-600/25 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400'
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Completed (+50 XP)</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Mark Complete (+50 XP)</span>
                    </>
                  )}
                </button>

                {language.id === 'linux' || language.id === 'windows' ? (
                  <Link
                    id="try-in-terminal-btn"
                    to={`/terminal?os=${language.id}&cmd=${encodeURIComponent(activeLesson.terminalCmd || (language.id === 'linux' ? 'ls -la' : 'dir'))}`}
                    state={{
                      os: language.id,
                      cmd: activeLesson.terminalCmd || (language.id === 'linux' ? 'ls -la' : 'dir'),
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-400/70 dark:hover:text-emerald-300"
                  >
                    <SquareTerminal className="h-4 w-4" />
                    <span>Try in Terminal</span>
                  </Link>
                ) : (
                  <Link
                    id="try-in-playground-btn"
                    to={`/playground?lang=${language.id}`}
                    state={{
                      lang: language.id,
                      code: activeLesson.code,
                      lessonTitle: activeLesson.title,
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-400 hover:text-purple-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-purple-400/70 dark:hover:text-purple-300"
                  >
                    <Play className="h-4 w-4" />
                    <span>Try in Playground</span>
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={lessonIndex === 0}
                  onClick={() => setLessonIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  aria-label="Previous lesson"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={lessonIndex >= language.lessons.length - 1}
                  onClick={() =>
                    setLessonIndex((i) => Math.min(language.lessons.length - 1, i + 1))
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  aria-label="Next lesson"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
