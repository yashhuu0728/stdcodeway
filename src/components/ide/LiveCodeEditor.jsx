import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  CornerDownLeft,
  Lightbulb,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  IDE_INDENT_UNIT,
  analyzeCodeDiagnostics,
  applyCompletionItem,
  applySmartPostInput,
  computeFixDiffRange,
  formatCodeSnippet,
  getCompletions,
  getGhostSuggestion,
  getParameterHint,
  handleSmartTyping,
  tokenizeCodeSegment,
} from '../../utils/ideEngine';
import {
  diagnosticRateLimiter,
  recordDiagnosticFixApplied,
  recordDiagnosticRun,
  sanitizeCodeInput,
} from '../../utils/security';

const LINE_HEIGHT_PX = 22;
const TOP_PAD_PX = 12;

const KIND_BADGES = {
  keyword: { tag: 'KW', cls: 'bg-sky-500/20 text-sky-300' },
  function: { tag: 'FN', cls: 'bg-emerald-500/20 text-emerald-300' },
  tag: { tag: 'TAG', cls: 'bg-pink-500/20 text-pink-300' },
  property: { tag: 'PROP', cls: 'bg-purple-500/20 text-purple-300' },
  value: { tag: 'VAL', cls: 'bg-amber-500/20 text-amber-300' },
  snippet: { tag: 'SNIP', cls: 'bg-indigo-500/20 text-indigo-300' },
  variable: { tag: 'VAR', cls: 'bg-cyan-500/20 text-cyan-300' },
};

const DIAGNOSTIC_THEMES = {
  typo: {
    label: 'Typo Detected',
    box: 'border-rose-400/45 bg-rose-500/10 text-rose-100',
    badge: 'bg-rose-500/25 text-rose-200',
  },
  tag: {
    label: 'HTML Tag Issue',
    box: 'border-rose-400/45 bg-rose-500/10 text-rose-100',
    badge: 'bg-rose-500/25 text-rose-200',
  },
  lookalike: {
    label: 'Lookalike Char',
    box: 'border-amber-400/45 bg-amber-500/10 text-amber-100',
    badge: 'bg-amber-500/25 text-amber-200',
  },
  bracket: {
    label: 'Bracket Mismatch',
    box: 'border-amber-400/45 bg-amber-500/10 text-amber-100',
    badge: 'bg-amber-500/25 text-amber-200',
  },
  semicolon: {
    label: 'Missing Semicolon',
    box: 'border-sky-400/45 bg-sky-500/10 text-sky-100',
    badge: 'bg-sky-500/25 text-sky-200',
  },
  indent: {
    label: 'Indentation',
    box: 'border-sky-400/45 bg-sky-500/10 text-sky-100',
    badge: 'bg-sky-500/25 text-sky-200',
  },
  convention: {
    label: 'Convention',
    box: 'border-sky-400/45 bg-sky-500/10 text-sky-100',
    badge: 'bg-sky-500/25 text-sky-200',
  },
  syntax: {
    label: 'Syntax Issue',
    box: 'border-rose-400/45 bg-rose-500/10 text-rose-100',
    badge: 'bg-rose-500/25 text-rose-200',
  },
};

