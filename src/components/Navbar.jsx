import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  BookOpen,
  Box,
  Code2,
  Gamepad2,
  GraduationCap,
  Home,
  LogIn,
  LogOut,
  Menu,
  SquareTerminal,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/lessons', label: 'Lessons', icon: GraduationCap },
  { to: '/visualizer', label: '3D Lab', icon: Box },
  { to: '/playground', label: 'Playground', icon: Code2 },
  { to: '/terminal', label: 'Terminal', icon: SquareTerminal },
  { to: '/games', label: 'Games', icon: Gamepad2 },
  { to: '/progress', label: 'Progress', icon: Trophy },
];

function getInitials(user) {
  const raw = user?.displayName || user?.email || 'S';
  const parts = raw.trim().split(/[\s@.]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return raw.slice(0, 2).toUpperCase();
}

function getShortName(user) {
  if (user?.displayName) return user.displayName.split(' ')[0];
  if (user?.email) return user.email.split('@')[0];
  return 'Student';
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { xp, level } = useProgress();
  const { user, openAuthModal, signOutUser } = useAuth();

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2 text-xs font-medium transition-all duration-200 lg:px-2.5 lg:text-[13px] ${
      isActive
        ? 'bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 text-white shadow-md shadow-sky-500/25 ring-1 ring-white/25 dark:from-sky-500 dark:via-blue-500 dark:to-pink-500/90'
        : 'text-slate-600 hover:bg-white/75 hover:text-slate-900 hover:ring-1 hover:ring-sky-400/25 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white dark:hover:ring-sky-400/25'
    }`;

  return (
    <header className="anime-nav-glow sticky top-0 z-50 border-b border-white/60 bg-white/75 backdrop-blur-xl transition-colors duration-300 dark:border-sky-400/15 dark:bg-[#090f22]/78">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          id="brand-logo"
          to="/"
          onClick={() => setOpen(false)}
          className="group inline-flex shrink-0 items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-pink-500 text-white shadow-md shadow-sky-500/25 ring-1 ring-white/30 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
            <Code2 className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            std<span className="bg-gradient-to-r from-sky-500 to-pink-500 bg-clip-text text-transparent">code</span>way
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
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/progress"
            id="nav-xp-pill"
            className="hidden items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition-transform duration-200 hover:-translate-y-0.5 xl:inline-flex dark:border-emerald-400/20 dark:bg-emerald-500/15 dark:text-emerald-300"
            title="View your progress"
          >
            <Zap className="h-3.5 w-3.5 fill-current" />
            <span>Lvl {level}</span>
            <span className="opacity-50">•</span>
            <span>{xp} XP</span>
          </Link>

          {/* Auth Control (Desktop) */}
          {user ? (
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white py-1 pl-1.5 pr-2 shadow-sm sm:flex dark:border-slate-700/80 dark:bg-slate-800/90">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={getShortName(user)}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-lg object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-[11px] font-bold text-white">
                  {getInitials(user)}
                </span>
              )}
              <span className="max-w-[96px] truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                {getShortName(user)}
              </span>
              <button
                id="nav-signout-btn"
                type="button"
                onClick={signOutUser}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              id="nav-signin-btn"
              type="button"
              onClick={() => openAuthModal('signin')}
              className="hidden items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700 sm:inline-flex dark:bg-blue-500 dark:hover:bg-blue-400"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}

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

          <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 lg:hidden dark:bg-slate-800/80 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <Zap className="h-3.5 w-3.5 fill-current" />
              Level {level}
            </span>
            <span>{xp} XP earned</span>
          </div>

          <div className="mt-2.5 sm:hidden">
            {user ? (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2.5 min-w-0">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={getShortName(user)}
                      referrerPolicy="no-referrer"
                      className="h-8 w-8 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-xs font-bold text-white">
                      {getInitials(user)}
                    </span>
                  )}
                  <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {user.displayName || user.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    signOutUser();
                    setOpen(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openAuthModal('signin');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 dark:bg-blue-500"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In / Sign Up</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
