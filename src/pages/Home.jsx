import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  Gamepad2,
  Play,
  Sparkles,
  SquareTerminal,
  Terminal,
  Trophy,
} from 'lucide-react';
import HeroIllustration from '../components/HeroIllustration';
import IsometricBookshelf from '../components/archive/IsometricBookshelf';
import { LANGUAGES, TOTAL_LESSONS } from '../data/languages';
import { useProgress } from '../context/ProgressContext';

const SPATIAL_ZONES = [
  {
    zone: 'ZONE 01',
    to: '/courses',
    title: 'Digital Archive & Courses',
    description:
      'Explore the sliding 3D bookshelf across 9 volumes—each with structured Beginner-to-Advanced chapters and quizzes.',
    cta: 'Enter archive',
    icon: BookOpen,
    badge: 'bg-sky-500/12 text-sky-700 border-sky-400/30 dark:text-sky-300',
    ctaStyle: 'text-sky-600 dark:text-sky-400',
  },
  {
    zone: 'ZONE 02',
    to: '/visualizer',
    title: 'Interactive 3D Visualizer',
    description:
      'Watch real code logic animate in 3D perspective—variables, array towers, swap arcs, call stacks, and DOM planes.',
    cta: 'Launch 3D lab',
    icon: Box,
    badge: 'bg-amber-500/12 text-amber-800 border-amber-400/30 dark:text-amber-300',
    ctaStyle: 'text-amber-700 dark:text-amber-400',
  },
  {
    zone: 'ZONE 03',
    to: '/terminal',
    title: 'Terminal & Playground',
    description:
      'Strict OS-isolated shells, browser-grade HTML/CSS previews, visual debugging, and live "Did you mean X?" AI hints.',
    cta: 'Open studio',
    icon: SquareTerminal,
    badge: 'bg-emerald-500/12 text-emerald-700 border-emerald-400/30 dark:text-emerald-300',
    ctaStyle: 'text-emerald-600 dark:text-emerald-400',
  },
];

const FEATURES = [
  {
    to: '/lessons',
    title: 'Hands-On Labs',
    description:
      '25 focused interactive lessons for Java, Python, C, HTML, and CSS with live previews and local progress.',
    cta: 'Open labs',
    icon: BookOpen,
    iconStyle: 'bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400',
    ctaStyle: 'text-blue-600 dark:text-blue-400',
  },
  {
    to: '/playground',
    title: 'Strict Playground',
    description:
      'Run HTML, CSS, JS, Python, Java, C, and C++ with strict line checks, animated error blasts & one-click fixes.',
    cta: 'Open playground',
    icon: Terminal,
    iconStyle: 'bg-purple-500/12 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300',
    ctaStyle: 'text-purple-600 dark:text-purple-400',
  },
  {
    to: '/terminal',
    title: 'Terminal Studio + AI',
    description:
      'Linux-native Bash commands plus a Windows (CMD) studio with C, C++, Java, Python, Node.js, HTML/CSS & AI fixes.',
    cta: 'Launch terminal',
    icon: SquareTerminal,
    iconStyle: 'bg-pink-500/12 text-pink-600 dark:bg-pink-500/20 dark:text-pink-300',
    ctaStyle: 'text-pink-600 dark:text-pink-400',
  },
  {
    to: '/games',
    title: 'Play & Earn XP',
    description:
      'Bust bugs, beat randomized quiz streaks across 540+ questions, and level up your coding profile.',
    cta: 'Play mini-games',
    icon: Gamepad2,
    iconStyle: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
    ctaStyle: 'text-emerald-600 dark:text-emerald-400',
  },
];

