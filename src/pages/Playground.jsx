import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  Copy,
  Info,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import CodeBreakdown from '../components/CodeBreakdown';
import {
  PLAYGROUND_TEMPLATES,
  TEMPLATE_TIERS,
  TIER_LABELS,
} from '../data/playgroundTemplates';
import { simulateCode } from '../utils/codeRunner';
import { validateCodeStrict } from '../utils/strictValidator';
import { useProgress } from '../context/ProgressContext';

const LANG_ORDER = ['html', 'css', 'javascript', 'python', 'java', 'c', 'cpp'];

const TIER_STYLES = {
  basics:
    'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 dark:border-emerald-500 dark:bg-emerald-500',
  intermediate:
    'border-purple-600 bg-purple-600 text-white shadow-sm shadow-purple-600/20 dark:border-purple-500 dark:bg-purple-500',
  project:
    'border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/20 dark:border-blue-500 dark:bg-blue-500',
};

function buildJsSandboxDoc(userCode, runId) {
  const safeCode = userCode.replace(/<\/script>/gi, '<\\/script>');
  return `<!doctype html>
<html>
  <body>
    <script>
      (function () {
        const runId = ${runId};
        const formatArg = (val) => {
          if (typeof val === 'string') return val;
          if (val === undefined) return 'undefined';
          if (val === null) return 'null';
          if (typeof val === 'object') {
            try { return JSON.stringify(val); } catch { return String(val); }
          }
          return String(val);
        };
        const post = (kind, text) => {
          parent.postMessage({ source: 'stdcodeway-js', runId, kind, text }, '*');
        };
        console.log = (...args) => post('log', args.map(formatArg).join(' '));
        console.warn = (...args) => post('warn', args.map(formatArg).join(' '));
        console.error = (...args) => post('error', args.map(formatArg).join(' '));
        try {
          ${safeCode}
        } catch (err) {
          post('runtime-error', JSON.stringify({
            name: err && err.name ? err.name : 'RuntimeError',
            message: err && err.message ? err.message : String(err),
            stack: err && err.stack ? err.stack : '',
          }));
        } finally {
          post('done', '');
        }
      })();
    </script>
  </body>
</html>`;
}

function ErrorDiagnosticCard({ error, languageLabel }) {
  if (!error) return null;
  const codeLine = error.codeLine ?? '';
  const colIdx = Math.max(0, (error.column || 1) - 1);
  const tokLen = Math.max(1, error.token ? error.token.length : 1);

  const beforeTok = codeLine.slice(0, colIdx);
  const tokSlice = codeLine.slice(colIdx, colIdx + tokLen) || error.token || ' ';
  const afterTok = codeLine.slice(colIdx + tokSlice.length);
  const caretPad = ' '.repeat(colIdx);
  const caretMarks = '^'.repeat(Math.max(1, tokSlice.length));

  return (
    <div
      id="playground-error-panel"
      role="alert"
      className="rounded-2xl border border-rose-500/40 bg-rose-950/35 p-4 text-left font-sans text-rose-100 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/20 text-rose-300">
            <ShieldAlert className="h-4 w-4" />
          </span>
          <span className="font-display text-sm font-extrabold text-rose-200">
            Execution Halted — {error.kind || 'SyntaxError'}
          </span>
        </div>
        <span className="rounded-full border border-rose-400/30 bg-rose-500/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-200">
          Line {error.line}, Col {error.column} • {languageLabel}
        </span>
      </div>

      <p className="mt-3 text-sm font-medium text-white">{error.message}</p>

      {/* Highlighted source line + caret pointer */}
      <div className="mt-3 overflow-x-auto rounded-xl border border-rose-500/30 bg-[#0A0F1D] p-3 font-mono text-xs leading-relaxed sm:text-sm">
        <div className="flex">
          <span className="mr-3 select-none border-r border-slate-700 pr-3 text-rose-400/90">
            {String(error.line).padStart(2, ' ')}
          </span>
          <div className="whitespace-pre text-slate-200">
            <span>{beforeTok}</span>
            <mark className="rounded bg-rose-500/40 px-0.5 font-bold text-rose-100 ring-1 ring-rose-400/80">
              {tokSlice}
            </mark>
            <span>{afterTok}</span>
          </div>
        </div>
        <div className="flex">
          <span className="mr-3 select-none border-r border-transparent pr-3 text-transparent">
            {String(error.line).padStart(2, ' ')}
          </span>
          <span className="whitespace-pre font-bold text-rose-400">
            {caretPad}
            {caretMarks}
          </span>
        </div>
      </div>

      {error.hint && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p>
            <strong className="font-bold text-amber-200">How to fix: </strong>
            {error.hint}
          </p>
        </div>
      )}
    </div>
  );
}

