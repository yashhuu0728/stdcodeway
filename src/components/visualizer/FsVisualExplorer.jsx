import { useMemo } from 'react';
import {
  FileText,
  Folder,
  FolderOpen,
  HardDrive,
  MapPin,
  Network,
  Radio,
  Trash2,
} from 'lucide-react';
import { flattenDirTree } from '../../utils/fsVisualizer';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function FsVisualExplorer({
  os,
  fs,
  cwd,
  fsDiff,
  pingViz,
  onRunCommand,
  onDismissPing,
}) {
  const items = useMemo(() => flattenDirTree(fs, os, cwd), [fs, os, cwd]);

  // Keep explorer clean & scannable: show root's relevant user subtree expanded nicely
  const visibleItems = useMemo(() => {
    const homePrefix = os === 'windows' ? 'C:\\Users\\Student' : '/home/student';
    return items.filter((it) => {
      if (it.depth === 0) return true;
      if (os === 'windows') {
        return (
          it.path === 'C:\\Users' ||
          it.path === homePrefix ||
          it.path.startsWith(`${homePrefix}\\`) ||
          it.path.startsWith('C:\\Windows') === false && it.depth <= 2
        );
      }
      return (
        it.path === '/home' ||
        it.path === homePrefix ||
        it.path.startsWith(`${homePrefix}/`) ||
        it.path === '/etc' ||
        it.path.startsWith('/etc/')
      );
    });
  }, [items, os]);

  const isLinux = os === 'linux';

  return (
    <div
      id="terminal-visual-explorer"
      className="mt-4 overflow-hidden rounded-3xl border border-sky-400/20 bg-[#080d1d]/92 p-4 shadow-xl shadow-indigo-950/25 backdrop-blur-xl sm:p-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <HardDrive className={`h-4 w-4 ${isLinux ? 'text-emerald-400' : 'text-sky-400'}`} />
          <h2 className="font-display text-sm font-extrabold text-white">
            Visual File System Explorer ({isLinux ? 'Linux Bash' : 'Windows CMD'})
          </h2>
          {fsDiff?.hasChanges && (
            <span className="animate-fs-pop rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
              {fsDiff.summary}
            </span>
          )}
        </div>

        <div className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] text-slate-300">
          <MapPin className={`h-3 w-3 shrink-0 ${isLinux ? 'text-emerald-400' : 'text-sky-400'}`} />
          <span className="truncate font-bold text-white">{cwd}</span>
        </div>
      </div>

      {/* Animated Ping Packet Flow Visualizer */}
      {pingViz && (
        <div
          id="network-packet-visualizer"
          className="animate-fade-up mt-3 rounded-2xl border border-cyan-400/35 bg-gradient-to-r from-cyan-950/45 via-slate-950/80 to-indigo-950/45 p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-200">
              <Network className="h-4 w-4 text-cyan-400" />
              ICMP Packet Flow — {pingViz.targetHost}
              <span className="font-mono text-[10px] font-normal text-slate-400">
                ({pingViz.targetIp})
              </span>
            </span>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                Avg {pingViz.avgMs} ms • {pingViz.lossPct}% loss
              </span>
              {onDismissPing && (
                <button
                  type="button"
                  onClick={onDismissPing}
                  className="text-[10px] font-semibold text-slate-400 hover:text-white"
                >
                  Hide
                </button>
              )}
            </div>
          </div>

          {/* Animated packet lane */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap sm:gap-3">
            <div className="min-w-0 max-w-[48%] shrink-0 rounded-xl border border-emerald-400/40 bg-slate-900/90 px-2.5 py-1.5 text-center font-mono text-[10px] font-bold text-emerald-300 sm:order-1 sm:max-w-none">
              <div className="truncate">{pingViz.sourceHost}</div>
              <div className="text-[9px] font-normal text-slate-500">source</div>
            </div>

            <div className="min-w-0 max-w-[48%] shrink-0 rounded-xl border border-sky-400/40 bg-slate-900/90 px-2.5 py-1.5 text-center font-mono text-[10px] font-bold text-sky-300 sm:order-3 sm:max-w-none">
              <div className="max-w-[120px] truncate">{pingViz.targetHost}</div>
              <div className="text-[9px] font-normal text-slate-500">{pingViz.targetIp}</div>
            </div>

            <div className="relative order-3 w-full space-y-2 py-1 sm:order-2 sm:w-auto sm:flex-1">
              {/* Echo Request lane */}
              <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-800/90">
                <div className="h-full w-full bg-gradient-to-r from-emerald-500/15 via-cyan-500/25 to-sky-500/15" />
                <span className="animate-packet-send absolute top-1/2 h-2.5 w-3.5 -translate-y-1/2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
              </div>
              {/* Echo Reply lane */}
              <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-800/90">
                <div className="h-full w-full bg-gradient-to-l from-pink-500/15 via-emerald-500/25 to-emerald-500/15" />
                <span className="animate-packet-reply absolute top-1/2 h-2.5 w-3.5 -translate-y-1/2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
              </div>
              <div className="flex justify-between gap-2 font-mono text-[9px] text-slate-400">
                <span className="whitespace-nowrap">→ ICMP Request</span>
                <span className="whitespace-nowrap">← Echo Reply</span>
              </div>
            </div>
          </div>

          {pingViz.packets.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {pingViz.packets.map((p) => (
                <span
                  key={p.seq}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/85 px-2 py-0.5 font-mono text-[10px] text-slate-200"
                >
                  <Radio className="h-2.5 w-2.5 text-emerald-400" />
                  #{p.seq}: {p.timeMs}ms
                  <span className="text-slate-500">TTL={p.ttl}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recently deleted animation pill */}
      {fsDiff?.removed?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {fsDiff.removed.slice(0, 5).map((r) => (
            <span
              key={r.path}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/12 px-2 py-0.5 font-mono text-[10px] text-rose-300 line-through"
            >
              <Trash2 className="h-3 w-3" />
              {r.name} (deleted)
            </span>
          ))}
        </div>
      )}

      {/* Directory & File Tree */}
      <div className="custom-scroll mt-3 max-h-[260px] space-y-0.5 overflow-y-auto rounded-2xl border border-slate-800/80 bg-slate-950/65 p-2 font-mono text-xs">
        {visibleItems.map((item) => {
          const isAdded = fsDiff?.added?.has(item.path);
          const isModified = fsDiff?.modified?.has(item.path);
          const isExec = isLinux && item.type === 'file' && item.perms.includes('x');
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => {
                if (item.type === 'dir') {
                  onRunCommand?.(`cd "${item.path}"`);
                } else {
                  onRunCommand?.(isLinux ? `cat "${item.path}"` : `type "${item.path}"`);
                }
              }}
              style={{ paddingLeft: `${8 + Math.min(item.depth, 6) * 14}px` }}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-left transition-colors hover:bg-slate-800/75 ${
                isAdded
                  ? 'animate-fs-pop border border-emerald-400/35 bg-emerald-500/10'
                  : isModified
                    ? 'animate-fs-modify border border-amber-400/35 bg-amber-500/10'
                    : item.isCwd
                      ? 'border border-sky-400/35 bg-sky-500/12'
                      : 'border border-transparent'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                {item.type === 'dir' ? (
                  item.isCwd ? (
                    <FolderOpen className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  ) : (
                    <Folder className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  )
                ) : (
                  <FileText
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isExec ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  />
                )}
                <span
                  className={`truncate ${
                    item.type === 'dir'
                      ? 'font-bold text-sky-200'
                      : isExec
                        ? 'font-semibold text-emerald-300'
                        : 'text-slate-200'
                  }`}
                >
                  {item.name}
                </span>
                {item.isCwd && (
                  <span className="shrink-0 rounded bg-sky-500/30 px-1.5 py-0.5 text-[9px] font-bold uppercase text-sky-200">
                    CWD
                  </span>
                )}
                {isAdded && (
                  <span className="shrink-0 rounded bg-emerald-500/30 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-200">
                    NEW
                  </span>
                )}
                {isModified && !isAdded && (
                  <span className="shrink-0 rounded bg-amber-500/30 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-200">
                    MOD
                  </span>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2 text-[10px] text-slate-400">
                {isLinux ? (
                  <span
                    className={`hidden rounded px-1.5 py-0.5 sm:inline ${
                      isModified
                        ? 'bg-amber-500/20 font-bold text-amber-200'
                        : isExec
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    {item.perms}
                  </span>
                ) : (
                  <span className="hidden rounded bg-slate-900 px-1.5 py-0.5 sm:inline">
                    {item.attrs}
                  </span>
                )}
                <span className="w-14 text-right text-slate-500">
                  {item.type === 'dir' ? `${item.childCount} items` : formatBytes(item.size)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
