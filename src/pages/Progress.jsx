import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Cloud,
  CloudOff,
  Flame,
  Gamepad2,
  LogIn,
  RotateCcw,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';
import CertificateGenerator from '../components/CertificateGenerator';
import { LANGUAGES, TOTAL_LESSONS } from '../data/languages';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../context/AuthContext';

export default function Progress() {
  const [confirmReset, setConfirmReset] = useState(false);
  const { user, openAuthModal } = useAuth();
  const {
    xp,
    level,
    currentLevelXp,
    nextLevelXp,
    progressPct,
    streak,
    longestStreak,
    qualifiedToday,
    last7Days,
    completedLessons,
    studentName,
    setStudentName,
    playgroundRuns,
    gamesPlayed,
    gameHighScores,
    gameBestPct,
    isGameMaster,
    syncStatus,
    activityLog,
    resetProgress,
  } = useProgress();

  const badges = [
    {
      id: 'first-lesson',
      title: 'First Step',
      desc: 'Finish 1 lesson',
      unlocked: completedLessons.length >= 1,
      accent: 'bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400',
    },
    {
      id: 'playground-tinker',
      title: 'Tinkerer',
      desc: 'Run code 3+ times',
      unlocked: playgroundRuns >= 3,
      accent: 'bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400',
    },
    {
      id: 'arcade-player',
      title: 'Game Starter',
      desc: 'Finish 1 mini-game',
      unlocked: gamesPlayed >= 1,
      accent: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
    },
    {
      id: 'game-master',
      title: 'Game Master',
      desc: 'Score > 80% in Output Predictor & CSS Layout Hop',
      unlocked: isGameMaster,
      accent: 'bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400',
    },
    {
      id: 'xp-hunter',
      title: 'XP Hunter',
      desc: 'Earn 250+ total XP',
      unlocked: xp >= 250,
      accent: 'bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400',
    },
    {
      id: 'halfway',
      title: 'Scholar',
      desc: 'Complete 5 lessons',
      unlocked: completedLessons.length >= 5,
      accent: 'bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400',
    },
    {
      id: 'all-star',
      title: 'Polyglot Pro',
      desc: `Finish all ${TOTAL_LESSONS} lessons`,
      unlocked: completedLessons.length >= TOTAL_LESSONS,
      accent: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
    },
  ];

  const stats = [
    {
      label: 'Total XP',
      value: xp,
      icon: Zap,
      style: 'text-blue-600 bg-blue-500/10 dark:text-blue-400',
    },
    {
      label: 'Day Streak',
      value: `${streak}d`,
      icon: Flame,
      style: 'text-purple-600 bg-purple-500/10 dark:text-purple-400',
    },
    {
      label: 'Lessons Done',
      value: `${completedLessons.length}/${TOTAL_LESSONS}`,
      icon: BookOpen,
      style: 'text-emerald-600 bg-emerald-500/15 dark:text-emerald-400',
    },
    {
      label: 'Games Played',
      value: gamesPlayed,
      icon: Gamepad2,
      style: 'text-blue-600 bg-blue-500/10 dark:text-blue-400',
    },
  ];

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Your Progress
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            {user
              ? 'Your XP, streaks, and certificates stay synced with your account.'
              : 'Saved locally in this browser. Sign in to sync progress across devices.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user ? (
            <span
              id="sync-status-pill"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                syncStatus === 'synced'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : syncStatus === 'syncing'
                    ? 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              }`}
            >
              {syncStatus === 'offline' ? (
                <CloudOff className="h-3.5 w-3.5" />
              ) : (
                <Cloud className="h-3.5 w-3.5" />
              )}
              {syncStatus === 'synced'
                ? 'Synced to Cloud'
                : syncStatus === 'syncing'
                  ? 'Syncing…'
                  : 'Saved Locally'}
            </span>
          ) : (
            <button
              id="progress-signin-btn"
              type="button"
              onClick={() => openAuthModal('signin')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-blue-700 dark:bg-blue-500"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In to Sync
            </button>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Progress
            </button>
          ) : (
          <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs dark:border-rose-500/40 dark:bg-rose-500/10">
            <span className="font-semibold text-rose-700 dark:text-rose-300">Clear all XP?</span>
            <button
              type="button"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg px-2 py-1 font-semibold text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
          </div>
        )}
        </div>
      </div>

      {/* Level Banner */}
      <div className="mt-8 rounded-3xl bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-600 p-6 text-white shadow-xl shadow-blue-600/15 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/80">
              Current Rank
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
              Level {level} Coder
            </h2>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-2.5 text-sm font-semibold backdrop-blur-sm">
            {currentLevelXp} / {nextLevelXp} XP to Level {level + 1}
          </div>
        </div>
        <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full rounded-full bg-white transition-all duration-500"
            style={{ width: `${Math.max(progressPct, xp > 0 ? 6 : 0)}%` }}
          />
        </div>
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, style }) => (
          <div
            key={label}
            className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
          >
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${style}`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              {value}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Daily Learning Streak Tracker */}
      <section
        id="daily-streak-card"
        aria-label="Daily Learning Streak"
        className="mt-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                {streak} {streak === 1 ? 'Day' : 'Days'} Learning Streak
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {qualifiedToday
                  ? 'You kept your streak alive today by completing a lesson or game!'
                  : 'Complete 1 lesson or mini-game today to extend your consecutive streak.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${
                qualifiedToday
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {qualifiedToday ? 'Active Today' : 'Today Pending'}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Best: {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>

        {/* Last 7 Days Visual Strip */}
        <div className="mt-5 grid grid-cols-7 gap-2">
          {last7Days.map((day) => (
            <div
              key={day.key}
              className={`flex flex-col items-center rounded-2xl border px-1 py-2.5 text-center transition-all ${
                day.active
                  ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                  : day.isToday
                    ? 'border-dashed border-blue-400 bg-blue-50/50 text-blue-700 dark:border-blue-500/60 dark:bg-blue-500/10 dark:text-blue-300'
                    : 'border-slate-200/80 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-500'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wide">{day.label}</span>
              <span className="mt-1.5 flex h-7 w-7 items-center justify-center rounded-full">
                {day.active ? (
                  <Flame className="h-4 w-4 fill-emerald-500 text-emerald-500" />
                ) : (
                  <span className="text-xs font-semibold">{day.dayNum}</span>
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Language Tracks Progress */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/90">
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Language Tracks
          </h3>
          <div className="mt-5 space-y-5">
            {LANGUAGES.map((lang) => {
              const count = lang.lessons.filter((l) => completedLessons.includes(l.id)).length;
              const pct = Math.round((count / lang.lessons.length) * 100);
              return (
                <Link
                  key={lang.id}
                  to={`/courses?lang=${lang.id}`}
                  className="group block rounded-2xl p-2 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                      {lang.name}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {count}/{lang.lessons.length} lessons ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${lang.barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* High Scores & Badges */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
              <Trophy className="h-5 w-5 text-emerald-500" />
              Game High Scores
            </h3>
            <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
              <li className="flex items-center justify-between py-2.5">
                <span className="text-slate-600 dark:text-slate-300">Code Fixer Lab</span>
                <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                  {gameHighScores.codeFixer || 0} pts
                </span>
              </li>
              <li className="flex items-center justify-between py-2.5">
                <span className="text-slate-600 dark:text-slate-300">Bug Hunter Arcade</span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                  {gameHighScores.bugHunterArcade || 0} pts
                </span>
              </li>
              <li className="flex items-center justify-between py-2.5">
                <span className="text-slate-600 dark:text-slate-300">CSS Layout Hop</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {gameHighScores.flexboxPuzzle || 0} pts ({gameBestPct?.flexboxPuzzle || 0}%)
                </span>
              </li>
              <li className="flex items-center justify-between py-2.5">
                <span className="text-slate-600 dark:text-slate-300">Logic Visualizer</span>
                <span className="font-mono font-bold text-purple-600 dark:text-purple-400">
                  {gameHighScores.logicVisualizer || 0} pts
                </span>
              </li>
              <li className="flex items-center justify-between py-2.5">
                <span className="text-slate-600 dark:text-slate-300">Output Predictor</span>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                  {gameHighScores.outputPredictor || 0} pts ({gameBestPct?.outputPredictor || 0}%)
                </span>
              </li>
              <li className="flex items-center justify-between py-2.5">
                <span className="text-slate-600 dark:text-slate-300">Code Quiz Blitz</span>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                  {gameHighScores.quiz} pts
                </span>
              </li>
              <li className="flex items-center justify-between py-2.5">
                <span className="text-slate-600 dark:text-slate-300">Bug Buster</span>
                <span className="font-mono font-bold text-purple-600 dark:text-purple-400">
                  {gameHighScores.bugBuster} pts
                </span>
              </li>
              <li className="flex items-center justify-between py-2.5">
                <span className="text-slate-600 dark:text-slate-300">Syntax Match</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {gameHighScores.syntaxMatch} pts
                </span>
              </li>
            </ul>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Terminal className="h-3.5 w-3.5" />
              {playgroundRuns} playground {playgroundRuns === 1 ? 'run' : 'runs'} recorded
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
              <Award className="h-5 w-5 text-purple-500" />
              Badges
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-3 transition-all ${
                    badge.unlocked
                      ? 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70'
                      : 'border-dashed border-slate-200 opacity-50 dark:border-slate-800'
                  }`}
                >
                  <span
                    className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase ${badge.accent}`}
                  >
                    {badge.unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                  <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                    {badge.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{badge.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Completion Certificate Generator */}
      <CertificateGenerator
        completedLessons={completedLessons}
        studentName={studentName}
        onNameChange={setStudentName}
      />

      {/* Recent Activity */}
      <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Recent Activity
        </h3>
        <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {activityLog.slice(0, 6).map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{item.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.detail}</p>
              </div>
              {item.xp > 0 && (
                <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  +{item.xp} XP
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
