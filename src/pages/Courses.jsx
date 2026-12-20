import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Lightbulb,
  Play,
  Sparkles,
} from 'lucide-react';
import CodeBlock from '../components/CodeBlock';
import LessonQuiz from '../components/LessonQuiz';
import { getLanguageById, LANGUAGES } from '../data/languages';
import { useProgress } from '../context/ProgressContext';

const FILE_EXT = {
  java: 'Main.java',
  python: 'main.py',
  c: 'main.c',
  cpp: 'main.cpp',
  javascript: 'script.js',
  html: 'index.html',
  css: 'styles.css',
};

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLangId = searchParams.get('lang') || 'python';
  const language = getLanguageById(initialLangId);

  const [lessonIndexByLang, setLessonIndexByLang] = useState({});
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

  const handleSelectLanguage = (id) => {
    setSearchParams({ lang: id });
  };

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
          Interactive Courses
        </h1>
        <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400">
          Work through short, student-friendly lessons and earn +50 XP for every lesson you finish.
        </p>
      </div>

      {/* Language Selector Tabs */}
      <div
        role="tablist"
        aria-label="Programming languages"
        className="mt-7 flex flex-wrap gap-2.5"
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
        {/* Sidebar Syllabus */}
        <aside className="lg:col-span-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${language.iconBg} font-display text-base font-extrabold text-white`}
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

            <div className="mt-5 space-y-2">
              {language.lessons.map((lesson, idx) => {
                const selected = idx === lessonIndex;
                const finished = isLessonComplete(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setLessonIndex(idx)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                      selected
                        ? 'border-blue-500/60 bg-blue-50/80 dark:border-blue-500/50 dark:bg-blue-500/10'
                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {finished ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      ) : (
                        <Circle
                          className={`h-5 w-5 ${
                            selected
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold ${
                          selected
                            ? 'text-blue-700 dark:text-blue-300'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {idx + 1}. {lesson.title}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {lesson.duration}
                        </span>
                        {lesson.level && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              lesson.level === 'Intermediate'
                                ? 'bg-purple-500/12 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300'
                                : 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            }`}
                          >
                            {lesson.level}
                          </span>
                        )}
                      </p>
                    </div>
                  </button>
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
                      activeLesson.level === 'Intermediate'
                        ? 'bg-purple-500/12 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300'
                        : 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    }`}
                  >
                    {activeLesson.level}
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

            <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-sm leading-relaxed text-slate-700 sm:text-base dark:bg-slate-800/60 dark:text-slate-300">
              {activeLesson.concept}
            </div>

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

            {/* 2-Question Quick Quiz */}
            <LessonQuiz key={activeLesson.id} questions={activeLesson.quiz} />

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

                <Link
                  to={`/playground?lang=${language.id}`}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-400 hover:text-purple-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-purple-400/70 dark:hover:text-purple-300"
                >
                  <Play className="h-4 w-4" />
                  <span>Try in Playground</span>
                </Link>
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
