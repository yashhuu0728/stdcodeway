import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CornerDownLeft,
  Eraser,
  FolderOpen,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Terminal as TerminalIcon,
  Wand2,
} from 'lucide-react';
import {
  createInitialTerminalState,
  executeTerminalCommand,
} from '../utils/terminalEngine';
import { analyzeTerminalInput } from '../utils/terminalAssistant';

const QUICK_COMMANDS = {
  linux: [
    'ls -la',
    'pwd',
    'cat welcome.txt',
    'grep "ERROR" documents/server.log',
    'chmod +x projects/deploy.sh',
    'ip addr',
    'ping -c 3 google.com',
    'ps aux',
    'df -h',
    'help',
  ],
  windows: [
    'dir',
    'dir /w',
    'cd Projects',
    'type welcome.txt',
    'findstr "ERROR" Documents\\network.log',
    'ipconfig /all',
    'ping -n 3 google.com',
    'tracert example.com',
    'tasklist',
    'systeminfo',
    'help',
  ],
};

const ASSISTANT_BADGE = {
  'wrong-os': {
    label: 'Wrong OS Command',
    classes: 'border-amber-500/40 bg-amber-500/10 text-amber-200',
    badge: 'bg-amber-500/20 text-amber-300',
  },
  typo: {
    label: 'Command Typo',
    classes: 'border-rose-500/40 bg-rose-500/10 text-rose-100',
    badge: 'bg-rose-500/20 text-rose-300',
  },
  'invalid-flag': {
    label: 'Invalid Flag',
    classes: 'border-sky-500/40 bg-sky-500/10 text-sky-100',
    badge: 'bg-sky-500/20 text-sky-300',
  },
  syntax: {
    label: 'Syntax Issue',
    classes: 'border-rose-500/40 bg-rose-500/10 text-rose-100',
    badge: 'bg-rose-500/20 text-rose-300',
  },
  lookalike: {
    label: 'Lookalike Char',
    classes: 'border-amber-500/40 bg-amber-500/10 text-amber-100',
    badge: 'bg-amber-500/20 text-amber-300',
  },
};

function makeWelcomeEntry(os) {
  if (os === 'windows') {
    return {
      id: `welcome-win-${Date.now()}`,
      type: 'system',
      text: 'Microsoft Windows [Version 10.0.26100.2033]\n(c) Microsoft Corporation. All rights reserved.\nstdcodeway CMD Simulator — Type "help" for commands. Inline AI Assistant is active!',
    };
  }
  return {
    id: `welcome-linux-${Date.now()}`,
    type: 'system',
    text: 'Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-45-generic x86_64)\nstdcodeway Bash Simulator — Type "help" for commands. Inline AI Assistant is active!',
  };
}