export default function Playground() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const incomingState = location.state;
  const incomingLang =
    incomingState?.lang && LANG_ORDER.includes(incomingState.lang)
      ? incomingState.lang
      : null;

  const initialLang =
    incomingLang ||
    (LANG_ORDER.includes(searchParams.get('lang')) ? searchParams.get('lang') : 'html');

  const [activeLang, setActiveLang] = useState(initialLang);
  const [tierByLang, setTierByLang] = useState(() =>
    Object.fromEntries(LANG_ORDER.map((k) => [k, 'basics']))
  );
  const [codeByKey, setCodeByKey] = useState(() => {
    const map = {};
    for (const lang of LANG_ORDER) {
      for (const tier of TEMPLATE_TIERS) {
        map[`${lang}:${tier}`] = PLAYGROUND_TEMPLATES[lang].tiers[tier].code;
      }
    }
    if (incomingLang && typeof incomingState?.code === 'string') {
      map[`${incomingLang}:basics`] = incomingState.code;
    }
    return map;
  });
  const [loadedLessonTitle, setLoadedLessonTitle] = useState(
    incomingLang && incomingState?.lessonTitle ? incomingState.lessonTitle : ''
  );
  const [consoleResult, setConsoleResult] = useState(null);
  const [jsLogs, setJsLogs] = useState([]);
  const [jsSandbox, setJsSandbox] = useState({ runId: 0, srcDoc: '' });
  const jsStartRef = useRef(0);
  const [runPulse, setRunPulse] = useState(false);
  const [copied, setCopied] = useState(false);

  const gutterRef = useRef(null);
  const textareaRef = useRef(null);
  const highlightRef = useRef(null);

  const { recordPlaygroundRun } = useProgress();
  const template = PLAYGROUND_TEMPLATES[activeLang];
  const activeTier = tierByLang[activeLang] || 'basics';
  const activeTierData = template.tiers[activeTier];
  const codeKey = `${activeLang}:${activeTier}`;
  const code = codeByKey[codeKey] ?? activeTierData.code;
  const codeLines = useMemo(() => code.replace(/\r\n/g, '\n').split('\n'), [code]);

  // Strict live validation for HTML/CSS preview halting; also provides live error indicator for all languages
  const liveValidation = useMemo(
    () => validateCodeStrict(activeLang, code),
    [activeLang, code]
  );

  // Active displayed error (explicit run error OR live HTML/CSS error)
  const displayedError = useMemo(() => {
    if (template.mode === 'web') {
      return liveValidation.ok ? null : liveValidation.error;
    }
    if (consoleResult && !consoleResult.ok && consoleResult.error) {
      return consoleResult.error;
    }
    return null;
  }, [template.mode, liveValidation, consoleResult]);

  useEffect(() => {
    const onMessage = (event) => {
      const data = event.data;
      if (!data || data.source !== 'stdcodeway-js') return;
      if (data.runId !== jsSandbox.runId) return;

      if (data.kind === 'runtime-error') {
        try {
          const parsed = JSON.parse(data.text);
          const stackMatch = (parsed.stack || '').match(/about:srcdoc:(\d+):(\d+)/);
          const line = stackMatch ? Math.max(1, Number(stackMatch[1]) - 19) : 1;
          const col = stackMatch ? Math.max(1, Number(stackMatch[2])) : 1;
          const codeLine = codeLines[line - 1] || '';
          const tok = codeLine.trim().split(/\s+/)[0] || '';
          setConsoleResult({
            ok: false,
            elapsedMs: Math.max(1, Math.round(performance.now() - jsStartRef.current)),
            output: '',
            error: {
              line,
              column: col,
              token: tok,
              codeLine,
              kind: parsed.name || 'RuntimeError',
              message: parsed.message,
              hint: 'Check variable spelling, null/undefined access, and function arguments on this line.',
            },
          });
        } catch {
          setJsLogs((prev) => [...prev, { kind: 'error', text: data.text }]);
        }
        return;
      }

      if (data.kind === 'done') {
        const elapsedMs = Math.max(1, Math.round(performance.now() - jsStartRef.current));
        setConsoleResult((prev) =>
          prev && !prev.ok ? prev : { ok: true, elapsedMs, output: '', error: null }
        );
        return;
      }

      setJsLogs((prev) => [...prev, { kind: data.kind, text: data.text }]);
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [jsSandbox.runId, codeLines]);

  const syncScroll = () => {
    const top = textareaRef.current?.scrollTop || 0;
    const left = textareaRef.current?.scrollLeft || 0;
    if (gutterRef.current) gutterRef.current.scrollTop = top;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = top;
      highlightRef.current.scrollLeft = left;
    }
  };

  const handleLangChange = (langKey) => {
    setActiveLang(langKey);
    setSearchParams({ lang: langKey });
    setLoadedLessonTitle('');
    setConsoleResult(null);
    setJsLogs([]);
  };

  const handleTierChange = (tierKey) => {
    setTierByLang((prev) => ({ ...prev, [activeLang]: tierKey }));
    setLoadedLessonTitle('');
    setConsoleResult(null);
    setJsLogs([]);
  };

  const handleRun = () => {
    setRunPulse(true);
    setTimeout(() => setRunPulse(false), 350);

    // Strictly validate BEFORE executing or recording a successful run
    const validation = validateCodeStrict(activeLang, code);
    if (!validation.ok) {
      setJsLogs([]);
      setJsSandbox({ runId: 0, srcDoc: '' });
      setConsoleResult({
        ok: false,
        elapsedMs: 1,
        output: '',
        error: validation.error,
      });
      return;
    }

    recordPlaygroundRun(template.label);

    if (template.mode === 'web') {
      setConsoleResult({ ok: true, elapsedMs: 1, output: '', error: null });
    } else if (template.mode === 'simulator') {
      const result = simulateCode(activeLang, code);
      setConsoleResult(result);
    } else if (template.mode === 'js-live') {
      const nextRunId = jsSandbox.runId + 1;
      jsStartRef.current = performance.now();
      setJsLogs([]);
      setConsoleResult(null);
      setJsSandbox({
        runId: nextRunId,
        srcDoc: buildJsSandboxDoc(code, nextRunId),
      });
    }
  };

  const handleReset = () => {
    setCodeByKey((prev) => ({
      ...prev,
      [codeKey]: activeTierData.code,
    }));
    setLoadedLessonTitle('');
    setConsoleResult(null);
    setJsLogs([]);
    setJsSandbox({ runId: 0, srcDoc: '' });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const previewDoc = useMemo(() => {
    if (template.mode !== 'web' || !liveValidation.ok) return '';
    if (activeLang === 'html') {
      const css = activeTierData.companionCss || template.companionCss || '';
      return `<!doctype html><html><head><style>${css}</style></head><body>${code}</body></html>`;
    }
    const html = activeTierData.companionHtml || template.companionHtml || '';
    return `<!doctype html><html><head><style>${code}</style></head><body>${html}</body></html>`;
  }, [activeLang, activeTierData, code, template, liveValidation.ok]);

  const modeLabel =
    template.mode === 'web'
      ? 'Strict Validation + Live Preview'
      : template.mode === 'js-live'
        ? 'Strict Validation + Live JS Sandbox'
        : 'Strict Validator + Safe Simulator';

  const outputHeading =
    template.mode === 'web'
      ? 'Live Preview'
      : template.mode === 'js-live'
        ? 'Live JavaScript Console'
        : 'Simulated Console Output';

  const breakdownItems = activeTierData.breakdown || [];
  const errorLineNum = displayedError?.line || null;

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Code Playground
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            Explore Basics, Intermediate, and Mini-Project templates in 7 languages with strict
            line-by-line syntax &amp; typo validation — zero silent auto-corrections.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Info className="h-3.5 w-3.5 text-blue-500" />
          {modeLabel}
        </span>
      </div>

      {/* Language Switcher + Actions */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {LANG_ORDER.map((langKey) => {
            const active = langKey === activeLang;
            return (
              <button
                key={langKey}
                id={`pg-tab-${langKey}`}
                type="button"
                onClick={() => handleLangChange(langKey)}
                className={`rounded-2xl border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'border-purple-600 bg-purple-600 text-white shadow-md shadow-purple-600/20 dark:border-purple-500 dark:bg-purple-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-purple-400/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {PLAYGROUND_TEMPLATES[langKey].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
          <button
            id="run-code-btn"
            type="button"
            onClick={handleRun}
            className={`inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-500 ${
              runPulse ? 'scale-95' : ''
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {template.mode === 'web' ? 'Validate & Preview' : 'Run Code'}
          </button>
        </div>
      </div>

      {/* Tiered Template Selector */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Template tier">
          <span className="mr-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Template:
          </span>
          {TEMPLATE_TIERS.map((tierKey) => {
            const active = tierKey === activeTier && !loadedLessonTitle;
            return (
              <button
                key={tierKey}
                id={`pg-tier-${tierKey}`}
                type="button"
                onClick={() => handleTierChange(tierKey)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? TIER_STYLES[tierKey]
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {TIER_LABELS[tierKey]}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          {loadedLessonTitle ? (
            <span
              id="playground-loaded-lesson"
              className="rounded-full bg-purple-500/12 px-2.5 py-0.5 text-[11px] font-bold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300"
            >
              Loaded from lesson: {loadedLessonTitle}
            </span>
          ) : (
            template.hint
          )}
        </p>
      </div>

      {/* Top Row: Line-Numbered Editor with Error Highlight BESIDE Code Breakdown */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Editor Pane */}
        <div className="overflow-hidden rounded-3xl border border-slate-800 bg-[#0F172A] shadow-lg lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="ml-2 font-mono text-xs text-slate-400">{template.filename}</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                {TIER_LABELS[activeTier]}
              </span>
            </div>

            {liveValidation.ok ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                Syntax OK
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                <AlertTriangle className="h-3 w-3" />
                Error L{liveValidation.error.line}
              </span>
            )}
          </div>

          <div className="relative flex h-[372px] bg-[#0F172A]">
            {/* Line Number Gutter */}
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="w-11 shrink-0 select-none overflow-hidden border-r border-slate-800 bg-slate-950/60 py-5 text-right font-mono text-sm leading-relaxed text-slate-600"
            >
              {codeLines.map((_, idx) => {
                const lineNum = idx + 1;
                const isErr = errorLineNum === lineNum;
                return (
                  <div
                    key={lineNum}
                    className={`h-[1.625em] pr-2.5 ${
                      isErr
                        ? 'bg-rose-500/25 font-bold text-rose-300'
                        : ''
                    }`}
                  >
                    {lineNum}
                  </div>
                );
              })}
            </div>

            {/* Editor Wrapper with Synchronized Offending Line Highlight */}
            <div className="relative flex-1 overflow-hidden">
              <div
                ref={highlightRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden py-5 font-mono text-sm leading-relaxed"
              >
                {codeLines.map((_, idx) => {
                  const lineNum = idx + 1;
                  const isErr = errorLineNum === lineNum;
                  return (
                    <div
                      key={lineNum}
                      className={`h-[1.625em] w-full ${
                        isErr
                          ? 'border-l-2 border-rose-400 bg-rose-500/18'
                          : ''
                      }`}
                    />
                  );
                })}
              </div>

              <textarea
                ref={textareaRef}
                id="playground-code-editor"
                aria-label={`${template.label} code editor`}
                value={code}
                wrap="off"
                onScroll={syncScroll}
                onChange={(e) => {
                  const val = e.target.value;
                  setCodeByKey((prev) => ({
                    ...prev,
                    [codeKey]: val,
                  }));
                  if (consoleResult && !consoleResult.ok) {
                    setConsoleResult(null);
                  }
                }}
                spellCheck={false}
                className="code-input custom-scroll relative z-10 h-full w-full resize-none overflow-auto bg-transparent px-4 py-5 text-sm leading-relaxed text-slate-100 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Interactive Code Breakdown Panel */}
        <div className="lg:col-span-5">
          <CodeBreakdown
            key={`${activeLang}-${activeTier}-${loadedLessonTitle ? 'custom' : 'tpl'}`}
            items={breakdownItems}
            templateTitle={loadedLessonTitle || activeTierData.title}
            templateSummary={
              loadedLessonTitle
                ? 'Explore key starter tokens below or pick a template tier.'
                : activeTierData.summary
            }
            isCustomLesson={Boolean(loadedLessonTitle)}
          />
        </div>
      </div>

      {/* Bottom Row: Full-Width Live Preview / Console Output */}
      <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/90">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Terminal
              className={`h-4 w-4 ${displayedError ? 'text-rose-500' : 'text-emerald-500'}`}
            />
            {outputHeading}
          </span>
          {displayedError ? (
            <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
              Halted on Line {displayedError.line}
            </span>
          ) : consoleResult && template.mode !== 'web' ? (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              Ran in {consoleResult.elapsedMs}ms
            </span>
          ) : null}
        </div>

        {template.mode === 'web' ? (
          displayedError ? (
            <div className="bg-[#0B1120] p-5">
              <ErrorDiagnosticCard error={displayedError} languageLabel={template.label} />
            </div>
          ) : (
            <iframe
              title={`${template.label} live preview`}
              srcDoc={previewDoc}
              sandbox="allow-scripts"
              className="h-[300px] w-full border-0 bg-white"
            />
          )
        ) : template.mode === 'js-live' ? (
          <div className="custom-scroll min-h-[240px] max-h-[340px] overflow-auto bg-[#0B1120] p-5 font-mono text-sm leading-relaxed">
            {displayedError ? (
              <ErrorDiagnosticCard error={displayedError} languageLabel={template.label} />
            ) : jsSandbox.runId === 0 ? (
              <p className="text-slate-500">
                Press <strong className="text-emerald-400">Run Code</strong> to validate strictly
                and execute your JavaScript live in a sandboxed browser console.
              </p>
            ) : jsLogs.length === 0 && consoleResult ? (
              <p className="text-slate-400">
                (Finished with no console output — add a{' '}
                <span className="text-emerald-300">console.log(...)</span> call!)
              </p>
            ) : (
              <div className="space-y-1.5">
                {jsLogs.map((entry, idx) => (
                  <div
                    key={idx}
                    className={`whitespace-pre-wrap ${
                      entry.kind === 'error'
                        ? 'text-rose-400'
                        : entry.kind === 'warn'
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    <span className="mr-2 select-none opacity-50">&gt;</span>
                    {entry.text}
                  </div>
                ))}
              </div>
            )}
            {jsSandbox.runId > 0 && !displayedError && (
              <iframe
                key={jsSandbox.runId}
                title="JavaScript execution sandbox"
                srcDoc={jsSandbox.srcDoc}
                sandbox="allow-scripts"
                className="hidden"
              />
            )}
          </div>
        ) : (
          <div className="custom-scroll min-h-[240px] max-h-[340px] overflow-auto bg-[#0B1120] p-5 font-mono text-sm leading-relaxed text-emerald-300">
            {displayedError ? (
              <ErrorDiagnosticCard error={displayedError} languageLabel={template.label} />
            ) : consoleResult ? (
              <pre className="whitespace-pre-wrap">{consoleResult.output}</pre>
            ) : (
              <p className="text-slate-500">
                Press <strong className="text-emerald-400">Run Code</strong> to validate strictly
                and see simulated output here.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
