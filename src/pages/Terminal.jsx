import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Box,
  CheckCircle2,
  Code2,
  Cpu,
  Eraser,
  FolderOpen,
  HardDrive,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Terminal as TerminalIcon,
  Wand2,
} from 'lucide-react';
import ErrorBlastDiagnostic from '../components/ErrorBlastDiagnostic';
import LiveCodeEditor from '../components/ide/LiveCodeEditor';
import TerminalCommandInput from '../components/ide/TerminalCommandInput';
import CodeMemoryVisualizer from '../components/visualizer/CodeMemoryVisualizer';
import CodeSpace3DCanvas from '../components/visualizer/CodeSpace3DCanvas';
import WebDomBoxVisualizer from '../components/visualizer/WebDomBoxVisualizer';
import FsVisualExplorer from '../components/visualizer/FsVisualExplorer';
import { PLAYGROUND_TEMPLATES } from '../data/playgroundTemplates';
import { simulateCode } from '../utils/codeRunner';
import { validateCodeStrict } from '../utils/strictValidator';
import { buildJsSandboxDoc, buildWebPreviewDoc } from '../utils/webPreview';
import {
  createInitialTerminalState,
  executeTerminalCommand,
} from '../utils/terminalEngine';
import { analyzeTerminalInput } from '../utils/terminalAssistant';
import { getGhostSuggestion } from '../utils/ideEngine';
import { traceCodeExecution } from '../utils/codeVisualizer';
import { parseDomTree } from '../utils/webVisualizer';
import { diffFileSystems, flattenDirTree, parsePingAnimation } from '../utils/fsVisualizer';
import { sanitizeTerminalCommand, terminalCmdRateLimiter } from '../utils/security';
import { useWorkspace } from '../context/WorkspaceContext';