export default function Home() {
  const { completedLessons, xp, level } = useProgress();

  return (
    <div className="animate-fade-up">
      {/* Hero Section — Atmospheric Digital Archive */}
      <section className="hero-surface-light relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-20 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/8 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700 dark:bg-sky-500/12 dark:text-sky-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Digital Code Archive • Interactive Studio
              </p>

              <h1 className="font-editorial mt-5 text-4xl font-semibold leading-[1.06] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                Learn to Code{' '}
                <span className="italic font-medium bg-gradient-to-r from-sky-500 via-indigo-400 to-amber-300 bg-clip-text text-transparent">
                  in living space
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Pull any volume from the 3D bookshelf, watch algorithms execute inside the live 3D
                visualizer, and write bug-free code with our real-time AI diagnostic studio.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  id="start-learning-btn"
                  href="#archive-bookshelf"
                  className="group inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 sm:text-base dark:bg-sky-500 dark:text-slate-950 dark:shadow-sky-500/25 dark:hover:bg-sky-400"
                >
                  <span>Browse 3D Shelf</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </a>

                <Link
                  id="hero-visualizer-btn"
                  to="/visualizer"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300/90 bg-white/80 px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/70 hover:text-amber-700 sm:text-base dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:border-amber-400/60 dark:hover:text-amber-300"
                >
                  <Box className="h-4 w-4" />
                  <span>3D Visualizer</span>
                </Link>

                <Link
                  id="hero-playground-btn"
                  to="/playground"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300/70 bg-white/60 px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-purple-400/60 hover:text-purple-600 dark:border-slate-800 dark:bg-slate-900/55 dark:text-slate-300 dark:hover:text-purple-300"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Playground</span>
                </Link>
              </div>

              {/* Compact Stats */}
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-slate-200/80 pt-6 text-sm dark:border-slate-800/90">
                <div>
                  <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {LANGUAGES.length}
                  </span>
                  <span className="ml-1.5 text-slate-600 dark:text-slate-400">Volumes</span>
                </div>
                <div>
                  <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {TOTAL_LESSONS}
                  </span>
                  <span className="ml-1.5 text-slate-600 dark:text-slate-400">Chapters</span>
                </div>
                <div>
                  <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    3
                  </span>
                  <span className="ml-1.5 text-slate-600 dark:text-slate-400">Spatial Zones</span>
                </div>
                <Link
                  to="/progress"
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  <Trophy className="h-4 w-4" />
                  <span>
                    {completedLessons.length}/{TOTAL_LESSONS} done • Lvl {level} ({xp} XP)
                  </span>
                </Link>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* Spatial Multi-Section Workspace Hub */}
      <section className="mx-auto max-w-6xl px-4 pb-6 pt-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {SPATIAL_ZONES.map(({ zone, to, title, description, cta, icon: Icon, badge, ctaStyle }) => (
            <Link
              key={zone}
              to={to}
              className="card-hover glass-panel group flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] ${badge}`}
                  >
                    {zone}
                  </span>
                  <Icon className={`h-5 w-5 ${ctaStyle}`} />
                </div>
                <h2 className="font-editorial mt-4 text-2xl font-semibold text-slate-900 dark:text-white">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {description}
                </p>
              </div>
              <span className={`mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${ctaStyle}`}>
                {cta}
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Isometric 3D Bookshelf Section */}
      <section
        id="archive-bookshelf"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">
              Archive Index • Slide &amp; Select
            </p>
            <h2 className="font-editorial mt-1.5 text-3xl font-semibold text-slate-900 sm:text-4xl dark:text-white">
              The Isometric{' '}
              <span className="italic font-medium text-slate-500 dark:text-slate-400">
                Bookshelf
              </span>
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Click any volume to pull it forward and reveal its complete syllabus, progress, and
              direct studio launch links.
            </p>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 transition-colors hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
          >
            <span>Open full catalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          <IsometricBookshelf />
        </div>
      </section>

      {/* Learn, Experiment, Play Section */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ to, title, description, cta, icon: Icon, iconStyle, ctaStyle }) => (
            <Link
              key={to}
              to={to}
              className="card-hover glass-panel group rounded-3xl p-7"
            >
              <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${iconStyle}`}>
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {description}
              </p>
              <span className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold ${ctaStyle}`}>
                {cta}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
