import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';

export default function LanguageCard({ language }) {
  const { completedLessons } = useProgress();
  const doneCount = language.lessons.filter((l) => completedLessons.includes(l.id)).length;
  const pct = Math.round((doneCount / language.lessons.length) * 100);

  return (
    <Link
      to={`/courses?lang=${language.id}`}
      id={`lang-card-${language.id}`}
      className="card-hover group flex h-full flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${language.iconBg} font-display text-lg font-extrabold text-white shadow-md shadow-slate-900/10 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3`}
          >
            {language.shortCode}
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${language.softBg}`}
          >
            {language.level}
          </span>
        </div>

        <h3 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
          {language.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {language.tagline}
        </p>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" />
            {language.lessons.length} lessons
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {language.duration}
          </span>
        </div>

        {/* Progress track */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${language.barColor}`}
            style={{ width: `${Math.max(pct, doneCount > 0 ? 12 : 0)}%` }}
          />
        </div>

        <div className="mt-4 flex items-center justify-between text-sm font-semibold text-blue-600 dark:text-blue-400">
          <span>{doneCount === language.lessons.length ? 'Completed' : doneCount > 0 ? `${pct}% done` : 'Start track'}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );
}
