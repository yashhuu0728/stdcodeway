import { useMemo, useState } from 'react';
import { Box, Code2, Layers, X } from 'lucide-react';
import {
  extractInlineStyles,
  inspectNodeStyles,
  parseDomTree,
} from '../../utils/webVisualizer';

function formatDim(v) {
  if (v === undefined || v === null) return '0';
  return String(v);
}

export default function WebDomBoxVisualizer({
  mode, // 'html' | 'css'
  htmlCode,
  cssCode,
  onHighlightLine,
  onClose,
}) {
  const combinedCss = useMemo(() => {
    const inline = mode === 'html' ? extractInlineStyles(htmlCode) : '';
    return [cssCode || '', inline].filter(Boolean).join('\n');
  }, [mode, htmlCode, cssCode]);

  const { flat } = useMemo(() => parseDomTree(htmlCode), [htmlCode]);
  const [selectedId, setSelectedId] = useState(null);

  const selectedEntry = useMemo(() => {
    if (!flat.length) return null;
    return flat.find((e) => e.node.id === selectedId) || flat.find((e) => e.node.tag !== 'html' && e.node.tag !== 'head' && e.node.tag !== 'style') || flat[0];
  }, [flat, selectedId]);

  const inspected = useMemo(
    () => inspectNodeStyles(selectedEntry?.node || null, combinedCss),
    [selectedEntry, combinedCss]
  );

  const { margin, border, padding, content } = inspected.boxModel;

  return (
    <div
      id="web-dom-box-visualizer"
      className="animate-fade-up border-t border-sky-400/25 bg-[#070d1f] p-3.5 sm:p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-white sm:text-sm">
            <Box className="h-4 w-4 text-sky-400" />
            DOM Tree &amp; CSS Box Model Visualizer
          </span>
          <span className="rounded-full bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-sky-300">
            {mode === 'html' ? 'HTML + Styles' : 'CSS + Preview DOM'}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close DOM and CSS visualizer"
          className="rounded-lg border border-slate-800 p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {/* DOM Tree Inspector */}
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/55 p-3">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <Code2 className="h-3.5 w-3.5 text-emerald-400" />
              Interactive DOM Tree
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              Click or hover to highlight
            </span>
          </div>

          {flat.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-800 py-5 text-center font-mono text-[11px] text-slate-500">
              Write HTML tags to inspect the live DOM tree.
            </p>
          ) : (
            <div className="custom-scroll max-h-[260px] space-y-1 overflow-y-auto pr-1">
              {flat.map(({ node, depth }) => {
                const isSelected = selectedEntry?.node.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onMouseEnter={() => {
                      if (mode === 'html') onHighlightLine?.(node.startLine);
                    }}
                    onMouseLeave={() => {
                      if (mode === 'html') onHighlightLine?.(selectedEntry?.node.startLine || null);
                    }}
                    onClick={() => {
                      setSelectedId(node.id);
                      if (mode === 'html') onHighlightLine?.(node.startLine);
                    }}
                    style={{ paddingLeft: `${10 + depth * 16}px` }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors ${
                      isSelected
                        ? 'border-sky-400/60 bg-sky-500/18 text-white'
                        : 'border-transparent text-slate-300 hover:border-slate-700 hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="min-w-0 truncate">
                      <span className="text-slate-500">&lt;</span>
                      <span className="font-bold text-pink-300">{node.tag}</span>
                      {node.idAttr && (
                        <span className="text-amber-300">#{node.idAttr}</span>
                      )}
                      {node.classes.map((c) => (
                        <span key={c} className="text-emerald-300">
                          .{c}
                        </span>
                      ))}
                      <span className="text-slate-500">&gt;</span>
                      {node.text && (
                        <span className="ml-1.5 font-sans text-[11px] text-slate-400">
                          {node.text}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 rounded bg-slate-950/80 px-1.5 py-0.5 text-[9px] font-semibold text-slate-400">
                      L{node.startLine}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* CSS Box Model & Matched Rules */}
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/55 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Layers className="h-3.5 w-3.5 text-amber-400" />
                CSS Box Model
              </h3>
              {selectedEntry && (
                <span className="rounded bg-slate-950 px-2 py-0.5 font-mono text-[10px] font-bold text-pink-300">
                  &lt;{selectedEntry.node.tag}
                  {selectedEntry.node.idAttr ? `#${selectedEntry.node.idAttr}` : ''}
                  {selectedEntry.node.classes.length ? `.${selectedEntry.node.classes[0]}` : ''}&gt;
                </span>
              )}
            </div>

            {/* Layered Box Model Diagram */}
            <div className="mx-auto max-w-[330px] rounded-xl border border-dashed border-amber-400/70 bg-amber-500/12 p-2 text-center font-mono text-[10px] text-amber-200">
              <div className="flex items-center justify-between px-1">
                <span className="text-[9px] font-bold uppercase opacity-80">margin</span>
                <span>{formatDim(margin.top)}</span>
                <span className="w-8" />
              </div>
              <div className="mt-1 flex items-center gap-1">
                <span className="w-6 shrink-0">{formatDim(margin.left)}</span>
                <div className="flex-1 rounded-lg border border-yellow-300/80 bg-yellow-400/15 p-2 text-yellow-200">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[9px] font-bold uppercase opacity-80">border</span>
                    <span>{formatDim(border.top)}</span>
                    <span className="w-7" />
                  </div>
                  <div className="mt-1 flex items-center gap-1">
                    <span className="w-5 shrink-0">{formatDim(border.left)}</span>
                    <div className="flex-1 rounded-md border border-dashed border-emerald-400/80 bg-emerald-500/15 p-2 text-emerald-200">
                      <div className="flex items-center justify-between px-0.5">
                        <span className="text-[9px] font-bold uppercase opacity-80">padding</span>
                        <span>{formatDim(padding.top)}</span>
                        <span className="w-7" />
                      </div>
                      <div className="mt-1 flex items-center gap-1">
                        <span className="w-5 shrink-0">{formatDim(padding.left)}</span>
                        <div className="flex-1 rounded border border-sky-400/80 bg-sky-500/25 px-2 py-2.5 font-bold text-white">
                          {formatDim(content.width)} × {formatDim(content.height)}
                        </div>
                        <span className="w-5 shrink-0">{formatDim(padding.right)}</span>
                      </div>
                      <div className="mt-1">{formatDim(padding.bottom)}</div>
                    </div>
                    <span className="w-5 shrink-0">{formatDim(border.right)}</span>
                  </div>
                  <div className="mt-1">{formatDim(border.bottom)}</div>
                </div>
                <span className="w-6 shrink-0">{formatDim(margin.right)}</span>
              </div>
              <div className="mt-1">{formatDim(margin.bottom)}</div>
            </div>
          </div>

          {/* Matched CSS Rules & Specificity */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/55 p-3">
            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Matched CSS Rules &amp; Specificity ({inspected.rules.length})
            </h3>
            {inspected.rules.length === 0 ? (
              <p className="font-mono text-[11px] text-slate-500">
                No custom CSS rules matched this element (using browser defaults).
              </p>
            ) : (
              <div className="custom-scroll max-h-[140px] space-y-1.5 overflow-y-auto pr-1">
                {inspected.rules.map((r, idx) => (
                  <div
                    key={`${r.selector}-${idx}`}
                    className="rounded-lg border border-slate-800 bg-slate-950/80 p-2 font-mono text-[11px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-bold text-sky-300">{r.selector}</span>
                      <span className="shrink-0 rounded bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-bold text-violet-200">
                        {r.specificityLabel}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] text-slate-300">
                      {Object.entries(r.declarations).map(([prop, val]) => (
                        <span key={prop}>
                          <span className="text-pink-300">{prop}</span>: {val};
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