const RUNTIME_TABS = [
  { id: 'os', label: 'OS Commands' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JS (Node.js)' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
];

const RUNTIME_FILES = {
  c: 'main.c',
  cpp: 'main.cpp',
  java: 'Main.java',
  python: 'main.py',
  javascript: 'script.js',
  html: 'index.html',
  css: 'styles.css',
};

const EMPTY_RUNTIME_CODE = {
  c: '',
  cpp: '',
  java: '',
  python: '',
  javascript: '',
  html: '',
  css: '',
};

const RUNTIME_PLACEHOLDERS = {
  c: 'Start typing C code from scratch (e.g. #include <stdio.h>)',
  cpp: 'Start typing C++ code from scratch (e.g. #include <iostream>)',
  java: 'Start typing Java code from scratch (e.g. public class Main { ... })',
  python: 'Start typing Python code from scratch (e.g. print("Hello, World!"))',
  javascript: 'Start typing JavaScript code from scratch (e.g. console.log("Hello!"))',
  html: 'Start typing HTML from scratch (e.g. <h1>Hello, World!</h1>)',
  css: 'Start typing CSS from scratch (e.g. body { color: #38bdf8; })',
};

function getRuntimeShellCmd(os, runtime) {
  if (runtime === 'c') {
    return os === 'windows'
      ? 'gcc main.c -o main.exe && main.exe'
      : 'gcc main.c -o main && ./main';
  }
  if (runtime === 'cpp') {
    return os === 'windows'
      ? 'g++ main.cpp -o main.exe && main.exe'
      : 'g++ main.cpp -o main && ./main';
  }
  if (runtime === 'java') return 'javac Main.java && java Main';
  if (runtime === 'python') return os === 'windows' ? 'python main.py' : 'python3 main.py';
  if (runtime === 'javascript') return 'node script.js';
  if (runtime === 'html') {
    return os === 'windows' ? 'start index.html (strict preview)' : 'xdg-open index.html (strict preview)';
  }
  return os === 'windows' ? 'validate styles.css & preview' : 'css-check styles.css && preview';
}

const QUICK_COMMANDS = {
  linux: [
    'ls -la',
    'pwd',
    'cat welcome.txt',
    'grep "ERROR" documents/server.log',
    'chmod +x projects/deploy.sh',
    'ip addr',
    'ping stdcodeway.vercel.app',
    'ping -c 4 google.com',
    'ps aux',
    'df -h',
    'help',
  ],
  windows: [
    'dir',
    'ipconfig /all',
    'ping stdcodeway.vercel.app',
    'ping -n 4 google.com',
    'python Projects\\hello.py',
    'gcc Projects\\main.c -o main.exe',
    'java -version',
    'node -v',
    'pip list',
    'tracert example.com',
    'systeminfo',
    'help',
  ],
};

const ASSISTANT_BADGE = {
  'switch-os': {
    label: 'Windows Tab Only',
    classes: 'border-sky-400/45 bg-sky-500/12 text-sky-100',
    badge: 'bg-sky-500/25 text-sky-200',
  },
  'wrong-os': {
    label: 'Wrong OS Command',
    classes: 'border-amber-400/40 bg-amber-500/10 text-amber-100',
    badge: 'bg-amber-500/20 text-amber-300',
  },
  typo: {
    label: 'Command Typo',
    classes: 'border-rose-400/40 bg-rose-500/10 text-rose-100',
    badge: 'bg-rose-500/20 text-rose-300',
  },
  'invalid-flag': {
    label: 'Invalid Flag',
    classes: 'border-sky-400/40 bg-sky-500/10 text-sky-100',
    badge: 'bg-sky-500/20 text-sky-300',
  },
  syntax: {
    label: 'Syntax Issue',
    classes: 'border-rose-400/40 bg-rose-500/10 text-rose-100',
    badge: 'bg-rose-500/20 text-rose-300',
  },
  lookalike: {
    label: 'Lookalike Char',
    classes: 'border-amber-400/40 bg-amber-500/10 text-amber-100',
    badge: 'bg-amber-500/20 text-amber-300',
  },
};

function makeWelcomeEntry(os) {
  if (os === 'windows') {
    return {
      id: `welcome-win-${Date.now()}`,
      type: 'system',
      text: 'Microsoft Windows [Version 10.0.26100.2033]\nstdcodeway Full-Packaged CMD Studio — CMD commands + pre-loaded C (GCC), C++ (G++), Java (JDK 21), Python 3.12 (pip), Node.js v22 (npm), HTML & CSS!',
    };
  }
  return {
    id: `welcome-linux-${Date.now()}`,
    type: 'system',
    text: 'Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-45-generic x86_64)\nstdcodeway Linux (Bash) — Strictly for Linux-native OS commands (files, permissions, processes, apt & networking).\nNeed C, C++, Java, Python, Node.js, or HTML/CSS? Switch to the Windows (CMD) tab!',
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
  const { workspace, updateTerminal } = useWorkspace();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramOs = searchParams.get('os');
  const stateOs = location.state?.os;
  const savedTerm = workspace.terminal;
  const initialOs =
    stateOs === 'windows' || paramOs === 'windows'
      ? 'windows'
      : stateOs === 'linux' || paramOs === 'linux'
        ? 'linux'
        : savedTerm.activeOs || 'linux';
  const incomingCmd = location.state?.cmd || searchParams.get('cmd') || '';

  const [activeOs, setActiveOs] = useState(initialOs);
  const [activeRuntime, setActiveRuntime] = useState(() => {
    const candidate = savedTerm.activeRuntime || 'os';
    if (initialOs === 'linux' && candidate !== 'os') return 'os';
    return candidate;
  });
  const [sessions, setSessions] = useState(() => ({
    linux: savedTerm.sessions?.linux || createInitialTerminalState('linux'),
    windows: savedTerm.sessions?.windows || createInitialTerminalState('windows'),
  }));
  const [logs, setLogs] = useState(() => ({
    linux: savedTerm.logs?.linux?.length ? savedTerm.logs.linux : [makeWelcomeEntry('linux')],
    windows: savedTerm.logs?.windows?.length ? savedTerm.logs.windows : [makeWelcomeEntry('windows')],
  }));
  const [codeByOs, setCodeByOs] = useState(() => ({
    linux: { ...EMPTY_RUNTIME_CODE, ...(savedTerm.codeByOs?.linux || {}) },
    windows: { ...EMPTY_RUNTIME_CODE, ...(savedTerm.codeByOs?.windows || {}) },
  }));
  const [runtimeError, setRuntimeError] = useState(null);
  const [blastSeq, setBlastSeq] = useState(0);
  const [webPreviewDoc, setWebPreviewDoc] = useState('');
  const [nodeSandbox, setNodeSandbox] = useState({ runId: 0, srcDoc: '' });

  const [input, setInput] = useState(() => incomingCmd || savedTerm.input || '');
  const [historyCursor, setHistoryCursor] = useState(-1);
  const [assistantDismissedFor, setAssistantDismissedFor] = useState('');

  // Live interactive stdin state for scanf / cin >> / input() / Scanner / prompt()
  const [stdinState, setStdinState] = useState(null);
  const [stdinDraft, setStdinDraft] = useState('');

  // Visualizer states (Code Memory Stepper, 3D Space View, DOM/CSS Box Model, FS Explorer & Ping Flow)
  const [vizOpen, setVizOpen] = useState(false);
  const [vizMode, setVizMode] = useState(() => savedTerm.vizMode || '2d');
  const [vizTrace, setVizTrace] = useState(null);
  const [vizStepIndex, setVizStepIndex] = useState(0);
  const [vizPlaying, setVizPlaying] = useState(false);
  const [vizSpeedMs, setVizSpeedMs] = useState(850);
  const [vizRunSeq, setVizRunSeq] = useState(0);
  const [domHighlightLine, setDomHighlightLine] = useState(null);
  const [showFsExplorer, setShowFsExplorer] = useState(true);
  const [fsDiffs, setFsDiffs] = useState({ linux: null, windows: null });
  const [pingVizMap, setPingVizMap] = useState({ linux: null, windows: null });

  const inputRef = useRef(null);
  const stdinInputRef = useRef(null);
  const scrollEndRef = useRef(null);
  const editorTextRef = useRef(null);
  const nodeRunLogsRef = useRef([]);
  const nodeTargetOsRef = useRef(activeOs);
  const nodeStdinQueueRef = useRef([]);

  // Continuously persist Terminal state to IndexedDB + localStorage (no data loss across routes/tabs)
  useEffect(() => {
    updateTerminal((prev) => ({
      ...prev,
      activeOs,
      activeRuntime,
      input,
      codeByOs,
      sessions,
      logs,
      vizMode,
    }));
  }, [activeOs, activeRuntime, input, codeByOs, sessions, logs, vizMode, updateTerminal]);

  const currentSession = sessions[activeOs];
  const currentLogs = logs[activeOs];
  const runtimeCode = codeByOs[activeOs] || EMPTY_RUNTIME_CODE;
  const setRuntimeCode = (updater) => {
    setCodeByOs((prev) => {
      const current = prev[activeOs] || { ...EMPTY_RUNTIME_CODE };
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [activeOs]: next };
    });
  };
  const promptText =
    activeOs === 'linux'
      ? formatLinuxPrompt(currentSession.cwd)
      : formatWindowsPrompt(currentSession.cwd);

  const assistantHint = useMemo(() => {
    if (activeRuntime !== 'os' || !input.trim() || input === assistantDismissedFor) return null;
    const hint = analyzeTerminalInput(input, activeOs);
    if (hint?.kind === 'typo' && !/\s/.test(input.trim())) {
      const prefixMatch = getGhostSuggestion(activeOs, input, input.length);
      if (prefixMatch) return null;
    }
    return hint;
  }, [activeRuntime, input, activeOs, assistantDismissedFor]);

  const activeCode = activeRuntime === 'os' ? '' : runtimeCode[activeRuntime] || '';
  const activeCodeLines = useMemo(
    () => activeCode.replace(/\r\n/g, '\n').split('\n'),
    [activeCode]
  );
  const runtimeValidation = useMemo(() => {
    if (activeRuntime === 'os') return { ok: true, error: null };
    return validateCodeStrict(activeRuntime, activeCode);
  }, [activeRuntime, activeCode]);

  const isWebRuntime = activeRuntime === 'html' || activeRuntime === 'css';
  const activeVizLine = useMemo(() => {
    if (!vizOpen) return null;
    if (activeRuntime === 'html') return domHighlightLine;
    if (!isWebRuntime && vizTrace?.steps?.length) {
      const idx = Math.max(0, Math.min(vizStepIndex, vizTrace.steps.length - 1));
      return vizTrace.steps[idx]?.line || null;
    }
    return null;
  }, [vizOpen, activeRuntime, isWebRuntime, domHighlightLine, vizTrace, vizStepIndex]);

  useEffect(() => {
    if (!vizOpen || !vizPlaying || !vizTrace?.steps?.length) return undefined;
    const total = vizTrace.steps.length;
    if (vizStepIndex >= total - 1) return undefined;
    const timer = window.setTimeout(() => {
      if (vizStepIndex + 1 >= total - 1) {
        setVizStepIndex(total - 1);
        setVizPlaying(false);
      } else {
        setVizStepIndex((prev) => Math.min(total - 1, prev + 1));
      }
    }, vizSpeedMs);
    return () => window.clearTimeout(timer);
  }, [vizOpen, vizPlaying, vizTrace, vizStepIndex, vizSpeedMs, vizRunSeq]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [currentLogs.length, assistantHint, runtimeError, webPreviewDoc]);

  useEffect(() => {
    if (incomingCmd && activeRuntime === 'os') {
      inputRef.current?.focus();
    }
  }, [incomingCmd, activeRuntime]);

  // Listen for sandboxed Node.js execution logs inside Terminal
  useEffect(() => {
    const onMessage = (event) => {
      const data = event.data;
      if (!data || data.source !== 'stdcodeway-term-node') return;
      if (data.runId !== nodeSandbox.runId) return;

      const targetOs = nodeTargetOsRef.current;
      if (data.kind === 'runtime-error') {
        try {
          const parsed = JSON.parse(data.text);
          const stackMatch = (parsed.stack || '').match(/about:srcdoc:(\d+):(\d+)/);
          const line = stackMatch ? Math.max(1, Number(stackMatch[1]) - 19) : 1;
          const col = stackMatch ? Math.max(1, Number(stackMatch[2])) : 1;
          const codeLine = activeCodeLines[line - 1] || '';
          const tok = codeLine.trim().split(/\s+/)[0] || '';
          setBlastSeq((n) => n + 1);
          setRuntimeError({
            line,
            column: col,
            token: tok,
            codeLine,
            kind: parsed.name || 'RuntimeError',
            message: parsed.message,
            hint: 'Verify variable spelling, function arguments, and null/undefined checks on this line.',
          });
        } catch {
          nodeRunLogsRef.current.push(data.text);
        }
        return;
      }

      if (data.kind === 'stdin-request') {
        try {
          const parsed = JSON.parse(data.text);
          setStdinState({
            prompt: parsed.prompt || 'Enter input:',
            targetVar: 'prompt()',
            expectedType: 'string',
            partialOutput: nodeRunLogsRef.current.join('\n'),
            queue: [...nodeStdinQueueRef.current],
            lang: 'javascript',
            os: targetOs,
            isJs: true,
          });
          window.setTimeout(() => stdinInputRef.current?.focus(), 20);
        } catch {
          setStdinState({
            prompt: 'Enter input:',
            targetVar: 'prompt()',
            expectedType: 'string',
            partialOutput: nodeRunLogsRef.current.join('\n'),
            queue: [...nodeStdinQueueRef.current],
            lang: 'javascript',
            os: targetOs,
            isJs: true,
          });
        }
        return;
      }

      if (data.kind === 'done') {
        setStdinState(null);
        const text = nodeRunLogsRef.current.join('\n') || '(Finished with exit code 0 — no console output)';
        setLogs((prev) => ({
          ...prev,
          [targetOs]: [
            ...prev[targetOs],
            { id: `${Date.now()}-node-out`, type: 'stdout', text, exitCode: 0 },
          ],
        }));
        nodeRunLogsRef.current = [];
        return;
      }

      nodeRunLogsRef.current.push(data.text);
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [nodeSandbox.runId, activeCodeLines]);

  const resetVizState = (closePanel = false) => {
    setVizPlaying(false);
    setVizTrace(null);
    setVizStepIndex(0);
    setDomHighlightLine(null);
    if (closePanel) setVizOpen(false);
  };

  const handleSwitchOs = (os) => {
    setActiveOs(os);
    setSearchParams({ os });
    setHistoryCursor(-1);
    setAssistantDismissedFor('');
    setRuntimeError(null);
    setWebPreviewDoc('');
    setStdinState(null);
    setStdinDraft('');
    resetVizState(true);
    if (os === 'linux') {
      setActiveRuntime('os');
      setTimeout(() => inputRef.current?.focus(), 50);
    } else if (activeRuntime === 'os') {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleSwitchRuntime = (rt) => {
    if (activeOs === 'linux' && rt !== 'os') {
      // Strict isolation: programming runtimes live only inside Windows (CMD)
      setActiveOs('windows');
      setSearchParams({ os: 'windows' });
    }
    setActiveRuntime(rt);
    setRuntimeError(null);
    setWebPreviewDoc('');
    setStdinState(null);
    setStdinDraft('');
    resetVizState(true);
    if (rt === 'os') {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setTimeout(() => editorTextRef.current?.focus(), 50);
    }
  };

  const handleVisualize = () => {
    const entryId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    if (!activeCode.trim()) {
      resetVizState(true);
      setWebPreviewDoc('');
      setBlastSeq((n) => n + 1);
      setRuntimeError({
        line: 1,
        column: 1,
        token: '',
        codeLine: '',
        kind: 'EmptyError',
        message: 'The editor is blank.',
        hint: `Write some ${activeRuntimeLabel} code from scratch before visualizing.`,
      });
      return;
    }

    const validation = validateCodeStrict(activeRuntime, activeCode);
    if (!validation.ok) {
      resetVizState(true);
      setWebPreviewDoc('');
      setBlastSeq((n) => n + 1);
      setRuntimeError(validation.error);
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [
          ...prev[activeOs],
          {
            id: `${entryId}-err`,
            type: 'stderr',
            text: `✖ Visualize halted [${validation.error.kind}] on Line ${validation.error.line}, Col ${validation.error.column}: ${validation.error.message}`,
          },
        ],
      }));
      return;
    }

    setRuntimeError(null);
    if (activeRuntime === 'html') {
      setWebPreviewDoc(
        buildWebPreviewDoc({
          mode: 'html',
          htmlCode: activeCode,
          allowCompanionCss: false,
        })
      );
      setVizOpen(true);
      return;
    }
    if (activeRuntime === 'css') {
      const html = PLAYGROUND_TEMPLATES.css.tiers.basics.companionHtml || '';
      setWebPreviewDoc(
        buildWebPreviewDoc({
          mode: 'css',
          cssCode: activeCode,
          companionHtml: html,
        })
      );
      setVizOpen(true);
      return;
    }

    const traced = traceCodeExecution(activeRuntime, activeCode);
    if (!traced.ok) {
      resetVizState(true);
      setBlastSeq((n) => n + 1);
      setRuntimeError(traced.error);
      return;
    }
    setVizTrace(traced);
    setVizStepIndex(0);
    setVizPlaying(false);
    setVizOpen(true);
  };

  const applySuggestion = () => {
    if (!assistantHint) return;
    if (assistantHint.switchOs === 'windows') {
      handleSwitchOs('windows');
      setInput(assistantHint.suggestion || '');
      setAssistantDismissedFor('');
      setTimeout(() => inputRef.current?.focus(), 50);
      return;
    }
    if (!assistantHint.suggestion) return;
    setInput(assistantHint.suggestion);
    setAssistantDismissedFor('');
    inputRef.current?.focus();
  };

  const runCommand = (rawCmd) => {
    const cmdText = sanitizeTerminalCommand(rawCmd ?? input);
    const limit = terminalCmdRateLimiter.check();
    if (!limit.allowed) {
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [
          ...(prev[activeOs] || []),
          {
            id: `rate-${Date.now()}`,
            cmd: cmdText,
            cwd: currentSession.cwd,
            stdout: '',
            stderr: `Rate limit active: please wait ${limit.retryAfterSec}s before sending more commands.`,
          },
        ],
      }));
      return;
    }
    const prevFs = currentSession.fs;
    const result = executeTerminalCommand(cmdText, currentSession);
    const fsDiff = diffFileSystems(prevFs, result.state.fs, activeOs);
    const pingData = parsePingAnimation(cmdText, result.stdout, activeOs);

    setSessions((prev) => ({
      ...prev,
      [activeOs]: result.state,
    }));
    setFsDiffs((prev) => ({
      ...prev,
      [activeOs]: fsDiff.hasChanges ? fsDiff : null,
    }));
    if (pingData) {
      setPingVizMap((prev) => ({
        ...prev,
        [activeOs]: pingData,
      }));
    }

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

  const executeRuntimeWithStdin = (nextQueue = [], logHeader = false) => {
    const shellCmd = getRuntimeShellCmd(activeOs, activeRuntime);
    const entryId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    if (!activeCode.trim()) {
      setWebPreviewDoc('');
      setStdinState(null);
      setBlastSeq((n) => n + 1);
      setRuntimeError({
        line: 1,
        column: 1,
        token: '',
        codeLine: '',
        kind: 'EmptyError',
        message: 'The editor is blank.',
        hint: `Write some ${activeRuntimeLabel} code from scratch before running.`,
      });
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [
          ...prev[activeOs],
          { id: `${entryId}-cmd`, type: 'cmd', prompt: promptText, text: shellCmd },
          {
            id: `${entryId}-err`,
            type: 'stderr',
            exitCode: 1,
            text: `✖ Halted [EmptyError]: The ${activeRuntimeLabel} editor is blank. Write code from scratch before running.`,
          },
        ],
      }));
      return;
    }

    const validation = validateCodeStrict(activeRuntime, activeCode);
    if (!validation.ok) {
      setWebPreviewDoc('');
      setStdinState(null);
      setBlastSeq((n) => n + 1);
      setRuntimeError(validation.error);
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [
          ...prev[activeOs],
          ...(logHeader ? [{ id: `${entryId}-cmd`, type: 'cmd', prompt: promptText, text: shellCmd }] : []),
          {
            id: `${entryId}-err`,
            type: 'stderr',
            exitCode: 1,
            text: `✖ Halted [${validation.error.kind}] on Line ${validation.error.line}, Col ${validation.error.column}: ${validation.error.message}`,
          },
        ],
      }));
      return;
    }

    setRuntimeError(null);
    if (logHeader) {
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [
          ...prev[activeOs],
          { id: `${entryId}-cmd`, type: 'cmd', prompt: promptText, text: shellCmd },
        ],
      }));
    }

    if (activeRuntime === 'html') {
      setStdinState(null);
      setWebPreviewDoc(
        buildWebPreviewDoc({
          mode: 'html',
          htmlCode: activeCode,
          allowCompanionCss: false,
        })
      );
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [
          ...prev[activeOs],
          { id: `${entryId}-out`, type: 'stdout', exitCode: 0, text: '✔ Strict HTML validation passed — full browser preview rendered below.' },
        ],
      }));
      return;
    }

    if (activeRuntime === 'css') {
      setStdinState(null);
      const html = PLAYGROUND_TEMPLATES.css.tiers.basics.companionHtml || '';
      setWebPreviewDoc(
        buildWebPreviewDoc({
          mode: 'css',
          cssCode: activeCode,
          companionHtml: html,
        })
      );
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [
          ...prev[activeOs],
          { id: `${entryId}-out`, type: 'stdout', exitCode: 0, text: '✔ Strict CSS validation passed — styled browser preview rendered below.' },
        ],
      }));
      return;
    }

    setWebPreviewDoc('');
    if (activeRuntime === 'javascript') {
      const nextId = nodeSandbox.runId + 1;
      nodeRunLogsRef.current = [];
      nodeTargetOsRef.current = activeOs;
      nodeStdinQueueRef.current = nextQueue;
      setStdinState(null);
      setNodeSandbox({
        runId: nextId,
        srcDoc: buildJsSandboxDoc(activeCode, nextId, 'stdcodeway-term-node', nextQueue),
      });
      return;
    }

    // C, C++, Java, Python strict simulation with live interactive stdin pause-and-resume
    const res = simulateCode(activeRuntime, activeCode, { stdinQueue: nextQueue });
    if (res.awaitingInput) {
      setStdinState({
        prompt: res.inputRequest?.prompt || 'Enter input:',
        targetVar: res.inputRequest?.targetVar || 'stdin',
        expectedType: res.inputRequest?.expectedType || 'string',
        partialOutput: res.output || '',
        queue: nextQueue,
        lang: activeRuntime,
        os: activeOs,
        isJs: false,
      });
      window.setTimeout(() => stdinInputRef.current?.focus(), 20);
      return;
    }

    setStdinState(null);
    if (!res.ok) {
      setBlastSeq((n) => n + 1);
      setRuntimeError(res.error);
      setLogs((prev) => ({
        ...prev,
        [activeOs]: [
          ...prev[activeOs],
          ...(res.output ? [{ id: `${entryId}-partial`, type: 'stdout', text: res.output }] : []),
          {
            id: `${entryId}-err`,
            type: 'stderr',
            exitCode: res.exitCode ?? 1,
            text: `✖ ${res.stderr || res.error?.message || 'Execution failed.'}`,
          },
        ],
      }));
      return;
    }

    const warningLines =
      res.warnings?.length > 0
        ? [{ id: `${entryId}-warn`, type: 'stderr', text: res.warnings.map((w) => `⚠ ${w}`).join('\n') }]
        : [];

    setLogs((prev) => ({
      ...prev,
      [activeOs]: [
        ...prev[activeOs],
        ...warningLines,
        { id: `${entryId}-out`, type: 'stdout', exitCode: res.exitCode ?? 0, text: res.output },
      ],
    }));
  };

  const runRuntimeCode = () => {
    setStdinDraft('');
    setStdinState(null);
    executeRuntimeWithStdin([], true);
  };

  const handleSubmitStdin = (e) => {
    e.preventDefault();
    if (!stdinState) return;
    const entered = stdinDraft;
    const nextQueue = [...stdinState.queue, entered];
    const targetOs = stdinState.os;
    const promptLine = stdinState.prompt || 'stdin>';
    setLogs((prev) => ({
      ...prev,
      [targetOs]: [
        ...prev[targetOs],
        {
          id: `${Date.now()}-stdin`,
          type: 'cmd',
          prompt: `${promptLine} `,
          text: entered || '(empty)',
        },
      ],
    }));
    setStdinDraft('');
    setStdinState(null);
    executeRuntimeWithStdin(nextQueue, false);
  };

  const handleCancelStdin = () => {
    if (!stdinState) return;
    const targetOs = stdinState.os;
    setLogs((prev) => ({
      ...prev,
      [targetOs]: [
        ...prev[targetOs],
        {
          id: `${Date.now()}-abort`,
          type: 'stderr',
          exitCode: 130,
          text: '^C Process interrupted while waiting for stdin (exit code 130).',
        },
      ],
    }));
    setStdinState(null);
    setStdinDraft('');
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
    setRuntimeError(null);
    setWebPreviewDoc('');
    if (activeRuntime === 'os') inputRef.current?.focus();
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
    setFsDiffs((prev) => ({ ...prev, [activeOs]: null }));
    setPingVizMap((prev) => ({ ...prev, [activeOs]: null }));
    setInput('');
    setHistoryCursor(-1);
    setAssistantDismissedFor('');
    setRuntimeError(null);
    setWebPreviewDoc('');
    resetVizState(true);
    if (activeRuntime === 'os') inputRef.current?.focus();
  };

  const hintTheme = assistantHint
    ? ASSISTANT_BADGE[assistantHint.kind] || ASSISTANT_BADGE.typo
    : null;

  const activeRuntimeLabel =
    RUNTIME_TABS.find((t) => t.id === activeRuntime)?.label || activeRuntime;

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Terminal Studio
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-400">
            Practice strictly native <strong className="text-slate-900 dark:text-white">Linux (Bash)</strong> OS
            commands, or switch to <strong className="text-slate-900 dark:text-white">Windows (CMD)</strong> for
            CMD tools plus pre-loaded <strong className="text-slate-900 dark:text-white">C, C++, Java, Python, Node.js, HTML &amp; CSS</strong> runtimes.
          </p>
        </div>

        <Link
          to={`/courses?lang=${activeOs}`}
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md transition-colors hover:border-sky-400 hover:text-sky-600 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-400/70"
        >
          <span>Open {activeOs === 'linux' ? 'Linux' : 'Windows'} Course</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* OS Terminal Switcher + Controls */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Choose terminal environment"
          className="inline-flex rounded-2xl border border-white/70 bg-white/80 p-1 shadow-sm backdrop-blur-md dark:border-sky-400/15 dark:bg-slate-900/75"
        >
          <button
            id="terminal-tab-linux"
            type="button"
            role="tab"
            aria-selected={activeOs === 'linux'}
            onClick={() => handleSwitchOs('linux')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
              activeOs === 'linux'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/25'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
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
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-sm shadow-sky-500/25'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            <span>Windows (CMD)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 backdrop-blur-md sm:inline-flex dark:text-emerald-300">
            <Bot className="h-3.5 w-3.5" />
            AI Assistant: On
          </span>
          {activeRuntime === 'os' && (
            <button
              id="terminal-explorer-toggle-btn"
              type="button"
              onClick={() => setShowFsExplorer((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition-colors ${
                showFsExplorer
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                  : 'border-slate-200/80 bg-white/80 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200'
              }`}
            >
              <HardDrive className="h-3.5 w-3.5" />
              <span>Explorer</span>
            </button>
          )}
          <button
            id="terminal-clear-btn"
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-700 backdrop-blur-md transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            id="terminal-reset-btn"
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-700 backdrop-blur-md transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset FS
          </button>
        </div>
      </div>

      {/* Strict Isolation: Programming Runtimes ONLY inside Windows (CMD) */}
      {activeOs === 'windows' ? (
        <div
          id="windows-runtime-bar"
          role="tablist"
          aria-label="Select runtime environment inside Windows terminal"
          className="mt-3 flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/70 bg-white/75 p-2 shadow-sm backdrop-blur-md dark:border-sky-400/15 dark:bg-slate-900/70"
        >
          <span className="inline-flex items-center gap-1 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Code2 className="h-3.5 w-3.5 text-pink-500" />
            Runtimes:
          </span>
          {RUNTIME_TABS.map((rt) => {
            const active = activeRuntime === rt.id;
            return (
              <button
                key={rt.id}
                id={`runtime-tab-${rt.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchRuntime(rt.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-sky-500 via-indigo-500 to-pink-500 text-white shadow-sm shadow-sky-500/25'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {rt.id === 'os' ? 'OS Commands (CMD)' : rt.label}
              </button>
            );
          })}
        </div>
      ) : (
        <div
          id="linux-isolation-notice"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-900 backdrop-blur-md dark:border-emerald-400/20 dark:bg-emerald-500/12 dark:text-emerald-200"
        >
          <span className="font-medium">
            <strong className="font-bold">Linux-Native OS Only:</strong> Practice Bash file,
            permission, process, apt &amp; networking commands. Programming runtimes (C, C++, Java,
            Python, Node.js, HTML/CSS) live inside the{' '}
            <strong className="font-bold">Windows (CMD)</strong> tab.
          </span>
          <button
            id="notice-switch-windows-btn"
            type="button"
            onClick={() => handleSwitchOs('windows')}
            className="shrink-0 rounded-xl bg-sky-600 px-3 py-1 text-[11px] font-bold text-white transition-colors hover:bg-sky-500"
          >
            Switch to Windows (CMD)
          </button>
        </div>
      )}

      {/* Main Terminal Window */}
      <div
        onClick={() => {
          if (activeRuntime === 'os') inputRef.current?.focus();
        }}
        className="mt-4 overflow-hidden rounded-3xl border border-sky-400/20 bg-[#080d1d]/95 shadow-2xl shadow-indigo-950/35 backdrop-blur-xl"
      >
        {/* Title Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-900/90 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/85" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/85" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/85" />
            </div>
            <span className="ml-1 font-mono text-xs font-semibold text-slate-300">
              {activeOs === 'linux'
                ? `student@stdcodeway: ${currentSession.cwd} — ${activeRuntime === 'os' ? 'bash' : RUNTIME_FILES[activeRuntime]}`
                : `Command Prompt — ${currentSession.cwd} (${activeRuntime === 'os' ? 'CMD' : RUNTIME_FILES[activeRuntime]})`}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            {activeRuntime === 'os' ? (
              <>
                <span className="hidden sm:inline">↑↓ History</span>
                <span className="hidden sm:inline">Tab Apply AI Fix</span>
                <span className="hidden sm:inline">Ctrl+L Clear</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">Tab Apply AI Fix</span>
                <span className="hidden sm:inline">Ctrl+Enter Run Code</span>
              </>
            )}
            <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-sky-300">
              {activeOs === 'linux' ? 'Linux' : 'Windows'} • {activeRuntime === 'os' ? 'Virtual FS' : activeRuntimeLabel}
            </span>
          </div>
        </div>

        {/* Language Runtime Code Editor Panel (shown when a language runtime is selected) */}
        {activeRuntime !== 'os' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="border-b border-slate-800/90 bg-[#0b1227]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                <span
                  className={`font-bold ${activeOs === 'linux' ? 'text-emerald-400' : 'text-sky-400'}`}
                >
                  {promptText}
                </span>
                <span className="text-pink-300">{getRuntimeShellCmd(activeOs, activeRuntime)}</span>
              </div>
              <div className="flex items-center gap-2">
                {!activeCode.trim() ? (
                  <span className="hidden items-center gap-1 rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400 sm:inline-flex">
                    <Bot className="h-3 w-3 text-emerald-400" />
                    Blank • Ready
                  </span>
                ) : runtimeValidation.ok ? (
                  <span className="hidden items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 sm:inline-flex">
                    <ShieldCheck className="h-3 w-3" />
                    Syntax OK
                  </span>
                ) : (
                  <span className="hidden items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300 sm:inline-flex">
                    <AlertTriangle className="h-3 w-3" />
                    Issue L{runtimeValidation.error.line}
                  </span>
                )}
                <button
                  id="terminal-runtime-reset-btn"
                  type="button"
                  onClick={() => {
                    setRuntimeCode((prev) => ({
                      ...prev,
                      [activeRuntime]: '',
                    }));
                    setRuntimeError(null);
                    setWebPreviewDoc('');
                    resetVizState(true);
                    editorTextRef.current?.focus();
                  }}
                  className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:bg-slate-800"
                >
                  Reset
                </button>
                <button
                  id="terminal-runtime-visualize-btn"
                  type="button"
                  onClick={handleVisualize}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                    vizOpen
                      ? 'bg-gradient-to-r from-sky-500 via-indigo-500 to-pink-500 text-white shadow-sm shadow-sky-500/25'
                      : 'border border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                  }`}
                >
                  <Cpu className="h-3.5 w-3.5" />
                  {isWebRuntime ? 'Visualize DOM/CSS' : 'Visualize / Debug'}
                </button>
                <button
                  id="terminal-runtime-run-btn"
                  type="button"
                  onClick={runRuntimeCode}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1 text-xs font-bold text-white shadow-sm shadow-emerald-500/25 transition-transform hover:-translate-y-0.5"
                >
                  <Play className="h-3 w-3 fill-current" />
                  Run in {activeOs === 'linux' ? 'Linux' : 'Windows'}
                </button>
              </div>
            </div>

            <LiveCodeEditor
              id="terminal-runtime-editor"
              editorRef={editorTextRef}
              language={activeRuntime}
              languageLabel={activeRuntimeLabel}
              value={activeCode}
              heightClass="h-[220px]"
              highlightLine={activeVizLine}
              errorLineOverride={runtimeError?.line || null}
              ariaLabel={`${activeRuntimeLabel} code inside ${activeOs} terminal`}
              placeholder={
                RUNTIME_PLACEHOLDERS[activeRuntime] ||
                'Start typing code from scratch...'
              }
              onRun={runRuntimeCode}
              onChange={(v) => {
                setRuntimeCode((prev) => ({ ...prev, [activeRuntime]: v }));
                if (runtimeError) setRuntimeError(null);
                if (!isWebRuntime && vizTrace) {
                  resetVizState(false);
                }
              }}
            />

            {/* INTERACTIVE VISUALIZER HEADER (2D Debugger / Live Animated 3D Space) */}
            {vizOpen && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border border-b-0 border-sky-400/25 bg-slate-900/90 px-4 py-2 text-xs">
                <span className="inline-flex items-center gap-2 font-mono font-bold text-sky-300">
                  <Box className="h-3.5 w-3.5 text-amber-300" />
                  <span>Visual Debugger</span>
                </span>
                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5">
                  <button
                    id="terminal-viz-mode-2d"
                    type="button"
                    onClick={() => setVizMode('2d')}
                    className={`rounded-md px-2.5 py-1 font-mono text-[10.5px] font-bold transition ${
                      vizMode === '2d'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    2D Debugger
                  </button>
                  <button
                    id="terminal-viz-mode-3d"
                    type="button"
                    onClick={() => setVizMode('3d')}
                    className={`rounded-md px-2.5 py-1 font-mono text-[10.5px] font-bold transition ${
                      vizMode === '3d'
                        ? 'bg-gradient-to-r from-sky-400 to-indigo-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    3D Live Space
                  </button>
                </div>
              </div>
            )}

            {/* ANIMATED 3D VISUALIZER INSIDE TERMINAL */}
            {vizOpen && vizMode === '3d' && (
              <div className="rounded-b-2xl border border-t-0 border-sky-400/25 bg-[#060b1a] p-3">
                <CodeSpace3DCanvas
                  mode={isWebRuntime ? 'web' : 'code'}
                  snapshot={
                    !isWebRuntime && vizTrace?.steps?.length
                      ? vizTrace.steps[Math.max(0, Math.min(vizStepIndex, vizTrace.steps.length - 1))]
                      : null
                  }
                  domTree={isWebRuntime && activeRuntime === 'html' ? parseDomTree(activeCode) : null}
                  eventLabel={
                    isWebRuntime
                      ? 'DOM LAYERS'
                      : vizTrace?.steps?.[Math.max(0, Math.min(vizStepIndex, (vizTrace?.steps?.length || 1) - 1))]?.event || 'READY'
                  }
                  compact
                />
              </div>
            )}

            {/* INTERACTIVE CODE VISUALIZER & MEMORY STEPPER (C, C++, Java, Python, JS) */}
            {vizOpen && vizMode === '2d' && !isWebRuntime && vizTrace && (
              <CodeMemoryVisualizer
                trace={vizTrace}
                stepIndex={vizStepIndex}
                isPlaying={vizPlaying}
                speedMs={vizSpeedMs}
                runSeq={vizRunSeq}
                languageLabel={activeRuntimeLabel}
                onStepChange={(idx) => {
                  const total = vizTrace.steps.length;
                  setVizPlaying(false);
                  setVizStepIndex(Math.max(0, Math.min(total - 1, idx)));
                }}
                onStepBack={() => {
                  setVizPlaying(false);
                  setVizStepIndex((prev) => Math.max(0, prev - 1));
                }}
                onStepForward={() => {
                  const total = vizTrace.steps.length;
                  setVizPlaying(false);
                  setVizStepIndex((prev) => Math.min(total - 1, prev + 1));
                }}
                onTogglePlay={() => {
                  const total = vizTrace.steps.length;
                  if (vizPlaying) {
                    setVizPlaying(false);
                  } else if (vizStepIndex >= total - 1) {
                    setVizRunSeq((n) => n + 1);
                    setVizStepIndex(0);
                    setVizPlaying(total > 1);
                  } else {
                    setVizPlaying(true);
                  }
                }}
                onSpeedChange={setVizSpeedMs}
                onReset={() => {
                  setVizPlaying(false);
                  setVizRunSeq((n) => n + 1);
                  setVizStepIndex(0);
                }}
                onClose={() => resetVizState(true)}
              />
            )}

            {/* LIVE DOM TREE & CSS BOX MODEL VISUALIZER (HTML & CSS) */}
            {vizOpen && vizMode === '2d' && isWebRuntime && (
              <WebDomBoxVisualizer
                mode={activeRuntime}
                htmlCode={
                  activeRuntime === 'html'
                    ? activeCode
                    : PLAYGROUND_TEMPLATES.css.tiers.basics.companionHtml || ''
                }
                cssCode={
                  activeRuntime === 'css'
                    ? activeCode
                    : PLAYGROUND_TEMPLATES.html.tiers.basics.companionCss || ''
                }
                onHighlightLine={setDomHighlightLine}
                onClose={() => resetVizState(true)}
              />
            )}
          </div>
        )}

        {/* Output Buffer + Active Prompt */}
        <div className="custom-scroll min-h-[260px] max-h-[480px] overflow-y-auto p-4 font-mono text-xs leading-relaxed sm:p-6 sm:text-sm">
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
                  <div key={entry.id} className="space-y-1">
                    <pre className="whitespace-pre-wrap text-rose-400">{entry.text}</pre>
                    {typeof entry.exitCode === 'number' && (
                      <span className="inline-flex rounded-md bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-300">
                        exit code {entry.exitCode}
                      </span>
                    )}
                  </div>
                );
              }
              if (entry.type === 'ai-tip') {
                const isSwitchWin = entry.hint.switchOs === 'windows';
                return (
                  <div
                    key={entry.id}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                      isSwitchWin
                        ? 'border-sky-400/35 bg-sky-500/12 text-sky-100'
                        : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-200'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <Bot className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${isSwitchWin ? 'text-sky-400' : 'text-emerald-400'}`} />
                      <span>
                        <strong className={isSwitchWin ? 'text-sky-300' : 'text-emerald-300'}>
                          {isSwitchWin ? 'OS Isolation: ' : 'AI Tip: '}
                        </strong>
                        {entry.hint.reason}
                        {!isSwitchWin && (
                          <>
                            {' '}Try{' '}
                            <code className="rounded bg-slate-900/80 px-1.5 py-0.5 font-bold text-white">
                              {entry.hint.suggestion}
                            </code>
                          </>
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isSwitchWin) {
                          handleSwitchOs('windows');
                          setInput(entry.hint.suggestion || '');
                        } else {
                          runCommand(entry.hint.suggestion);
                        }
                      }}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold text-white transition-colors ${
                        isSwitchWin
                          ? 'bg-sky-600 hover:bg-sky-500'
                          : 'bg-emerald-600 hover:bg-emerald-500'
                      }`}
                    >
                      {isSwitchWin ? 'Switch to Windows (CMD)' : 'Run Fix'}
                    </button>
                  </div>
                );
              }
              return (
                <div key={entry.id} className="space-y-1">
                  <pre className="whitespace-pre-wrap text-slate-200">{entry.text}</pre>
                  {typeof entry.exitCode === 'number' && (
                    <span className="inline-flex rounded-md bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300/90">
                      exit code {entry.exitCode}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* LIVE INTERACTIVE STDIN PROMPT (scanf, fgets, cin >>, input(), Scanner, prompt()) */}
          {stdinState && stdinState.os === activeOs && (
            <form
              id="terminal-stdin-form"
              onSubmit={handleSubmitStdin}
              onClick={(e) => e.stopPropagation()}
              className="animate-fade-up mt-4 rounded-2xl border border-amber-400/50 bg-amber-500/10 p-3.5 text-xs shadow-lg"
            >
              {stdinState.partialOutput && (
                <pre className="mb-2 whitespace-pre-wrap font-mono text-xs text-slate-100">
                  {stdinState.partialOutput}
                </pre>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase text-amber-200">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />
                  stdin • {stdinState.expectedType}
                </span>
                <span className="font-mono font-semibold text-amber-100">
                  {stdinState.prompt}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <input
                  id="terminal-stdin-input"
                  ref={stdinInputRef}
                  type="text"
                  value={stdinDraft}
                  onChange={(e) => setStdinDraft(e.target.value)}
                  placeholder={`Type value for ${stdinState.targetVar} and press Enter...`}
                  className="min-w-[180px] flex-1 rounded-xl border border-amber-400/40 bg-slate-950/90 px-3 py-2 font-mono text-xs text-white placeholder-slate-400 focus:border-amber-300 focus:outline-none"
                />
                <button
                  id="terminal-stdin-submit"
                  type="submit"
                  className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
                >
                  Send Input ↵
                </button>
                <button
                  id="terminal-stdin-cancel"
                  type="button"
                  onClick={handleCancelStdin}
                  className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
                >
                  Ctrl+C
                </button>
              </div>
            </form>
          )}

          {/* Animated Error Blast Panel when a runtime snippet fails */}
          {runtimeError && activeRuntime !== 'os' && (
            <div className="mt-4">
              <ErrorBlastDiagnostic
                panelId="terminal-error-panel"
                error={runtimeError}
                languageLabel={activeRuntimeLabel}
                blastKey={`term-${activeRuntime}-${blastSeq}-${runtimeError.line}-${runtimeError.column}`}
              />
            </div>
          )}

          {/* Live HTML/CSS Preview rendered cleanly inside Terminal when valid */}
          {webPreviewDoc && (activeRuntime === 'html' || activeRuntime === 'css') && !runtimeError && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-sky-400/30 bg-white">
              <div className="bg-slate-900 px-3 py-1.5 font-mono text-[11px] text-sky-300">
                Live {activeRuntime.toUpperCase()} Preview ({activeOs === 'linux' ? 'Linux' : 'Windows'} session)
              </div>
              <iframe
                title={`Terminal ${activeRuntime} preview`}
                srcDoc={webPreviewDoc}
                sandbox="allow-scripts allow-modals"
                className="h-[260px] w-full border-0 bg-white"
              />
            </div>
          )}

          {/* Active Prompt Line (shown in OS Commands mode) */}
          {activeRuntime === 'os' && (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-x-2">
                <label
                  htmlFor="terminal-command-input"
                  className={`shrink-0 font-bold select-none ${
                    activeOs === 'linux' ? 'text-emerald-400' : 'text-sky-400'
                  }`}
                >
                  {promptText}
                </label>
                <TerminalCommandInput
                  inputRef={inputRef}
                  os={activeOs}
                  value={input}
                  assistantHint={assistantHint}
                  onChange={(val) => {
                    setInput(val);
                    setAssistantDismissedFor('');
                  }}
                  onRun={runCommand}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    activeOs === 'linux'
                      ? 'Type a Bash command (e.g. ls -la, try "dir" to test AI Bot)...'
                      : 'Type a CMD command (e.g. dir, try "ls" to test AI Bot)...'
                  }
                />
              </div>

              {/* LIVE INLINE AI ASSISTANT BOT */}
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
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors ${
                          assistantHint.switchOs === 'windows'
                            ? 'bg-sky-600 hover:bg-sky-500'
                            : 'bg-emerald-600 hover:bg-emerald-500'
                        }`}
                      >
                        {assistantHint.switchOs === 'windows' ? (
                          <>
                            <FolderOpen className="h-3.5 w-3.5" />
                            <span>Switch to Windows (CMD)</span>
                          </>
                        ) : (
                          <>
                            <Wand2 className="h-3.5 w-3.5" />
                            <span>Apply Fix</span>
                          </>
                        )}
                        <kbd
                          className={`ml-0.5 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                            assistantHint.switchOs === 'windows'
                              ? 'bg-sky-700/80'
                              : 'bg-emerald-700/80'
                          }`}
                        >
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

              {!assistantHint && input.trim().length > 0 && (
                <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-emerald-400/80">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Syntax looks valid for {activeOs === 'linux' ? 'Linux Bash' : 'Windows CMD'} — press Enter to run.</span>
                </div>
              )}
            </>
          )}

          {nodeSandbox.runId > 0 && (
            <iframe
              key={nodeSandbox.runId}
              title="Node.js execution sandbox"
              srcDoc={nodeSandbox.srcDoc}
              sandbox="allow-scripts"
              className="hidden"
            />
          )}

          <div ref={scrollEndRef} />
        </div>
      </div>

      {/* Live Virtual File System & Ping Packet Flow Visualizer (2D Tree + 3D Animated OS Cluster) */}
      {activeRuntime === 'os' && showFsExplorer && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-2 px-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <HardDrive className="h-3.5 w-3.5 text-sky-500" />
              {activeOs === 'linux' ? 'Linux' : 'Windows'} System State • Auto-saved
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white/80 p-0.5 dark:border-slate-700 dark:bg-slate-900/80">
              <button
                id="terminal-os-viz-2d"
                type="button"
                onClick={() => setVizMode('2d')}
                className={`rounded-md px-2.5 py-1 font-mono text-[10.5px] font-bold transition ${
                  vizMode === '2d'
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                2D Tree
              </button>
              <button
                id="terminal-os-viz-3d"
                type="button"
                onClick={() => setVizMode('3d')}
                className={`rounded-md px-2.5 py-1 font-mono text-[10.5px] font-bold transition ${
                  vizMode === '3d'
                    ? 'bg-slate-900 text-white dark:bg-gradient-to-r dark:from-sky-400 dark:to-indigo-400 dark:text-slate-950'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                3D Cluster
              </button>
            </div>
          </div>

          {vizMode === '3d' ? (
            <CodeSpace3DCanvas
              mode="system"
              systemState={{
                os: activeOs,
                cwd: currentSession.cwd,
                entries: flattenDirTree(currentSession.fs, activeOs, currentSession.cwd)
                  .filter((it) => it.depth > 0)
                  .map((it) => ({ name: it.name, isDir: it.type === 'dir' })),
              }}
              eventLabel={pingVizMap[activeOs] ? 'PING FLOW' : 'FS SYNC'}
              compact
            />
          ) : (
            <FsVisualExplorer
              os={activeOs}
              fs={currentSession.fs}
              cwd={currentSession.cwd}
              fsDiff={fsDiffs[activeOs]}
              pingViz={pingVizMap[activeOs]}
              onRunCommand={(cmd) => runCommand(cmd)}
              onDismissPing={() =>
                setPingVizMap((prev) => ({ ...prev, [activeOs]: null }))
              }
            />
          )}
        </div>
      )}

      {/* Quick Practice Commands */}
      {activeRuntime === 'os' && (
        <div className="glass-panel mt-6 rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
              <Sparkles className="h-4 w-4 text-sky-500" />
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
                className="rounded-xl border border-slate-200/80 bg-white/80 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-sky-400 hover:text-sky-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-pink-400/60 dark:hover:text-pink-300"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