function formatLinuxPrompt(cwd) {
  const display = cwd === '/home/student' ? '~' : cwd.replace(/^\/home\/student\//, '~/');
  return `student@stdcodeway:${display}$`;
}

function formatWindowsPrompt(cwd) {
  return `${cwd}>`;
}

export default function Terminal() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramOs = searchParams.get('os');
  const stateOs = location.state?.os;
  const initialOs =
    stateOs === 'windows' || paramOs === 'windows' ? 'windows' : 'linux';
  const incomingCmd = location.state?.cmd || searchParams.get('cmd') || '';

  const [activeOs, setActiveOs] = useState(initialOs);
  const [sessions, setSessions] = useState(() => ({
    linux: createInitialTerminalState('linux'),
    windows: createInitialTerminalState('windows'),
  }));
  const [logs, setLogs] = useState(() => ({
    linux: [makeWelcomeEntry('linux')],
    windows: [makeWelcomeEntry('windows')],
  }));
  const [input, setInput] = useState(incomingCmd);
  const [historyCursor, setHistoryCursor] = useState(-1);
  const [assistantDismissedFor, setAssistantDismissedFor] = useState('');

  const inputRef = useRef(null);
  const scrollEndRef = useRef(null);

  const currentSession = sessions[activeOs];
  const currentLogs = logs[activeOs];
  const promptText =
    activeOs === 'linux'
      ? formatLinuxPrompt(currentSession.cwd)
      : formatWindowsPrompt(currentSession.cwd);

  // Live inline AI command analysis as the user types
  const assistantHint = useMemo(() => {
    if (!input.trim() || input === assistantDismissedFor) return null;
    return analyzeTerminalInput(input, activeOs);
  }, [input, activeOs, assistantDismissedFor]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [currentLogs.length, assistantHint]);

  // Auto-focus terminal input on mount when arriving with a pre-filled command
  useEffect(() => {
    if (incomingCmd) {
      inputRef.current?.focus();
    }
  }, [incomingCmd]);

  const handleSwitchOs = (os) => {
    setActiveOs(os);
    setSearchParams({ os });
    setHistoryCursor(-1);
    setAssistantDismissedFor('');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const applySuggestion = () => {
    if (!assistantHint?.suggestion) return;
    setInput(assistantHint.suggestion);
    setAssistantDismissedFor('');
    inputRef.current?.focus();
  };

  const runCommand = (rawCmd) => {
    const cmdText = rawCmd ?? input;
    const result = executeTerminalCommand(cmdText, currentSession);

    setSessions((prev) => ({
      ...prev,
      [activeOs]: result.state,
    }));

    if (result.clear) {
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [],
      }));
    } else {
      const entryId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newEntries = [
        {
          id: `${entryId}-cmd`,
          type: 'cmd',
          prompt: promptText,
          text: cmdText,
        },
      ];
      if (result.stdout) {
        newEntries.push({ id: `${entryId}-out`, type: 'stdout', text: result.stdout });
      }
      if (result.stderr) {
        newEntries.push({ id: `${entryId}-err`, type: 'stderr', text: result.stderr });
        const fixHint = analyzeTerminalInput(cmdText, activeOs);
        if (fixHint) {
          newEntries.push({
            id: `${entryId}-ai`,
            type: 'ai-tip',
            hint: fixHint,
          });
        }
      }
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [...prev[activeOs], ...newEntries],
      }));
    }

    setInput('');
    setHistoryCursor(-1);
    setAssistantDismissedFor('');
    setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      if (assistantHint?.suggestion) {
        applySuggestion();
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const hist = currentSession.history;
      if (!hist.length) return;
      const nextIdx = historyCursor === -1 ? hist.length - 1 : Math.max(0, historyCursor - 1);
      setHistoryCursor(nextIdx);
      setInput(hist[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const hist = currentSession.history;
      if (historyCursor === -1) return;
      if (historyCursor >= hist.length - 1) {
        setHistoryCursor(-1);
        setInput('');
      } else {
        const nextIdx = historyCursor + 1;
        setHistoryCursor(nextIdx);
        setInput(hist[nextIdx]);
      }
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setLogs((prev) => ({ ...prev, [activeOs]: [] }));
    }
  };

  const handleClear = () => {
    setLogs((prev) => ({ ...prev, [activeOs]: [] }));
    inputRef.current?.focus();
  };

  const handleReset = () => {
    setSessions((prev) => ({
      ...prev,
      [activeOs]: createInitialTerminalState(activeOs),
    }));
    setLogs((prev) => ({
      ...prev,
      [activeOs]: [makeWelcomeEntry(activeOs)],
    }));
    setInput('');
    setHistoryCursor(-1);
    setAssistantDismissedFor('');
    inputRef.current?.focus();
  };

  const hintTheme = assistantHint
    ? ASSISTANT_BADGE[assistantHint.kind] || ASSISTANT_BADGE.typo
    : null;

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Interactive Terminal Lab
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-400">
            Practice real Linux (Bash) and Windows (CMD) commands in a safe virtual file system —
            with a live inline AI Assistant that catches typos, invalid flags, and wrong-OS commands
            as you type.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/courses?lang=${activeOs}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-400/70"
          >
            <span>Open {activeOs === 'linux' ? 'Linux' : 'Windows'} Course</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* OS Terminal Switcher + Controls */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Choose terminal environment"
          className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <button
            id="terminal-tab-linux"
            type="button"
            role="tab"
            aria-selected={activeOs === 'linux'}
            onClick={() => handleSwitchOs('linux')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
              activeOs === 'linux'
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <TerminalIcon className="h-4 w-4" />
            <span>Linux (Bash)</span>
          </button>
          <button
            id="terminal-tab-windows"
            type="button"
            role="tab"
            aria-selected={activeOs === 'windows'}
            onClick={() => handleSwitchOs('windows')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
              activeOs === 'windows'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            <span>Windows (CMD)</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex dark:text-emerald-300">
            <Bot className="h-3.5 w-3.5" />
            AI Assistant: On
          </span>
          <button
            id="terminal-clear-btn"
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            id="terminal-reset-btn"
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset FS
          </button>
        </div>
      </div>

      {/* Main Terminal Window */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="mt-5 overflow-hidden rounded-3xl border border-slate-800 bg-[#0A0F1D] shadow-2xl shadow-slate-900/25"
      >
        {/* Title Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/95 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <span className="ml-1 font-mono text-xs font-semibold text-slate-300">
              {activeOs === 'linux'
                ? `student@stdcodeway: ${currentSession.cwd} — bash`
                : `Command Prompt — ${currentSession.cwd}`}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="hidden sm:inline">↑↓ History</span>
            <span className="hidden sm:inline">Tab Apply AI Fix</span>
            <span className="hidden sm:inline">Ctrl+L Clear</span>
            <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
              {activeOs === 'linux' ? 'POSIX Virtual FS' : 'NTFS Virtual FS'}
            </span>
          </div>
        </div>

        {/* Output Buffer + Active Prompt */}
        <div className="custom-scroll min-h-[380px] max-h-[540px] overflow-y-auto p-4 font-mono text-xs leading-relaxed sm:p-6 sm:text-sm">
          <div className="space-y-2.5">
            {currentLogs.map((entry) => {
              if (entry.type === 'system') {
                return (
                  <pre
                    key={entry.id}
                    className="whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-300"
                  >
                    {entry.text}
                  </pre>
                );
              }
              if (entry.type === 'cmd') {
                return (
                  <div key={entry.id} className="flex flex-wrap items-baseline gap-x-2 pt-1">
                    <span
                      className={`shrink-0 font-bold ${
                        activeOs === 'linux' ? 'text-emerald-400' : 'text-sky-400'
                      }`}
                    >
                      {entry.prompt}
                    </span>
                    <span className="break-all text-slate-100">{entry.text}</span>
                  </div>
                );
              }
              if (entry.type === 'stderr') {
                return (
                  <pre key={entry.id} className="whitespace-pre-wrap text-rose-400">
                    {entry.text}
                  </pre>
                );
              }
              if (entry.type === 'ai-tip') {
                return (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200"
                  >
                    <div className="flex items-start gap-2">
                      <Bot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>
                        <strong className="text-emerald-300">AI Tip:</strong> {entry.hint.reason}{' '}
                        Try{' '}
                        <code className="rounded bg-slate-900/80 px-1.5 py-0.5 font-bold text-white">
                          {entry.hint.suggestion}
                        </code>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        runCommand(entry.hint.suggestion);
                      }}
                      className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-emerald-500"
                    >
                      Run Fix
                    </button>
                  </div>
                );
              }
              return (
                <pre key={entry.id} className="whitespace-pre-wrap text-slate-200">
                  {entry.text}
                </pre>
              );
            })}
          </div>

          {/* Active Prompt Line */}
          <div className="mt-4 flex flex-wrap items-center gap-x-2">
            <label
              htmlFor="terminal-command-input"
              className={`shrink-0 font-bold select-none ${
                activeOs === 'linux' ? 'text-emerald-400' : 'text-sky-400'
              }`}
            >
              {promptText}
            </label>
            <div className="relative flex min-w-[160px] flex-1 items-center">
              <input
                ref={inputRef}
                id="terminal-command-input"
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setAssistantDismissedFor('');
                }}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder={
                  activeOs === 'linux'
                    ? 'Type a Bash command (e.g. ls -la, try "dir" to test AI Bot)...'
                    : 'Type a CMD command (e.g. dir, try "ls" to test AI Bot)...'
                }
                className="w-full bg-transparent font-mono text-xs text-white placeholder-slate-600 caret-emerald-400 focus:outline-none sm:text-sm"
              />
              <button
                id="terminal-run-btn"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  runCommand(input);
                }}
                aria-label="Run command"
                className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
              >
                <CornerDownLeft className="h-3 w-3" />
                <span className="hidden sm:inline">Run</span>
              </button>
            </div>
          </div>

          {/* LIVE INLINE AI ASSISTANT BOT — Right below the active input line */}
          {assistantHint && hintTheme && (
            <div
              id="terminal-ai-assistant"
              role="status"
              aria-live="polite"
              onClick={(e) => e.stopPropagation()}
              className={`animate-fade-up mt-3 rounded-2xl border p-3.5 text-xs shadow-lg backdrop-blur-sm ${hintTheme.classes}`}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-white">
                      <Bot className="h-4 w-4 text-emerald-400" />
                      AI Command Assistant
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${hintTheme.badge}`}>
                      {hintTheme.label}
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-slate-200">
                    {assistantHint.reason}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-400">Suggested:</span>
                    <code className="rounded-lg border border-emerald-500/30 bg-[#0A0F1D] px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                      {assistantHint.suggestion}
                    </code>
                    {assistantHint.tip && (
                      <span className="hidden items-center gap-1 text-[11px] text-slate-400 md:inline-flex">
                        <Lightbulb className="h-3 w-3 text-amber-400" />
                        {assistantHint.tip}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    id="ai-apply-fix-btn"
                    type="button"
                    onClick={applySuggestion}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>Apply Fix</span>
                    <kbd className="ml-0.5 rounded bg-emerald-700/80 px-1.5 py-0.5 font-mono text-[10px]">
                      Tab
                    </kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAssistantDismissedFor(input)}
                    className="rounded-xl border border-slate-700 px-2.5 py-2 text-[11px] font-semibold text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
                  >
                    Ignore
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Compact Ready State Indicator when input is empty or valid */}
          {!assistantHint && input.trim().length > 0 && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-emerald-400/80">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Syntax looks valid for {activeOs === 'linux' ? 'Linux Bash' : 'Windows CMD'} — press Enter to run.</span>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>
      </div>

      {/* Quick Practice Commands */}
      <div className="mt-6 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-blue-500" />
            Quick Practice Commands ({activeOs === 'linux' ? 'Linux Bash' : 'Windows CMD'})
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any command to load &amp; run immediately
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_COMMANDS[activeOs].map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-400/60 dark:hover:text-blue-300"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
