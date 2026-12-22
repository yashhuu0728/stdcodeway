import { useMemo, useState } from 'react';
import { CornerDownLeft, Terminal as TerminalIcon } from 'lucide-react';
import {
  CLI_COMMANDS_VALID,
  analyzeCliDiagnostics,
  getCompletions,
  getGhostSuggestion,
  getParameterHint,
} from '../../utils/ideEngine';

export default function TerminalCommandInput({
  inputRef,
  os = 'linux',
  value = '',
  onChange,
  onRun,
  onKeyDown,
  placeholder,
  assistantHint,
}) {
  const [isFocused, setIsFocused] = useState(false);

  const rawCliDiag = useMemo(() => analyzeCliDiagnostics(os, value), [os, value]);
  const isSingleWord = !/\s/.test(value.trim());
  const prefixGhost = useMemo(
    () => (isSingleWord && value.trim() ? getGhostSuggestion(os, value, value.length) : null),
    [isSingleWord, os, value]
  );
  // Don't red-underline valid in-progress command prefixes like "mkd" -> "mkdir"
  const suppressTypoForPrefix = Boolean(prefixGhost && rawCliDiag.hint?.kind === 'typo');
  const cliDiag = suppressTypoForPrefix ? { hint: null, spans: [], isClean: true } : rawCliDiag;
  const effectiveAssistantHint =
    suppressTypoForPrefix && assistantHint?.kind === 'typo' ? null : assistantHint;
  const errorSpan = cliDiag.spans[0] || null;
  const ghost = isFocused && !effectiveAssistantHint ? prefixGhost : null;
  const paramHint = useMemo(
    () => (value.trim() ? getParameterHint(os, value, value.length) : null),
    [os, value]
  );
  const suggestions = useMemo(() => {
    if (!isFocused || !value.trim() || effectiveAssistantHint) return [];
    const { items } = getCompletions(os, value, value.length, 4);
    return items;
  }, [isFocused, os, value, effectiveAssistantHint]);

  // Tokenize CLI command for red (error/typo/wrong-os) vs green (valid command) overlay
  const mirrorNodes = useMemo(() => {
    if (!value) return null;
    if (errorSpan && errorSpan.end > errorSpan.start) {
      return (
        <>
          <span className="text-slate-100">{value.slice(0, errorSpan.start)}</span>
          <span data-cli-error-underline="true" className="ide-error-wave text-rose-200">
            {value.slice(errorSpan.start, errorSpan.end)}
          </span>
          <span className="text-slate-100">{value.slice(errorSpan.end)}</span>
        </>
      );
    }

    const leadingWs = value.match(/^\s*/)?.[0] || '';
    const rest = value.slice(leadingWs.length);
    const spaceIdx = rest.search(/\s/);
    const cmd = spaceIdx === -1 ? rest : rest.slice(0, spaceIdx);
    const args = spaceIdx === -1 ? '' : rest.slice(spaceIdx);
    const isValidCmd = CLI_COMMANDS_VALID[os]?.has(cmd.toLowerCase());

    return (
      <>
        <span>{leadingWs}</span>
        <span className={isValidCmd ? 'font-semibold text-emerald-300' : 'text-slate-100'}>
          {cmd}
        </span>
        <span className="text-sky-200">{args}</span>
        {ghost?.text && (
          <span data-cli-ghost="true" className="select-none text-emerald-300/45">
            {ghost.text}
          </span>
        )}
      </>
    );
  }, [value, errorSpan, os, ghost]);

  const handleKeyDownInternal = (e) => {
    // Allow Tab to accept inline CLI ghost completion when no AI fix card is overriding it
    if (e.key === 'Tab' && !effectiveAssistantHint?.suggestion && ghost?.item) {
      e.preventDefault();
      onChange?.(ghost.item.insertText || ghost.item.label);
      return;
    }
    onKeyDown?.(e);
  };

  return (
    <div className="min-w-[160px] flex-1">
      <div className="relative flex items-center">
        <div className="relative flex-1 overflow-hidden">
          <div
            aria-hidden="true"
            className="ide-editor-layer pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre font-mono text-xs sm:text-sm"
          >
            {mirrorNodes}
          </div>
          <input
            ref={inputRef}
            id="terminal-command-input"
            type="text"
            value={value}
            onFocus={() => setIsFocused(true)}
            onBlur={() => window.setTimeout(() => setIsFocused(false), 140)}
            onChange={(e) => onChange?.(e.target.value)}
            onKeyDown={handleKeyDownInternal}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={placeholder}
            style={{
              caretColor: '#34d399',
              WebkitTextFillColor: value.length > 0 ? 'transparent' : undefined,
            }}
            className="ide-editor-layer w-full bg-transparent font-mono text-xs text-transparent placeholder-slate-600 focus:outline-none sm:text-sm"
          />
        </div>

        <button
          id="terminal-run-btn"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRun?.(value);
          }}
          aria-label="Run command"
          className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
        >
          <CornerDownLeft className="h-3 w-3" />
          <span className="hidden sm:inline">Run</span>
        </button>
      </div>

      {/* Compact CLI Parameter / Flag Hint + Touch Autocomplete Chips */}
      {(paramHint || suggestions.length > 0) && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-2 flex flex-wrap items-center gap-2 text-[11px]"
        >
          {paramHint && (
            <span
              data-cli-param-hint="true"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 font-mono text-[10px] text-sky-200"
            >
              <TerminalIcon className="h-3 w-3 shrink-0 text-sky-400" />
              <strong className="text-white">{paramHint.signature}</strong>
              <span className="hidden font-sans text-slate-400 md:inline">
                — {paramHint.doc}
              </span>
            </span>
          )}
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              {suggestions.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (item.kind === 'flag') {
                      const parts = value.trimEnd().split(/\s+/);
                      parts[parts.length - 1] = item.insertText;
                      onChange?.(`${parts.join(' ')} `);
                    } else {
                      onChange?.(item.insertText || item.label);
                    }
                    inputRef?.current?.focus();
                  }}
                  className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