function renderFormattedText(text) {
  if (!text) return null;
  const parts = String(text).split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code
        key={idx}
        className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

// Builds syntax-colored + red-error-wavy + green-fixed-highlight + inline ghost text nodes
function renderMirrorContent({ lang, code, cursorPos, errorSpan, fixedRange, ghostText }) {
  const safeCursor = Math.max(0, Math.min(cursorPos, code.length));
  const len = code.length;

  // Collect interesting split points to overlay red/green/ghost cleanly without breaking text
  const marks = new Set([0, len]);
  if (errorSpan && errorSpan.end > errorSpan.start) {
    marks.add(Math.max(0, Math.min(errorSpan.start, len)));
    marks.add(Math.max(0, Math.min(errorSpan.end, len)));
  }
  if (fixedRange && fixedRange.end > fixedRange.start) {
    marks.add(Math.max(0, Math.min(fixedRange.start, len)));
    marks.add(Math.max(0, Math.min(fixedRange.end, len)));
  }
  if (ghostText) {
    marks.add(safeCursor);
  }

  const points = Array.from(marks).sort((a, b) => a - b);
  const nodes = [];

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    if (ghostText && start === safeCursor) {
      nodes.push(
        <span
          key={`ghost-${safeCursor}`}
          data-ide-ghost="true"
          className="select-none font-mono text-emerald-300/45"
        >
          {ghostText}
        </span>
      );
    }
    if (end <= start) continue;
    const segment = code.slice(start, end);
    const isErr = errorSpan && start >= errorSpan.start && end <= errorSpan.end;
    const isFixed = fixedRange && start >= fixedRange.start && end <= fixedRange.end;

    if (isErr) {
      nodes.push(
        <span
          key={`err-${start}-${end}`}
          data-ide-error-underline="true"
          className="ide-error-wave text-rose-200"
        >
          {segment}
        </span>
      );
    } else if (isFixed) {
      nodes.push(
        <span
          key={`fix-${start}-${end}`}
          data-ide-fixed-highlight="true"
          className="ide-fixed-flash"
        >
          {segment}
        </span>
      );
    } else {
      const tokens = tokenizeCodeSegment(lang, segment);
      for (let t = 0; t < tokens.length; t++) {
        nodes.push(
          <span key={`tok-${start}-${t}`} className={tokens[t].cls}>
            {tokens[t].text}
          </span>
        );
      }
    }
  }

  // Handle ghost text at the very end of the document
  if (ghostText && safeCursor === len) {
    nodes.push(
      <span
        key={`ghost-end-${safeCursor}`}
        data-ide-ghost="true"
        className="select-none font-mono text-emerald-300/45"
      >
        {ghostText}
      </span>
    );
  }

  // Keep a trailing newline rendered identically to textarea
  if (code.endsWith('\n')) {
    nodes.push('\n');
  }

  return nodes;
}

