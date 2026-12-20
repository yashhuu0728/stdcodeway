import { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Search,
} from 'lucide-react';

const KIND_STYLES = {
  'HTML Tag': 'bg-sky-500/12 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  'CSS Class': 'bg-violet-500/12 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
  'CSS Property': 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  'OOP Class': 'bg-blue-500/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  Object: 'bg-cyan-500/12 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300',
  Method: 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  Keyword: 'bg-purple-500/12 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
  Header: 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Operator: 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  Variable: 'bg-teal-500/12 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
};

export default function CodeBreakdown({
  items = [],
  templateTitle = '',
  templateSummary = '',
  isCustomLesson = false,
}) {
  const [selectedKind, setSelectedKind] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedToken, setExpandedToken] = useState(items[0]?.token ?? null);
  const [copiedToken, setCopiedToken] = useState(null);

  const kinds = ['All', ...Array.from(new Set(items.map((item) => item.kind)))];
  const effectiveKind = kinds.includes(selectedKind) ? selectedKind : 'All';

  const query = search.trim().toLowerCase();
  const filtered = items.filter((item) => {
    const matchesKind = effectiveKind === 'All' || item.kind === effectiveKind;
    const matchesQuery =
      !query ||
      item.token.toLowerCase().includes(query) ||
      item.kind.toLowerCase().includes(query) ||
      item.explanation.toLowerCase().includes(query);
    return matchesKind && matchesQuery;
  });

  const handleCopySyntax = async (token, syntax) => {
    try {
      await navigator.clipboard.writeText(syntax);
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(null), 1400);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <aside
      id="code-breakdown-panel"
      aria-label="Code Breakdown"
      className="flex h-[420px] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900/95"
    >
      {/* Header */}
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
            <BookOpen className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            Code Breakdown
          </span>
          <span className="rounded-full bg-purple-500/12 px-2 py-0.5 text-[11px] font-bold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
            {items.length} terms
          </span>
        </div>
        {(templateTitle || templateSummary) && (
          <p className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            {templateTitle ? (
              <>
                <strong className="text-slate-700 dark:text-slate-200">{templateTitle}:</strong>{' '}
              </>
            ) : null}
            {templateSummary}
          </p>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="space-y-2 border-b border-slate-100 px-3.5 py-2.5 dark:border-slate-800/80">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            id="breakdown-search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tags, classes, keywords..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:focus:bg-slate-800"
          />
        </div>

        <div className="custom-scroll flex gap-1.5 overflow-x-auto pb-0.5">
          {kinds.map((kind) => {
            const active = kind === effectiveKind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setSelectedKind(kind)}
                className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {kind}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Breakdown List */}
      <div className="custom-scroll flex-1 space-y-2 overflow-y-auto p-3">
        {isCustomLesson && (
          <p className="rounded-xl bg-blue-500/10 px-3 py-2 text-[11px] text-blue-800 dark:text-blue-200">
            Viewing lesson code. Pick a template tier (<strong>Basics</strong>,{' '}
            <strong>Intermediate</strong>, or <strong>Mini-Project</strong>) for its tailored
            breakdown.
          </p>
        )}

        {filtered.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No matching tokens found. Try clearing your filter.
          </p>
        ) : (
          filtered.map((item) => {
            const expanded = expandedToken === item.token;
            const kindCls =
              KIND_STYLES[item.kind] ||
              'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

            return (
              <div
                key={`${item.kind}-${item.token}`}
                className={`rounded-2xl border transition-all duration-150 ${
                  expanded
                    ? 'border-blue-500/45 bg-blue-50/40 dark:border-blue-500/40 dark:bg-blue-500/10'
                    : 'border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedToken(expanded ? null : item.token)}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <code className="truncate font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {item.token}
                      </code>
                      <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${kindCls}`}>
                        {item.kind}
                      </span>
                    </div>
                  </div>
                  {expanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>

                {expanded && (
                  <div className="border-t border-slate-200/60 px-3 pb-3 pt-2 dark:border-slate-800/80">
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.explanation}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-[#0F172A] px-2.5 py-1.5">
                      <code className="truncate font-mono text-[11px] text-emerald-300">
                        {item.syntax}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopySyntax(item.token, item.syntax)}
                        aria-label={`Copy ${item.token} syntax`}
                        className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
                      >
                        {copiedToken === item.token ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
