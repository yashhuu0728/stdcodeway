import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Box,
  Check,
  Copy,
  Info,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import CodeBreakdown from '../components/CodeBreakdown';
import ErrorBlastDiagnostic from '../components/ErrorBlastDiagnostic';
import LiveCodeEditor from '../components/ide/LiveCodeEditor';
import {
  PLAYGROUND_TEMPLATES,
  TEMPLATE_TIERS,
  TIER_LABELS,
} from '../data/playgroundTemplates';
import { simulateCode } from '../utils/codeRunner';
import { validateCodeStrict } from '../utils/strictValidator';
import { buildJsSandboxDoc, buildWebPreviewDoc } from '../utils/webPreview';
import { codeRunRateLimiter, sanitizeCodeInput } from '../utils/security';
import { useProgress } from '../context/ProgressContext';
import { useWorkspace } from '../context/WorkspaceContext';

const LANG_ORDER = ['html', 'css', 'javascript', 'python', 'java', 'c', 'cpp'];

const TIER_STYLES = {
  basics:
    'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 dark:border-emerald-500 dark:bg-emerald-500',
  intermediate:
    'border-purple-600 bg-purple-600 text-white shadow-sm shadow-purple-600/20 dark:border-purple-500 dark:bg-purple-500',
  project:
    'border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/20 dark:border-blue-500 dark:bg-blue-500',
};