export default function LiveCodeEditor({
  id = 'live-code-editor',
  language = 'javascript',
  languageLabel,
  value = '',
  onChange,
  onRun,
  onDiagnosticChange,
  editorRef: externalRef,
  placeholder = 'Start typing code...',
  heightClass = 'h-[260px]',
  highlightLine = null,
  errorLineOverride = null,
  showFormatButton = true,
  showAssistantPanel = true,
  compact = false,
  ariaLabel,
}) {
  const internalRef = useRef(null);
  const textareaRef = externalRef || internalRef;
  const fixedTimerRef = useRef(null);
  const pendingCursorRef = useRef(null);
  const blurTimerRef = useRef(null);
  const selectionWrapRef = useRef(null);
  const justHandledKeyRef = useRef(null);

  const [cursorPos, setCursorPos] = useState(value.length);
  const [scrollPos, setScrollPos] = useState({ top: 0, left: 0 });
  const [isFocused, setIsFocused] = useState(false);
  const [popupDismissed, setPopupDismissed] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [userNavigated, setUserNavigated] = useState(false);
  const [dismissedDiagFor, setDismissedDiagFor] = useState('');
  const [fixedFlash, setFixedFlash] = useState(null); // { start, end, label }

  const normalized = useMemo(() => sanitizeCodeInput(value ?? ''), [value]);
  const lines = useMemo(() => normalized.split('\n'), [normalized]);
  const displayLang = languageLabel || language.toUpperCase();

  // Non-blocking background diagnostic analyzer (debounced + requestIdleCallback + rate-limited)
  // so real-time "Did you mean X?" hints appear smoothly without blocking keystrokes.
  const [debouncedCode, setDebouncedCode] = useState(normalized);
  useEffect(() => {
    let idleHandle = null;
    const hasIdle = typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function';

    const flush = () => {
      if (!normalized.trim()) {
        setDebouncedCode(normalized);
        return;
      }
      if (!diagnosticRateLimiter.check().allowed) return;
      setDebouncedCode(normalized);
    };

    const delay = normalized.trim() ? 360 : 0;
    const timer = window.setTimeout(() => {
      if (hasIdle) {
        idleHandle = window.requestIdleCallback(flush, { timeout: 220 });
      } else {
        flush();
      }
    }, delay);

    return () => {
      window.clearTimeout(timer);
      if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      }
    };
  }, [normalized]);

  const activeDiagSource = debouncedCode === normalized ? normalized : debouncedCode;
  const diagnostics = useMemo(
    () => analyzeCodeDiagnostics(language, activeDiagSource),
    [language, activeDiagSource]
  );

  // Only draw red underline span when debounced diagnostic still matches the current buffer
  const diagSynced = debouncedCode === normalized;
  const activeHint =
    diagSynced && diagnostics.primaryHint && dismissedDiagFor !== `${language}::${normalized}`
      ? diagnostics.primaryHint
      : null;

  const errorSpan = diagSynced ? diagnostics.spans[0] || null : null;
  const errorLineNum = errorLineOverride || errorSpan?.line || null;

  useEffect(() => {
    if (activeDiagSource.trim()) {
      recordDiagnosticRun({ hasSuggestion: Boolean(diagnostics?.primaryHint) });
    }
    onDiagnosticChange?.(diagnostics);
  }, [activeDiagSource, diagnostics, onDiagnosticChange]);

  // Autocomplete & ghost suggestions
  const completionResult = useMemo(
    () => (isFocused ? getCompletions(language, normalized, cursorPos, 7) : { items: [], context: null }),
    [isFocused, language, normalized, cursorPos]
  );
  const completionItems = completionResult.items;
  const showPopup = isFocused && !popupDismissed && completionItems.length > 0;
  const safeSelectedIdx = Math.min(selectedIdx, Math.max(0, completionItems.length - 1));

  const ghost = useMemo(
    () => (isFocused ? getGhostSuggestion(language, normalized, cursorPos) : null),
    [isFocused, language, normalized, cursorPos]
  );

  // Floating parameter / signature hint
  const paramHint = useMemo(
    () => (isFocused ? getParameterHint(language, normalized, cursorPos) : null),
    [isFocused, language, normalized, cursorPos]
  );

  // Scroll active highlightLine (e.g. Terminal Visual Debugger) into view
  useEffect(() => {
    if (highlightLine === null || !textareaRef.current) return;
    const el = textareaRef.current;
    const lineTop = TOP_PAD_PX + (highlightLine - 1) * LINE_HEIGHT_PX;
    const lineBottom = lineTop + LINE_HEIGHT_PX;
    const viewTop = el.scrollTop;
    const viewBottom = viewTop + el.clientHeight;
    let nextScroll = null;
    if (lineTop < viewTop + 8) {
      nextScroll = Math.max(0, lineTop - LINE_HEIGHT_PX);
    } else if (lineBottom > viewBottom - 8) {
      nextScroll = Math.max(0, lineBottom - el.clientHeight + LINE_HEIGHT_PX);
    }
    if (nextScroll !== null) {
      el.scrollTop = nextScroll;
      const rafId = window.requestAnimationFrame(() => {
        setScrollPos((prev) => (prev.top === nextScroll ? prev : { ...prev, top: nextScroll }));
      });
      return () => window.cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [highlightLine, textareaRef]);

  useLayoutEffect(() => {
    if (pendingCursorRef.current === null) return;
    const el = textareaRef.current;
    const nextPos = pendingCursorRef.current;
    pendingCursorRef.current = null;
    if (!el) return;
    try {
      el.setSelectionRange(nextPos, nextPos);
    } catch {
      // Ignore selection errors if unmounted
    }
  }, [normalized, cursorPos, textareaRef]);

  useEffect(() => {
    return () => {
      if (fixedTimerRef.current) window.clearTimeout(fixedTimerRef.current);
      if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
    };
  }, []);

  const flashGreenRange = (range, label = 'Fixed — highlighted in green') => {
    if (!range) return;
    if (fixedTimerRef.current) window.clearTimeout(fixedTimerRef.current);
    setFixedFlash({ ...range, label });
    fixedTimerRef.current = window.setTimeout(() => {
      setFixedFlash(null);
    }, 3200);
  };

  const commitChange = (nextCode, nextCursor, greenInfo = null) => {
    pendingCursorRef.current = nextCursor;
    onChange?.(nextCode);
    setCursorPos(nextCursor);
    setPopupDismissed(false);
    setSelectedIdx(0);
    setUserNavigated(false);
    if (greenInfo) {
      flashGreenRange(greenInfo.range, greenInfo.label);
    }
    const el = textareaRef.current;
    if (el && document.activeElement !== el) {
      el.focus();
    }
  };

  const applyAiFix = () => {
    if (!activeHint?.fixedCode) return;
    const diffRange = computeFixDiffRange(normalized, activeHint.fixedCode);
    const nextCursor =
      typeof activeHint.cursorOffset === 'number'
        ? activeHint.cursorOffset
        : diffRange
          ? diffRange.end
          : activeHint.fixedCode.length;
    setDismissedDiagFor('');
    setDebouncedCode(activeHint.fixedCode);
    recordDiagnosticFixApplied();
    commitChange(activeHint.fixedCode, nextCursor, {
      range: diffRange,
      label: `Applied fix: ${activeHint.suggestion || 'updated'}`,
    });
    setPopupDismissed(true);
  };

  const acceptCompletion = (item = completionItems[safeSelectedIdx]) => {
    if (!item || !completionResult.context) return;
    const res = applyCompletionItem(normalized, item, completionResult.context);
    commitChange(res.code, res.cursor, {
      range: { start: res.insertedStart, end: res.insertedEnd },
      label: `Inserted ${item.label}`,
    });
    setPopupDismissed(true);
  };

  const handleFormat = () => {
    const formatted = formatCodeSnippet(language, normalized);
    if (formatted === normalized) return;
    const diffRange = computeFixDiffRange(normalized, formatted);
    commitChange(formatted, Math.min(cursorPos, formatted.length), {
      range: diffRange || { start: 0, end: formatted.length },
      label: `Formatted ${displayLang} indentation & spacing`,
    });
    setPopupDismissed(true);
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onRun) {
      e.preventDefault();
      setPopupDismissed(true);
      onRun();
      return;
    }

    if (e.key === 'Escape' && showPopup) {
      e.preventDefault();
      setPopupDismissed(true);
      return;
    }

    if (showPopup && e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => (i + 1) % completionItems.length);
      setUserNavigated(true);
      return;
    }
    if (showPopup && e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => (i - 1 + completionItems.length) % completionItems.length);
      setUserNavigated(true);
      return;
    }

    const selStart = pendingCursorRef.current ?? e.currentTarget.selectionStart;
    const selEnd = pendingCursorRef.current ?? e.currentTarget.selectionEnd;

    // Tab priority: (1) open autocomplete popup / ghost suggestion, (2) AI Fix patch, (3) indent
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      if (showPopup && completionItems[safeSelectedIdx]) {
        acceptCompletion(completionItems[safeSelectedIdx]);
        return;
      }
      if (ghost?.item) {
        acceptCompletion(ghost.item);
        return;
      }
      if (activeHint?.fixedCode) {
        applyAiFix();
        return;
      }
      const unit = IDE_INDENT_UNIT[language] || '  ';
      const nextCode = normalized.slice(0, selStart) + unit + normalized.slice(selEnd);
      commitChange(nextCode, selStart + unit.length);
      return;
    }

    // Shift+Tab: outdent current line
    if (e.key === 'Tab' && e.shiftKey) {
      e.preventDefault();
      const unit = IDE_INDENT_UNIT[language] || '  ';
      const lineStart = normalized.lastIndexOf('\n', selStart - 1) + 1;
      const lineText = normalized.slice(lineStart);
      if (lineText.startsWith(unit)) {
        const nextCode = normalized.slice(0, lineStart) + lineText.slice(unit.length);
        commitChange(nextCode, Math.max(lineStart, selStart - unit.length));
      }
      return;
    }

    // Enter: accept selected completion when actively completing a partial token, else smart indent
    if (e.key === 'Enter' && !e.shiftKey) {
      const activeItem = showPopup ? completionItems[safeSelectedIdx] : null;
      const prefix = completionResult.context?.prefix || '';
      const beforeCursor = normalized.slice(0, selStart);
      const endsWithBlockOrStmt = /[{:;>)\]}]\s*$/.test(beforeCursor);
      const shouldAcceptWithEnter =
        activeItem &&
        !endsWithBlockOrStmt &&
        (userNavigated ||
          completionResult.context?.mode === 'html-tag' ||
          completionResult.context?.mode === 'html-close-tag' ||
          (prefix.length >= 2 && activeItem.kind !== 'snippet'));

      if (shouldAcceptWithEnter) {
        e.preventDefault();
        acceptCompletion(activeItem);
        return;
      }

      const smartEnter = handleSmartTyping({
        lang: language,
        code: normalized,
        selectionStart: selStart,
        selectionEnd: selEnd,
        key: 'Enter',
      });
      if (smartEnter.handled) {
        e.preventDefault();
        justHandledKeyRef.current = { code: smartEnter.code, cursor: smartEnter.cursor, ts: Date.now() };
        commitChange(smartEnter.code, smartEnter.cursor);
        window.requestAnimationFrame(() => {
          const el = textareaRef.current;
          if (!el || el.value !== smartEnter.code) return;
          try {
            el.setSelectionRange(smartEnter.cursor, smartEnter.cursor);
          } catch {
            // Ignore if unmounted
          }
        });
        return;
      }
    }

    // Backspace deletes an empty matching pair (e.g. `(|)` -> ``)
    if (e.key === 'Backspace' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const smartBs = handleSmartTyping({
        lang: language,
        code: normalized,
        selectionStart: selStart,
        selectionEnd: selEnd,
        key: 'Backspace',
      });
      if (smartBs.handled) {
        e.preventDefault();
        justHandledKeyRef.current = { code: smartBs.code, cursor: smartBs.cursor, ts: Date.now() };
        commitChange(smartBs.code, smartBs.cursor);
      }
      return;
    }

    // Save non-empty selection so post-input auto-pairing wraps selected text cleanly
    if (selEnd > selStart && ['(', '[', '{', '"', "'", '`'].includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      selectionWrapRef.current = { key: e.key, prevCode: normalized, start: selStart, end: selEnd };
    } else {
      selectionWrapRef.current = null;
    }
  };

  const syncCursor = (el) => {
    if (!el) return;
    setCursorPos(el.selectionStart ?? normalized.length);
  };

  // Compute approximate pixel coordinates for floating autocomplete popup
  const caretCoords = useMemo(() => {
    const before = normalized.slice(0, Math.min(cursorPos, normalized.length));
    const split = before.split('\n');
    const rowIdx = split.length - 1;
    const colLen = split[split.length - 1].length;
    const charWidth = 7.8;
    const rawTop = TOP_PAD_PX + (rowIdx + 1) * LINE_HEIGHT_PX - scrollPos.top;
    const rawLeft = 44 + 16 + colLen * charWidth - scrollPos.left;
    return {
      top: Math.max(28, Math.min(rawTop, 180)),
      left: Math.max(12, Math.min(rawLeft, 240)),
    };
  }, [normalized, cursorPos, scrollPos]);

  const diagTheme = activeHint
    ? DIAGNOSTIC_THEMES[activeHint.kind] || DIAGNOSTIC_THEMES.syntax
    : null;

  const mirrorNodes = useMemo(
    () =>
      renderMirrorContent({
        lang: language,
        code: normalized,
        cursorPos,
        errorSpan,
        fixedRange: fixedFlash,
        ghostText: ghost?.text || '',
      }),
    [language, normalized, cursorPos, errorSpan, fixedFlash, ghost]
  );

  return (
    <div className="ide-widget relative w-full" data-ide-language={language}>
      {/* Compact IDE Status / Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/75 px-3 py-1.5 text-[11px]">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex items-center gap-1 font-mono font-bold text-sky-300">
            <Sparkles className="h-3 w-3 text-emerald-400" />
            <span>IDE Live</span>
          </span>
          {fixedFlash ? (
            <span
              data-ide-fixed-badge="true"
              className="inline-flex items-center gap-1 truncate rounded-full bg-emerald-500/20 px-2 py-0.5 font-semibold text-emerald-300"
            >
              <CheckCircle2 className="h-3 w-3 shrink-0" />
              <span className="truncate">{fixedFlash.label}</span>
            </span>
          ) : activeHint ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 font-semibold text-rose-300">
              <AlertTriangle className="h-3 w-3 shrink-0" />
              L{activeHint.line}:C{activeHint.column}
            </span>
          ) : normalized.trim() ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
              <CheckCircle2 className="h-3 w-3 shrink-0" />
              Syntax OK
            </span>
          ) : (
            <span className="text-slate-500">Auto-indent • Autocomplete • Diagnostics</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {(ghost?.item || activeHint?.fixedCode) && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => (ghost?.item ? acceptCompletion(ghost.item) : applyAiFix())}
              className="inline-flex items-center gap-1 rounded-md bg-emerald-600/90 px-2 py-0.5 font-bold text-white transition-colors hover:bg-emerald-500"
            >
              <CornerDownLeft className="h-2.5 w-2.5" />
              <span>{ghost?.item ? 'Accept' : 'Fix'}</span>
              <kbd className="hidden rounded bg-emerald-800/80 px-1 font-mono text-[9px] sm:inline">
                Tab
              </kbd>
            </button>
          )}
          {showFormatButton && (
            <button
              id={`${id}-format-btn`}
              type="button"
              disabled={!normalized.trim()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleFormat}
              title="Auto-indent and format code"
              className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 font-semibold text-slate-300 transition-colors hover:border-sky-400/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Wand2 className="h-2.5 w-2.5 text-sky-400" />
              <span>Format</span>
            </button>
          )}
        </div>
      </div>

      {/* Floating Parameter / Signature Hint Popup */}
      {paramHint && (
        <div
          data-ide-param-hint="true"
          role="tooltip"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/30 bg-[#0d1833]/95 px-3 py-1.5 font-mono text-[11px] text-sky-100 backdrop-blur-md"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-sky-500/25 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-sky-300">
              Params
            </span>
            <span className="font-bold text-white">{paramHint.name}(</span>
            {paramHint.params.map((p, idx) => (
              <span key={p}>
                <span
                  className={
                    idx === paramHint.activeParam
                      ? 'rounded bg-emerald-500/30 px-1 py-0.5 font-extrabold text-emerald-200 underline decoration-emerald-400'
                      : 'text-slate-300'
                  }
                >
                  {p}
                </span>
                {idx < paramHint.params.length - 1 ? <span className="text-slate-500">, </span> : null}
              </span>
            ))}
            <span className="font-bold text-white">)</span>
          </div>
          <span className="hidden font-sans text-[10px] text-slate-300 md:inline">
            {paramHint.doc}
          </span>
        </div>
      )}

      {/* Main Editor Stage: Gutter + Aligned Mirror + Transparent Textarea */}
      <div className={`relative flex ${heightClass} overflow-hidden bg-[#0F172A]`}>
        {/* Line Number Gutter */}
        <div
          aria-hidden="true"
          className="w-11 shrink-0 select-none overflow-hidden border-r border-slate-800 bg-slate-950/65 font-mono text-xs leading-[22px] text-slate-500 sm:text-sm sm:leading-[22px]"
        >
          <div style={{ transform: `translateY(${-scrollPos.top}px)`, paddingTop: `${TOP_PAD_PX}px`, paddingBottom: '24px' }}>
            {lines.map((_, idx) => {
              const ln = idx + 1;
              const isViz = highlightLine === ln;
              const isErr = errorLineNum === ln;
              return (
                <div
                  key={ln}
                  className={`flex h-[22px] items-center justify-end gap-1 pr-2 transition-colors ${
                    isViz
                      ? 'bg-sky-500/35 font-extrabold text-sky-100'
                      : isErr
                        ? 'bg-rose-500/25 font-bold text-rose-300'
                        : ''
                  }`}
                >
                  {isErr && !isViz && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                  )}
                  <span className="text-[11px]">{ln}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Synchronized Overlay Stack */}
        <div className="relative flex-1 overflow-hidden">
          {/* Active Line Highlight (Debugger or Diagnostic Line) */}
          {highlightLine !== null && (
            <div
              aria-hidden="true"
              style={{
                top: `${TOP_PAD_PX + (highlightLine - 1) * LINE_HEIGHT_PX - scrollPos.top}px`,
              }}
              className="pointer-events-none absolute inset-x-0 z-0 h-[22px] border-l-2 border-sky-400 bg-sky-400/18 transition-all duration-150"
            />
          )}
          {errorLineNum !== null && errorLineNum !== highlightLine && (
            <div
              aria-hidden="true"
              style={{
                top: `${TOP_PAD_PX + (errorLineNum - 1) * LINE_HEIGHT_PX - scrollPos.top}px`,
              }}
              className="pointer-events-none absolute inset-x-0 z-0 h-[22px] border-l-2 border-rose-400 bg-rose-500/12"
            />
          )}

          {/* Syntax + Red Wavy + Green Diff + Ghost Mirror */}
          <pre
            aria-hidden="true"
            className="ide-editor-layer pointer-events-none absolute inset-0 z-10 m-0 overflow-hidden whitespace-pre text-xs leading-[22px] text-slate-100 sm:text-sm sm:leading-[22px]"
          >
            <div
              style={{
                transform: `translate3d(${-scrollPos.left}px, ${-scrollPos.top}px, 0)`,
                padding: `${TOP_PAD_PX}px 16px 24px 16px`,
                minWidth: '100%',
                width: 'max-content',
              }}
            >
              {normalized.length > 0 ? mirrorNodes : null}
            </div>
          </pre>

          {/* Transparent Editable Textarea (exact matching metrics!) */}
          <textarea
            ref={textareaRef}
            id={id}
            aria-label={ariaLabel || `${displayLang} live code editor`}
            value={normalized}
            wrap="off"
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            placeholder={placeholder}
            onFocus={(e) => {
              if (blurTimerRef.current) {
                window.clearTimeout(blurTimerRef.current);
                blurTimerRef.current = null;
              }
              setIsFocused(true);
              syncCursor(e.currentTarget);
            }}
            onBlur={() => {
              if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
              // Brief delay so click/tap on autocomplete item registers first
              blurTimerRef.current = window.setTimeout(() => {
                setIsFocused(false);
                blurTimerRef.current = null;
              }, 140);
            }}
            onClick={(e) => syncCursor(e.currentTarget)}
            onKeyUp={(e) => {
              if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
                syncCursor(e.currentTarget);
              }
            }}
            onScroll={(e) => {
              setScrollPos({
                top: e.currentTarget.scrollTop,
                left: e.currentTarget.scrollLeft,
              });
            }}
            onKeyDown={handleKeyDown}
            onChange={(e) => {
              const rawNext = e.target.value;
              const rawCur = e.target.selectionStart ?? rawNext.length;
              const inputType = e.nativeEvent?.inputType || '';
              const data = e.nativeEvent?.data;

              // Ignore duplicate synthetic input fired after keydown already handled Enter/Backspace
              if (
                justHandledKeyRef.current &&
                Date.now() - justHandledKeyRef.current.ts < 80 &&
                (inputType === 'insertLineBreak' || inputType === 'deleteContentBackward')
              ) {
                const { code: keptCode, cursor: keptCur } = justHandledKeyRef.current;
                justHandledKeyRef.current = null;
                pendingCursorRef.current = keptCur;
                onChange?.(keptCode);
                setCursorPos(keptCur);
                try {
                  e.target.setSelectionRange(keptCur, keptCur);
                } catch {
                  // Ignore if unmounted
                }
                window.requestAnimationFrame(() => {
                  const el = textareaRef.current;
                  if (!el) return;
                  try {
                    el.setSelectionRange(keptCur, keptCur);
                  } catch {
                    // Ignore if unmounted
                  }
                });
                return;
              }
              justHandledKeyRef.current = null;

              const wrapInfo = selectionWrapRef.current;
              selectionWrapRef.current = null;

              if (inputType === 'insertText' && typeof data === 'string' && data.length === 1) {
                const smart = applySmartPostInput({
                  lang: language,
                  code: rawNext,
                  cursor: rawCur,
                  char: data,
                  selectionWrap: wrapInfo,
                });
                if (smart.changed) {
                  pendingCursorRef.current = smart.cursor;
                  onChange?.(smart.code);
                  setCursorPos(smart.cursor);
                  setPopupDismissed(false);
                  setSelectedIdx(0);
                  setUserNavigated(false);
                  setDismissedDiagFor('');
                  return;
                }
              }

              onChange?.(rawNext);
              setCursorPos(rawCur);
              setPopupDismissed(false);
              setSelectedIdx(0);
              setUserNavigated(false);
              setDismissedDiagFor('');
            }}
            style={{
              padding: `${TOP_PAD_PX}px 16px 24px 16px`,
              caretColor: '#34d399',
              WebkitTextFillColor: normalized.length > 0 ? 'transparent' : undefined,
            }}
            className="ide-editor-layer code-input custom-scroll relative z-20 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent text-xs leading-[22px] text-transparent placeholder:text-slate-600 focus:outline-none sm:text-sm sm:leading-[22px]"
          />

          {/* Floating VS Code-Style Autocomplete Popup */}
          {showPopup && (
            <div
              data-ide-autocomplete="true"
              role="listbox"
              aria-label="Code autocomplete suggestions"
              style={{ top: `${caretCoords.top}px`, left: `${caretCoords.left}px` }}
              className="absolute z-30 w-[min(310px,calc(100%-16px))] overflow-hidden rounded-xl border border-slate-700/90 bg-[#0b1328]/98 shadow-2xl shadow-black/60 backdrop-blur-md"
            >
              <div className="max-h-[168px] overflow-y-auto py-1">
                {completionItems.map((item, idx) => {
                  const selected = idx === safeSelectedIdx;
                  const badge = KIND_BADGES[item.kind] || KIND_BADGES.keyword;
                  return (
                    <button
                      key={`${item.kind}-${item.label}`}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        acceptCompletion(item);
                      }}
                      className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors ${
                        selected
                          ? 'bg-sky-600/35 text-white'
                          : 'text-slate-300 hover:bg-slate-800/80'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className={`shrink-0 rounded px-1 py-0.5 font-mono text-[9px] font-extrabold ${badge.cls}`}
                        >
                          {badge.tag}
                        </span>
                        <span className="truncate font-mono font-semibold">{item.label}</span>
                      </span>
                      <span className="hidden max-w-[100px] truncate text-[10px] text-slate-400 sm:inline">
                        {item.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/80 px-2.5 py-1 text-[10px] text-slate-400">
                <span>
                  <kbd className="rounded bg-slate-800 px-1 font-mono text-slate-200">Tab</kbd> or{' '}
                  <kbd className="rounded bg-slate-800 px-1 font-mono text-slate-200">Enter</kbd> accept
                </span>
                <span>Esc close</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Inline AI Diagnostic Bar (Red Token -> Green Fix + One-Click Apply) */}
      {showAssistantPanel && activeHint && diagTheme && (
        <div
          id={`${id}-ai-assistant`}
          data-ide-diagnostic="true"
          role="status"
          aria-live="polite"
          className={`border-t border-slate-800/80 bg-[#0b1227] ${compact ? 'px-2.5 py-2' : 'px-3 py-2.5 sm:px-4'}`}
        >
          <div className={`animate-fade-up rounded-2xl border p-3 text-xs shadow-lg backdrop-blur-sm ${diagTheme.box}`}>
            <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 font-bold text-white">
                    <Bot className="h-3.5 w-3.5 text-emerald-400" />
                    IDE Assistant
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${diagTheme.badge}`}>
                    {diagTheme.label}
                  </span>
                  <span className="rounded-full bg-slate-900/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                    L{activeHint.line}:C{activeHint.column}
                  </span>
                </div>
                <p className="mt-1.5 leading-relaxed text-slate-200">
                  {renderFormattedText(activeHint.reason)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {activeHint.token && (
                    <code className="rounded-md border border-rose-500/40 bg-rose-950/60 px-2 py-0.5 font-mono text-[11px] font-bold text-rose-300 line-through">
                      {activeHint.token}
                    </code>
                  )}
                  {activeHint.kind === 'typo' && activeHint.suggestion ? (
                    <span className="font-sans text-[11px] font-semibold text-emerald-200">
                      Did you mean
                    </span>
                  ) : activeHint.token ? (
                    <span className="text-slate-400">→</span>
                  ) : null}
                  <code className="max-w-full overflow-x-auto break-all rounded-md border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                    {activeHint.kind === 'typo' && activeHint.suggestion
                      ? `"${activeHint.suggestion}"?`
                      : activeHint.suggestion}
                  </code>
                  {activeHint.tip && !compact && (
                    <span className="hidden items-center gap-1 text-[11px] text-slate-400 md:inline-flex">
                      <Lightbulb className="h-3 w-3 shrink-0 text-amber-400" />
                      {renderFormattedText(activeHint.tip)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {activeHint.fixedCode && (
                  <button
                    id={`${id}-apply-fix-btn`}
                    data-ide-apply-fix="true"
                    type="button"
                    onClick={applyAiFix}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>{activeHint.fixLabel || 'Apply Fix'}</span>
                    <kbd className="hidden rounded bg-emerald-800/80 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                      Tab
                    </kbd>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDismissedDiagFor(`${language}::${normalized}`)}
                  className="rounded-xl border border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
                >
                  Ignore
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
