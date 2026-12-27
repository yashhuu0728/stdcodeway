import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  GraduationCap,
  Play,
  Sparkles,
  SquareTerminal,
} from 'lucide-react';
import { LANGUAGES, MODULE_LEVELS } from '../../data/languages';
import { useProgress } from '../../context/ProgressContext';

const VOLUME_PALETTES = {
  java: {
    cover: 'from-[#9a3412] via-[#c2410c] to-[#431407]',
    spine: 'from-[#7c2d12] to-[#2e0f06]',
    accent: 'text-amber-200',
    glow: 'shadow-amber-500/25',
    category: 'languages',
    roman: 'I',
  },
  python: {
    cover: 'from-[#1e3a8a] via-[#1d4ed8] to-[#0f172a]',
    spine: 'from-[#172554] to-[#090d1f]',
    accent: 'text-sky-200',
    glow: 'shadow-sky-500/25',
    category: 'languages',
    roman: 'II',
  },
  c: {
    cover: 'from-[#334155] via-[#1e293b] to-[#0f172a]',
    spine: 'from-[#1e293b] to-[#020617]',
    accent: 'text-cyan-200',
    glow: 'shadow-cyan-500/25',
    category: 'languages',
    roman: 'III',
  },
  html: {
    cover: 'from-[#be123c] via-[#e11d48] to-[#4c0519]',
    spine: 'from-[#881337] to-[#2b030e]',
    accent: 'text-rose-200',
    glow: 'shadow-rose-500/25',
    category: 'web',
    roman: 'IV',
  },
  css: {
    cover: 'from-[#5b21b6] via-[#7c3aed] to-[#1e1b4b]',
    spine: 'from-[#4c1d95] to-[#131032]',
    accent: 'text-violet-200',
    glow: 'shadow-violet-500/25',
    category: 'web',
    roman: 'V',
  },
  cpp: {
    cover: 'from-[#0e7490] via-[#0284c7] to-[#0c1933]',
    spine: 'from-[#155e75] to-[#081224]',
    accent: 'text-cyan-100',
    glow: 'shadow-sky-400/25',
    category: 'languages',
    roman: 'VI',
  },
  javascript: {
    cover: 'from-[#854d0e] via-[#ca8a04] to-[#1c1917]',
    spine: 'from-[#713f12] to-[#110f0d]',
    accent: 'text-amber-100',
    glow: 'shadow-amber-400/25',
    category: 'web',
    roman: 'VII',
  },
  linux: {
    cover: 'from-[#065f46] via-[#059669] to-[#022c22]',
    spine: 'from-[#064e3b] to-[#011c16]',
    accent: 'text-emerald-200',
    glow: 'shadow-emerald-500/25',
    category: 'systems',
    roman: 'VIII',
  },
  windows: {
    cover: 'from-[#0369a1] via-[#2563eb] to-[#0c1c3f]',
    spine: 'from-[#075985] to-[#061126]',
    accent: 'text-sky-100',
    glow: 'shadow-blue-500/25',
    category: 'systems',
    roman: 'IX',
  },
};

const CATEGORIES = [
  { id: 'all', label: 'All Volumes' },
  { id: 'languages', label: 'Core Languages' },
  { id: 'web', label: 'Web Stack' },
  { id: 'systems', label: 'OS & Shells' },
];

const HANDS_ON_LANGS = new Set(['java', 'python', 'c', 'html', 'css']);
const VISUALIZER_LANGS = new Set(['java', 'python', 'c', 'cpp', 'javascript', 'html', 'css']);

