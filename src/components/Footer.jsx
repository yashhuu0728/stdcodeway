import { Link } from 'react-router-dom';
import { Code2, Heart } from 'lucide-react';
import { LANGUAGES } from '../data/languages';

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/courses', label: 'Courses' },
  { to: '/lessons', label: 'Lessons' },
  { to: '/visualizer', label: '3D Visualizer' },
  { to: '/playground', label: 'Playground' },
  { to: '/terminal', label: 'Terminal' },
  { to: '/games', label: 'Games' },
  { to: '/progress', label: 'Progress' },
];

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/60 bg-white/70 backdrop-blur-xl transition-colors duration-300 dark:border-sky-400/15 dark:bg-[#080e20]/78">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-pink-500 text-white shadow-sm ring-1 ring-white/25">
                <Code2 className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                std<span className="bg-gradient-to-r from-sky-500 to-pink-500 bg-clip-text text-transparent">code</span>way
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              A fun, clean coding space built to help students master programming fundamentals
              through bite-sized lessons, live experiments, and playful challenges.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Quick Links</h3>
            <ul className="mt-3 space-y-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Languages */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Languages</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {LANGUAGES.map((lang) => (
                <Link
                  key={lang.id}
                  to={`/courses?lang=${lang.id}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-600 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-blue-400/60 dark:hover:text-blue-300"
                >
                  {lang.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-sm text-slate-500 sm:flex-row dark:border-slate-800/80 dark:text-slate-400">
          <p className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            Made for Students
            <Heart className="h-4 w-4 fill-emerald-500 text-emerald-500" />
            <span>
              by{' '}
              <a
                href="https://github.com/yashhuu0728"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-600 underline decoration-blue-600/30 underline-offset-2 transition-colors hover:text-blue-700 hover:decoration-blue-600 dark:text-blue-400 dark:decoration-blue-400/30 dark:hover:text-blue-300"
              >
                yashh
              </a>
            </span>
          </p>
          <p className="text-xs">© {CURRENT_YEAR} stdcodeway • Learn to Code by Playing</p>
        </div>
      </div>
    </footer>
  );
}
