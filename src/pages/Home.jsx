import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  Play,
  Sparkles,
  SquareTerminal,
  Terminal,
  Trophy,
} from 'lucide-react';
import HeroIllustration from '../components/HeroIllustration';
import LanguageCard from '../components/LanguageCard';
import { LANGUAGES, TOTAL_LESSONS } from '../data/languages';
import { useProgress } from '../context/ProgressContext';

const FEATURES = [
  {
    to: '/courses',
    title: 'Bite-Sized Lessons',
    description:
      'Clear explanations and copy-ready examples across 9 tracks — including Linux & Windows commands.',
    cta: 'Explore courses',
    icon: BookOpen,
    iconStyle: 'bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400',
    ctaStyle: 'text-blue-600 dark:text-blue-400',
  },
  {
    to: '/playground',
    title: 'Strict Playground',
    description:
      'Run HTML, CSS, JS, Python, Java, C, and C++ with strict line checks, animated error blasts & AI hints.',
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
      {/* Hero Section */}
      <section className="hero-surface-light relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                Built for curious students
              </p>

              <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                Learn to Code by Playing
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Master Java, Python, C, C++, JavaScript, HTML, CSS, Linux, and Windows commands
                through interactive lessons, dual AI-assisted terminals, a strict playground, and
                fast coding mini-games.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  id="start-learning-btn"
                  to="/courses"
                  className="group inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/30 sm:text-base dark:bg-blue-500 dark:hover:bg-blue-400"
                >
                  <span>Start Learning</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <Link
                  id="hero-playground-btn"
                  to="/playground"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300/90 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-400/70 hover:text-purple-600 sm:text-base dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:border-purple-400/60 dark:hover:text-purple-300"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Try Playground</span>
                </Link>
              </div>

              {/* Quick Compact Stats */}
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-slate-200/80 pt-6 text-sm dark:border-slate-800">
                <div>
                  <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {LANGUAGES.length}
                  </span>
                  <span className="ml-1.5 text-slate-600 dark:text-slate-400">Tracks</span>
                </div>
                <div>
                  <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {TOTAL_LESSONS}
                  </span>
                  <span className="ml-1.5 text-slate-600 dark:text-slate-400">Lessons</span>
                </div>
                <div>
                  <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    7
                  </span>
                  <span className="ml-1.5 text-slate-600 dark:text-slate-400">Coding Games</span>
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

      {/* Languages Grid Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
              Pick Your Track
            </h2>
            <p className="mt-2 max-w-xl text-base text-slate-600 dark:text-slate-400">
              Start from scratch or sharpen your skills across 9 student programming and terminal tracks.
            </p>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            <span>Browse all courses</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Balanced centered flex grid for all 9 language & OS tracks */}
        <div className="mt-10 flex flex-wrap justify-center gap-6">
          {LANGUAGES.map((lang) => (
            <div
              key={lang.id}
              className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
            >
              <LanguageCard language={lang} />
            </div>
          ))}
        </div>
      </section>

      {/* Learn, Experiment, Play Section */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ to, title, description, cta, icon: Icon, iconStyle, ctaStyle }) => (
            <Link
              key={to}
              to={to}
              className="card-hover group rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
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