export default function IsometricBookshelf({
  selectedLangId,
  onSelectLanguage,
  onSelectLesson,
  compact = false,
  showSyllabusDrawer = true,
  defaultOpen = true,
}) {
  const { completedLessons } = useProgress();
  const railRef = useRef(null);
  const [category, setCategory] = useState('all');
  const [internalSelectedId, setInternalSelectedId] = useState(
    selectedLangId || LANGUAGES[0].id
  );
  const [drawerOpen, setDrawerOpen] = useState(defaultOpen);

  const activeId = selectedLangId || internalSelectedId;

  const filteredBooks = useMemo(() => {
    if (category === 'all') return LANGUAGES;
    return LANGUAGES.filter((lang) => VOLUME_PALETTES[lang.id]?.category === category);
  }, [category]);

  const activeBook = useMemo(
    () =>
      filteredBooks.find((b) => b.id === activeId) ||
      LANGUAGES.find((b) => b.id === activeId) ||
      filteredBooks[0] ||
      LANGUAGES[0],
    [activeId, filteredBooks]
  );

  const activePalette = VOLUME_PALETTES[activeBook.id] || VOLUME_PALETTES.python;
  const activeDoneCount = activeBook.lessons.filter((l) =>
    completedLessons.includes(l.id)
  ).length;
  const activePct = Math.round((activeDoneCount / Math.max(1, activeBook.lessons.length)) * 100);
  const isOsTrack = activeBook.id === 'linux' || activeBook.id === 'windows';

  const moduleBreakdown = useMemo(
    () =>
      MODULE_LEVELS.map((lvl) => {
        const items = activeBook.lessons
          .map((lesson, idx) => ({ lesson, idx }))
          .filter(({ lesson }) => lesson.level === lvl);
        const done = items.filter(({ lesson }) => completedLessons.includes(lesson.id)).length;
        return { level: lvl, count: items.length, done, items };
      }).filter((m) => m.count > 0),
    [activeBook, completedLessons]
  );

  const scrollShelf = (direction) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 360, behavior: 'smooth' });
  };

  const handleBookClick = (lang) => {
    setInternalSelectedId(lang.id);
    setDrawerOpen(true);
    onSelectLanguage?.(lang.id);
  };

  return (
    <div className="w-full">
      {/* Shelf Toolbar: Category filters + Slider Arrows */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Archive shelf categories"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? 'border-sky-500/60 bg-slate-900 text-white shadow-sm dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-sky-100'
                    : 'border-slate-200/80 bg-white/70 text-slate-600 hover:border-sky-400/40 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/65 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[11px] uppercase tracking-widest text-slate-500 sm:inline dark:text-slate-400">
            {filteredBooks.length} volumes
          </span>
          <button
            type="button"
            id="shelf-scroll-left"
            onClick={() => scrollShelf(-1)}
            aria-label="Slide bookshelf left"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-700 shadow-sm transition hover:-translate-x-0.5 hover:border-sky-400/60 hover:text-sky-600 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-400/50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            id="shelf-scroll-right"
            onClick={() => scrollShelf(1)}
            aria-label="Slide bookshelf right"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-700 shadow-sm transition hover:translate-x-0.5 hover:border-sky-400/60 hover:text-sky-600 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-400/50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Isometric 3D Shelf Stage */}
      <div className="archive-shelf-stage relative mt-5">
        <div
          ref={railRef}
          className={`archive-books-row scrollbar-none flex snap-x snap-mandatory items-end gap-6 overflow-x-auto px-4 sm:gap-8 sm:px-6 ${
            compact ? 'pb-7 pt-8' : 'pb-8 pt-10'
          }`}
          role="listbox"
          aria-label="Isometric course bookshelf"
        >
          {filteredBooks.map((lang) => {
            const palette = VOLUME_PALETTES[lang.id] || VOLUME_PALETTES.python;
            const isSelected = lang.id === activeBook.id && drawerOpen;
            const doneCount = lang.lessons.filter((l) => completedLessons.includes(l.id)).length;
            const pct = Math.round((doneCount / Math.max(1, lang.lessons.length)) * 100);

            return (
              <div key={lang.id} className="book-slot snap-center">
                <button
                  id={`shelf-book-${lang.id}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleBookClick(lang)}
                  className={`book-3d group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-4 dark:focus-visible:ring-offset-slate-950 ${
                    compact ? 'book-3d--compact' : ''
                  } ${isSelected ? 'book-3d--selected' : ''}`}
                >
                  {/* Realistic shadow under the volume */}
                  <span className="book-shadow" aria-hidden="true" />

                  {/* Top parchment page block */}
                  <span className="book-face book-pages-top" aria-hidden="true" />

                  {/* Right parchment page block */}
                  <span className="book-face book-pages-right" aria-hidden="true" />

                  {/* Left Spine */}
                  <span
                    className={`book-face book-spine flex flex-col items-center justify-between bg-gradient-to-b ${palette.spine} py-3 text-white`}
                    aria-hidden="true"
                  >
                    <span className={`font-mono text-[9px] font-bold tracking-widest ${palette.accent}`}>
                      {palette.roman}
                    </span>
                    <span
                      className="font-editorial text-[11px] font-semibold tracking-wider text-white/90"
                      style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                    >
                      {lang.name}
                    </span>
                    <span className="h-1.5 w-4 rounded-full bg-white/30" />
                  </span>

                  {/* Front Hardcover */}
                  <span
                    className={`book-face book-cover flex flex-col justify-between bg-gradient-to-br ${palette.cover} p-3.5 text-white ${palette.glow}`}
                  >
                    {/* Top folio strip */}
                    <span className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[9px] font-bold uppercase tracking-[0.2em] ${palette.accent}`}
                      >
                        VOL. {palette.roman}
                      </span>
                      {doneCount === lang.lessons.length ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white/90">
                          {doneCount}/{lang.lessons.length}
                        </span>
                      )}
                    </span>

                    {/* Center monogram + editorial title */}
                    <span className="relative z-10 my-auto">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/12 font-mono text-xs font-extrabold tracking-tight text-white shadow-inner">
                        {lang.shortCode}
                      </span>
                      <span
                        className={`font-editorial mt-2.5 block font-semibold leading-tight text-white ${
                          compact ? 'text-lg' : 'text-xl'
                        }`}
                      >
                        {lang.name}
                      </span>
                      {!compact && (
                        <span className="mt-1 line-clamp-2 block text-[11px] leading-snug text-white/75">
                          {lang.level}
                        </span>
                      )}
                    </span>

                    {/* Bottom foil progress rule */}
                    <span className="relative z-10 block">
                      <span className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-white/75">
                        <span>{lang.lessons.length} chapters</span>
                        <span>{pct}%</span>
                      </span>
                      <span className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-white/20">
                        <span
                          className="block h-full rounded-full bg-white/90 transition-all duration-500"
                          style={{ width: `${Math.max(pct, doneCount > 0 ? 10 : 0)}%` }}
                        />
                      </span>
                    </span>

                    {/* Ribbon bookmark peeking at bottom when selected */}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 right-4 h-6 w-3 rounded-t bg-amber-300 shadow-md"
                      />
                    )}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Physical Archive Shelf Ledge */}
        <div className="archive-shelf-ledge mx-1" aria-hidden="true" />
      </div>

      {/* Selected Volume Syllabus & Learning Path Drawer */}
      {showSyllabusDrawer && drawerOpen && activeBook && (
        <div
          key={activeBook.id}
          id="archive-syllabus-panel"
          className="animate-fade-up glass-panel relative mt-6 overflow-hidden rounded-3xl p-6 sm:p-8"
        >
          {/* Ambient foil tint */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br ${activePalette.cover} opacity-15 blur-3xl dark:opacity-28`}
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-sky-400/35 bg-sky-500/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-300">
                  Archive Volume {activePalette.roman}
                </span>
                <span className="rounded-full bg-slate-200/70 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {activeBook.level}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  {activeBook.duration}
                </span>
              </div>

              <h3 className="font-editorial mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl dark:text-white">
                {activeBook.name}{' '}
                <span className="italic font-medium text-slate-500 dark:text-slate-400">
                  Learning Path
                </span>
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {activeBook.tagline}
              </p>

              {/* Progress Bar */}
              <div className="mt-5 max-w-md">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>
                    {activeDoneCount} of {activeBook.lessons.length} chapters completed
                  </span>
                  <span className="font-mono">{activePct}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${activeBook.barColor}`}
                    style={{ width: `${activePct}%` }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  id={`syllabus-open-course-${activeBook.id}`}
                  to={`/courses?lang=${activeBook.id}`}
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 sm:text-sm dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Open Full Course</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {HANDS_ON_LANGS.has(activeBook.id) && (
                  <Link
                    to={`/lessons?lang=${activeBook.id}`}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300/80 bg-white/80 px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:-translate-y-0.5 hover:border-sky-400 hover:text-sky-700 sm:text-sm dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:border-sky-400/60 dark:hover:text-sky-300"
                  >
                    <GraduationCap className="h-4 w-4" />
                    <span>Hands-On Labs</span>
                  </Link>
                )}

                {isOsTrack ? (
                  <Link
                    to={`/terminal?os=${activeBook.id}`}
                    className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:-translate-y-0.5 hover:bg-emerald-500/20 sm:text-sm dark:text-emerald-300"
                  >
                    <SquareTerminal className="h-4 w-4" />
                    <span>Launch Terminal</span>
                  </Link>
                ) : (
                  <Link
                    to={`/playground?lang=${activeBook.id}`}
                    className="inline-flex items-center gap-2 rounded-2xl border border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-xs font-bold text-purple-700 transition hover:-translate-y-0.5 hover:bg-purple-500/20 sm:text-sm dark:text-purple-300"
                  >
                    <Play className="h-4 w-4" />
                    <span>Open Playground</span>
                  </Link>
                )}

                {VISUALIZER_LANGS.has(activeBook.id) && (
                  <Link
                    to={`/visualizer?lang=${activeBook.id}`}
                    className="inline-flex items-center gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-800 transition hover:-translate-y-0.5 hover:bg-amber-500/20 sm:text-sm dark:text-amber-300"
                  >
                    <Box className="h-4 w-4" />
                    <span>3D Visualizer</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Syllabus Chapter Preview Grid */}
            <div className="w-full lg:max-w-lg">
              <div className="mb-3 flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Syllabus Preview
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {moduleBreakdown.map((m) => (
                    <span
                      key={m.level}
                      className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800/80 dark:text-slate-400"
                    >
                      {m.level}: {m.done}/{m.count}
                    </span>
                  ))}
                </div>
              </div>

              <ol className="grid max-h-[260px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 custom-scroll">
                {activeBook.lessons.map((lesson, idx) => {
                  const done = completedLessons.includes(lesson.id);
                  const content = (
                    <>
                      <span className="mt-0.5 shrink-0">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {idx + 1}. {lesson.title}
                        </span>
                        <span className="mt-0.5 block font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          {lesson.level} • {lesson.duration}
                        </span>
                      </span>
                    </>
                  );

                  if (onSelectLesson) {
                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          onClick={() => onSelectLesson(activeBook.id, idx)}
                          className="flex w-full items-start gap-2.5 rounded-xl border border-slate-200/75 bg-white/75 p-2.5 text-left transition hover:border-sky-400/60 hover:bg-white dark:border-slate-800 dark:bg-slate-900/65 dark:hover:border-sky-400/50 dark:hover:bg-slate-900"
                        >
                          {content}
                        </button>
                      </li>
                    );
                  }

                  return (
                    <li key={lesson.id}>
                      <Link
                        to={`/courses?lang=${activeBook.id}`}
                        state={{ lessonIndex: idx }}
                        className="flex w-full items-start gap-2.5 rounded-xl border border-slate-200/75 bg-white/75 p-2.5 text-left transition hover:border-sky-400/60 hover:bg-white dark:border-slate-800 dark:bg-slate-900/65 dark:hover:border-sky-400/50 dark:hover:bg-slate-900"
                      >
                        {content}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
