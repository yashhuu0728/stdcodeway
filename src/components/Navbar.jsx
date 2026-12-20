import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  BookOpen,
  Code2,
  Gamepad2,
  Home,
  Menu,
  Terminal,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useProgress } from '../context/ProgressContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/playground', label: 'Playground', icon: Terminal },
  { to: '/games', label: 'Games', icon: Gamepad2 },
  { to: '/progress', label: 'Progress', icon: Trophy },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { xp, level } = useProgress();

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25 dark:bg-blue-500'
        : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          id="brand-logo"
          to="/"
          onClick={() => setOpen(false)}
          className="group inline-flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-violet-600 to-emerald-500 text-white shadow-md shadow-blue-600/20 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
            <Code2 className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            std<span className="text-blue-600 dark:text-blue-400">code</span>way
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <Link
            to="/progress"
            id="nav-xp-pill"
            className="hidden items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-transform duration-200 hover:-translate-y-0.5 sm:inline-flex dark:border-emerald-400/20 dark:bg-emerald-500/15 dark:text-emerald-300"
            title="View your progress"
          >
            <Zap className="h-3.5 w-3.5 fill-current" />
            <span>Lvl {level}</span>
            <span className="opacity-50">•</span>
            <span>{xp} XP</span>
          </Link>

          <ThemeToggle />

          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 md:hidden dark:border-slate-700/80 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setOpen(false)}
                className={linkClass}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 sm:hidden dark:bg-slate-800/80 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <Zap className="h-3.5 w-3.5 fill-current" />
              Level {level}
            </span>
            <span>{xp} XP earned</span>
          </div>
        </div>
      )}
    </header>
  );
}