export default function Playground() {
  const { workspace, updatePlayground } = useWorkspace();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const incomingState = location.state;
  const incomingLang =
    incomingState?.lang && LANG_ORDER.includes(incomingState.lang)
      ? incomingState.lang
      : null;

  const initialLang =
    incomingLang ||
    (LANG_ORDER.includes(searchParams.get('lang'))
      ? searchParams.get('lang')
      : workspace.playground.activeLang || 'html');

  const [activeLang, setActiveLang] = useState(initialLang);
  const [tierByLang, setTierByLang] = useState(() => ({
    ...Object.fromEntries(LANG_ORDER.map((k) => [k, 'basics'])),
    ...(workspace.playground.tierByLang || {}),
  }));
  const [codeByKey, setCodeByKey] = useState(() => {
    const map = {};
    for (const lang of LANG_ORDER) {
      for (const tier of TEMPLATE_TIERS) {
        const key = `${lang}:${tier}`;
        map[key] =
          typeof workspace.playground.codeByKey?.[key] === 'string'
            ? workspace.playground.codeByKey[key]
            : PLAYGROUND_TEMPLATES[lang].tiers[tier].code;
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
  const [stdinQueue, setStdinQueue] = useState([]);
  const [stdinDraft, setStdinDraft] = useState('');
  const [jsAwaitingPrompt, setJsAwaitingPrompt] = useState(null);
  const stdinInputRef = useRef(null);
  const [runPulse, setRunPulse] = useState(false);
  const [blastSeq, setBlastSeq] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    updatePlayground({ activeLang, tierByLang, codeByKey });
  }, [activeLang, tierByLang, codeByKey, updatePlayground]);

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
          setBlastSeq((n) => n + 1);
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

      if (data.kind === 'stdin-request') {
        try {
          const parsed = JSON.parse(data.text);
          setJsAwaitingPrompt({ prompt: parsed.prompt || 'Enter input:' });
          window.setTimeout(() => stdinInputRef.current?.focus(), 20);
        } catch {
          setJsAwaitingPrompt({ prompt: 'Enter input:' });
        }
        return;
      }

      if (data.kind === 'done') {
        setJsAwaitingPrompt(null);
        const elapsedMs = Math.max(1, Math.round(performance.now() - jsStartRef.current));
        setConsoleResult((prev) =>
          prev && !prev.ok ? prev : { ok: true, exitCode: 0, elapsedMs, output: '', error: null }
        );
        return;
      }

      setJsLogs((prev) => [...prev, { kind: data.kind, text: data.text }]);
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [jsSandbox.runId, codeLines]);

  const handleLangChange = (langKey) => {
    setActiveLang(langKey);
    setSearchParams({ lang: langKey });
    setLoadedLessonTitle('');
    setConsoleResult(null);
    setJsLogs([]);
    setJsAwaitingPrompt(null);
    setStdinQueue([]);
    setStdinDraft('');
  };

  const handleTierChange = (tierKey) => {
    setTierByLang((prev) => ({ ...prev, [activeLang]: tierKey }));
    setLoadedLessonTitle('');
    setConsoleResult(null);
    setJsLogs([]);
    setJsAwaitingPrompt(null);
    setStdinQueue([]);
    setStdinDraft('');
  };

  const executeWithStdin = (nextQueue = []) => {
    const safeCode = sanitizeCodeInput(code);
    const validation = validateCodeStrict(activeLang, safeCode);
    if (!validation.ok) {
      setJsLogs([]);
      setJsSandbox({ runId: 0, srcDoc: '' });
      setJsAwaitingPrompt(null);
      setBlastSeq((n) => n + 1);
      setConsoleResult({
        ok: false,
        exitCode: 1,
        elapsedMs: 1,
        output: '',
        error: validation.error,
      });
      return;
    }

    if (template.mode === 'web') {
      setConsoleResult({ ok: true, exitCode: 0, elapsedMs: 1, output: '', error: null });
    } else if (template.mode === 'simulator') {
      const result = simulateCode(activeLang, safeCode, { stdinQueue: nextQueue });
      if (!result.ok && result.error) setBlastSeq((n) => n + 1);
      setConsoleResult(result);
      if (result.awaitingInput) {
        window.setTimeout(() => stdinInputRef.current?.focus(), 20);
      }
    } else if (template.mode === 'js-live') {
      const nextRunId = jsSandbox.runId + 1;
      jsStartRef.current = performance.now();
      setJsLogs([]);
      setJsAwaitingPrompt(null);
      setConsoleResult(null);
      setJsSandbox({
        runId: nextRunId,
        srcDoc: buildJsSandboxDoc(safeCode, nextRunId, 'stdcodeway-js', nextQueue),
      });
    }
  };

  const handleRun = () => {
    const limit = codeRunRateLimiter.check();
    if (!limit.allowed) {
      setConsoleResult({
        ok: false,
        exitCode: 1,
        elapsedMs: 0,
        output: '',
        error: {
          line: 1,
          column: 1,
          token: '',
          reason: `Rate limit reached — please wait ${limit.retryAfterSec}s before running again.`,
          suggestion: 'Wait briefly and click Run again.',
        },
      });
      return;
    }

    setRunPulse(true);
    setTimeout(() => setRunPulse(false), 350);
    setStdinQueue([]);
    setStdinDraft('');
    setJsAwaitingPrompt(null);

    const safeCode = sanitizeCodeInput(code);
    const validation = validateCodeStrict(activeLang, safeCode);
    if (validation.ok) {
      recordPlaygroundRun(template.label);
    }
    executeWithStdin([]);
  };

  const handleSubmitStdin = (e) => {
    e.preventDefault();
    const nextQueue = [...stdinQueue, stdinDraft];
    setStdinQueue(nextQueue);
    setStdinDraft('');
    setJsAwaitingPrompt(null);
    executeWithStdin(nextQueue);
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
    return buildWebPreviewDoc({
      mode: activeLang === 'css' ? 'css' : 'html',
      htmlCode: code,
      cssCode: code,
      companionCss: activeTierData.companionCss || template.companionCss || '',
      companionHtml: activeTierData.companionHtml || template.companionHtml || '',
      allowCompanionCss: activeLang === 'html',
    });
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
          <Link
            id="pg-visualize-3d-btn"
            to={`/visualizer?lang=${activeLang}`}
            state={{ lang: activeLang, code }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
          >
            <Box className="h-3.5 w-3.5" />
            3D View
          </Link>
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

          <LiveCodeEditor
            id="playground-code-editor"
            language={activeLang}
            languageLabel={template.label}
            value={code}
            heightClass="h-[340px]"
            errorLineOverride={errorLineNum}
            ariaLabel={`${template.label} code editor`}
            onRun={handleRun}
            onChange={(val) => {
              setCodeByKey((prev) => ({
                ...prev,
                [codeKey]: val,
              }));
              if (consoleResult && !consoleResult.ok) {
                setConsoleResult(null);
              }
            }}
          />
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
              Exit 1 • Line {displayedError.line}
            </span>
          ) : consoleResult?.awaitingInput || jsAwaitingPrompt ? (
            <span className="animate-pulse rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              Awaiting stdin…
            </span>
          ) : consoleResult && template.mode !== 'web' ? (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              Exit {consoleResult.exitCode ?? 0} • {consoleResult.elapsedMs}ms
            </span>
          ) : null}
        </div>

        {template.mode === 'web' ? (
          displayedError ? (
            <div className="bg-[#0B1120] p-5">
              <ErrorBlastDiagnostic
                error={displayedError}
                languageLabel={template.label}
                blastKey={`${activeLang}-${blastSeq}-${displayedError.line}-${displayedError.column}-${displayedError.token}`}
              />
            </div>
          ) : (
            <iframe
              title={`${template.label} live preview`}
              srcDoc={previewDoc}
              sandbox="allow-scripts allow-modals"
              className="h-[300px] w-full border-0 bg-white"
            />
          )
        ) : template.mode === 'js-live' ? (
          <div className="custom-scroll min-h-[240px] max-h-[340px] overflow-auto bg-[#0B1120] p-5 font-mono text-sm leading-relaxed">
            {displayedError ? (
              <ErrorBlastDiagnostic
                error={displayedError}
                languageLabel={template.label}
                blastKey={`${activeLang}-${blastSeq}-${displayedError.line}-${displayedError.column}-${displayedError.token}`}
              />
            ) : jsSandbox.runId === 0 ? (
              <p className="text-slate-500">
                Press <strong className="text-emerald-400">Run Code</strong> to validate strictly
                and execute your JavaScript live in a sandboxed browser console.
              </p>
            ) : jsLogs.length === 0 && consoleResult && !jsAwaitingPrompt ? (
              <p className="text-slate-400">
                (Finished with exit code 0 — no console output. Add a{' '}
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
            {jsAwaitingPrompt && (
              <form onSubmit={handleSubmitStdin} className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2">
                <span className="text-xs font-bold text-amber-300">{jsAwaitingPrompt.prompt}</span>
                <input
                  ref={stdinInputRef}
                  type="text"
                  value={stdinDraft}
                  onChange={(e) => setStdinDraft(e.target.value)}
                  placeholder="Type input and press Enter..."
                  className="min-w-[160px] flex-1 bg-transparent font-mono text-xs text-white placeholder-slate-400 focus:outline-none"
                />
                <button type="submit" className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-400">
                  Send
                </button>
              </form>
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
              <ErrorBlastDiagnostic
                error={displayedError}
                languageLabel={template.label}
                blastKey={`${activeLang}-${blastSeq}-${displayedError.line}-${displayedError.column}-${displayedError.token}`}
              />
            ) : consoleResult ? (
              <div className="space-y-3">
                {consoleResult.output && (
                  <pre className="whitespace-pre-wrap">{consoleResult.output}</pre>
                )}
                {consoleResult.warnings?.length > 0 && (
                  <div className="space-y-1 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                    {consoleResult.warnings.map((w, i) => (
                      <p key={i}>⚠ {w}</p>
                    ))}
                  </div>
                )}
                {consoleResult.awaitingInput && (
                  <form onSubmit={handleSubmitStdin} className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/10 px-3 py-2">
                    <span className="text-xs font-bold text-amber-300">
                      stdin ({consoleResult.inputRequest?.targetVar || 'input'}):
                    </span>
                    <input
                      ref={stdinInputRef}
                      type="text"
                      value={stdinDraft}
                      onChange={(e) => setStdinDraft(e.target.value)}
                      placeholder="Type value and press Enter..."
                      className="min-w-[160px] flex-1 bg-transparent font-mono text-xs text-white placeholder-slate-400 focus:outline-none"
                    />
                    <button type="submit" className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-400">
                      Send
                    </button>
                  </form>
                )}
              </div>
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
