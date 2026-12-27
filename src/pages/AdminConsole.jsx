import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, TOTAL_LESSONS } from '../data/languages';
import { TOTAL_LESSONS as MODULAR_LESSONS } from '../data/lessons';
import { getSecurityTelemetrySnapshot } from '../utils/security';

const HARDENING_CHECKS = [
  { label: 'Strict Auth & Fail-Closed Admin Guard', status: 'Enforced' },
  { label: 'Firestore Least-Privilege Owner Rules', status: 'Authored (firestore.rules)' },
  { label: 'Input Sanitization & Payload Clamping', status: 'Active across editors & storage' },
  { label: 'Sliding-Window Rate Limiters', status: '5 limiters active' },
  { label: 'HTTP Security Headers (CSP, HSTS, COOP)', status: 'Configured in vercel.json' },
  { label: 'CORS Allowlist Policy (/api/*)', status: 'Origin-restricted' },
];

export default function AdminConsole() {
  const { user, isConfigured } = useAuth();
  const [snapshot, setSnapshot] = useState(() => getSecurityTelemetrySnapshot());

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <Lock className="h-3.5 w-3.5" />
            Authorized Admin Session
          </span>
          <h1 className="font-editorial mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl dark:text-white">
            Archive Operations Console
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Signed in as <span className="font-mono font-semibold">{user?.email}</span> • Firebase:{' '}
            {isConfigured ? 'Configured' : 'Local / Guest Mode'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSnapshot(getSecurityTelemetrySnapshot())}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-sm transition hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Telemetry
        </button>
      </div>

      {/* Summary metrics */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Archive Volumes
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            {LANGUAGES.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {TOTAL_LESSONS} course + {MODULAR_LESSONS} lab lessons
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Diagnostic Checks
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-sky-600 dark:text-sky-400">
            {snapshot.diagnostics.totalRuns}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Last scan: {snapshot.diagnostics.lastEngineMs} ms
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Suggestions / Applied
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {snapshot.diagnostics.fixesSuggested} / {snapshot.diagnostics.fixesApplied}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Non-blocking idle analyzer
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Allowed Origins
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-purple-600 dark:text-purple-400">
            {snapshot.allowedOrigins.length}
          </p>
          <p className="mt-1 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {snapshot.allowedOrigins[0] || 'same-origin'}
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Hardening Checklist */}
        <section className="glass-panel rounded-3xl p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            Security Posture
          </h2>
          <ul className="mt-4 space-y-2.5">
            {HARDENING_CHECKS.map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white/60 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/60"
              >
                <span className="inline-flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  {item.label}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Rate Limiters */}
        <section className="glass-panel rounded-3xl p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <Activity className="h-5 w-5 text-sky-500" />
            Active Rate Limiters
          </h2>
          <div className="mt-4 space-y-2.5">
            {snapshot.rateLimiters.map((limiter) => (
              <div
                key={limiter.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white/60 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-sky-500" />
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {limiter.name}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                  {limiter.activeInWindow}/{limiter.maxRequests} per {Math.round(limiter.windowMs / 1000)}s
                  {limiter.blockedCount > 0 ? ` • ${limiter.blockedCount} blocked` : ''}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
