import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  Copy,
  Info,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { PLAYGROUND_TEMPLATES } from '../data/playgroundTemplates';
import { simulateCode } from '../utils/codeRunner';
import { useProgress } from '../context/ProgressContext';

const LANG_ORDER = ['html', 'css', 'javascript', 'python', 'java', 'c', 'cpp'];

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
          post('error', err && err.message ? err.name + ': ' + err.message : String(err));
        } finally {
          post('done', '');
        }
      })();
    </script>
  </body>
</html>`;
}

export default function Playground() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = LANG_ORDER.includes(searchParams.get('lang'))
    ? searchParams.get('lang')
    : 'html';

  const [activeLang, setActiveLang] = useState(initial);
  const [codeByLang, setCodeByLang] = useState(() =>
    Object.fromEntries(LANG_ORDER.map((k) => [k, PLAYGROUND_TEMPLATES[k].starter]))
  );
  const [consoleResult, setConsoleResult] = useState(null);
  const [jsLogs, setJsLogs] = useState([]);
  const [jsSandbox, setJsSandbox] = useState({ runId: 0, srcDoc: '' });
  const jsStartRef = useRef(0);
  const [runPulse, setRunPulse] = useState(false);
  const [copied, setCopied] = useState(false);

  const { recordPlaygroundRun } = useProgress();
  const template = PLAYGROUND_TEMPLATES[activeLang];
  const code = codeByLang[activeLang];

  useEffect(() => {
    const onMessage = (event) => {
      const data = event.data;
      if (!data || data.source !== 'stdcodeway-js') return;
      if (data.runId !== jsSandbox.runId) return;

      if (data.kind === 'done') {
        const elapsedMs = Math.max(1, Math.round(performance.now() - jsStartRef.current));
        setConsoleResult({ ok: true, elapsedMs, output: '' });
        return;
      }

      setJsLogs((prev) => [...prev, { kind: data.kind, text: data.text }]);
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [jsSandbox.runId]);

  const handleLangChange = (langKey) => {
    setActiveLang(langKey);
    setSearchParams({ lang: langKey });
    setConsoleResult(null);
    setJsLogs([]);
  };

  const handleRun = () => {
    recordPlaygroundRun(template.label);
    setRunPulse(true);
    setTimeout(() => setRunPulse(false), 350);

    if (template.mode === 'simulator') {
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
    setCodeByLang((prev) => ({
      ...prev,
      [activeLang]: template.starter,
    }));
    setConsoleResult(null);
    setJsLogs([]);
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
    if (template.mode !== 'web') return '';
    if (activeLang === 'html') {
      return `<!doctype html><html><head><style>${template.companionCss}</style></head><body>${code}</body></html>`;
    }
    return `<!doctype html><html><head><style>${code}</style></head><body>${template.companionHtml}</body></html>`;
  }, [activeLang, code, template]);

  const modeLabel =
    template.mode === 'web'
      ? 'Live Sandboxed Browser Preview'
      : template.mode === 'js-live'
        ? 'Live Sandboxed JS Console'
        : 'Safe Client-Side Simulator';

  const outputHeading =
    template.mode === 'web'
      ? 'Live Preview'
      : template.mode === 'js-live'
        ? 'Live JavaScript Console'
        : 'Simulated Console Output';

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Code Playground
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            Write, tweak, and experiment in 7 languages right in your browser. HTML, CSS &amp; JavaScript run live!
          </p>
        </div>

        {/* Mode Badge */}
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
            {template.mode === 'web' ? 'Refresh Preview' : 'Run Code'}
          </button>
        </div>
      </div>

      {/* Hint bar */}
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{template.hint}</p>

      {/* Split Editor & Output */}
      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Editor Pane */}
        <div className="overflow-hidden rounded-3xl border border-slate-800 bg-[#0F172A] shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="ml-2 font-mono text-xs text-slate-400">{template.filename}</span>
            </div>
            <span className="text-[11px] font-medium text-slate-500">Editable</span>
          </div>
          <textarea
            aria-label={`${template.label} code editor`}
            value={code}
            onChange={(e) =>
              setCodeByLang((prev) => ({
                ...prev,
                [activeLang]: e.target.value,
              }))
            }
            spellCheck={false}
            className="code-input custom-scroll h-[380px] w-full resize-none bg-transparent p-5 text-sm leading-relaxed text-slate-100 focus:outline-none"
          />
        </div>

        {/* Output / Preview Pane */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/90">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Terminal className="h-4 w-4 text-emerald-500" />
              {outputHeading}
            </span>
            {consoleResult && template.mode !== 'web' && (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                Ran in {consoleResult.elapsedMs}ms
              </span>
            )}
          </div>

          {template.mode === 'web' ? (
            <iframe
              title={`${template.label} live preview`}
              srcDoc={previewDoc}
              sandbox="allow-scripts"
              className="h-[380px] w-full border-0 bg-white"
            />
          ) : template.mode === 'js-live' ? (
            <div className="custom-scroll h-[380px] overflow-auto bg-[#0B1120] p-5 font-mono text-sm leading-relaxed">
              {jsSandbox.runId === 0 ? (
                <p className="text-slate-500">
                  Press <strong className="text-emerald-400">Run Code</strong> to execute your
                  JavaScript live in a sandboxed browser console.
                </p>
              ) : jsLogs.length === 0 && consoleResult ? (
                <p className="text-slate-400">
                  (Finished with no console output — add a <span className="text-emerald-300">console.log(...)</span> call!)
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
              {jsSandbox.runId > 0 && (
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
            <div className="custom-scroll h-[380px] overflow-auto bg-[#0B1120] p-5 font-mono text-sm leading-relaxed text-emerald-300">
              {consoleResult ? (
                <pre className="whitespace-pre-wrap">{consoleResult.output}</pre>
              ) : (
                <p className="text-slate-500">
                  Press <strong className="text-emerald-400">Run Code</strong> to see simulated
                  output here and earn playground XP.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
