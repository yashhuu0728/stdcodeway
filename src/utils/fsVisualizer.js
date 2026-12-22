// Virtual File System diffing, tree flattening, and ping packet animation parser
// for both Linux (Bash) and Windows (CMD) terminals.

function joinPath(base, name, os) {
  if (os === 'windows') {
    if (!base) return name;
    return base.endsWith('\\') ? `${base}${name}` : `${base}\\${name}`;
  }
  if (!base || base === '/') return `/${name}`;
  return `${base}/${name}`;
}

function collectPaths(node, currentPath, os, out = new Map()) {
  if (!node) return out;
  out.set(currentPath, {
    type: node.type,
    perms: node.perms || '',
    attrs: node.attrs || '',
    size: node.size ?? 0,
    content: node.content ?? '',
    owner: node.owner || '',
  });
  if (node.type === 'dir' && node.children) {
    for (const [childName, childNode] of Object.entries(node.children)) {
      const childPath = joinPath(currentPath, childName, os);
      collectPaths(childNode, childPath, os, out);
    }
  }
  return out;
}

export function diffFileSystems(prevFs, nextFs, os) {
  const rootPath = os === 'windows' ? 'C:' : '/';
  const prevMap = collectPaths(prevFs, rootPath, os);
  const nextMap = collectPaths(nextFs, rootPath, os);

  const added = new Set();
  const modified = new Set();
  const removed = [];

  for (const [path, info] of nextMap.entries()) {
    if (!prevMap.has(path)) {
      added.add(path);
    } else {
      const old = prevMap.get(path);
      if (
        old.perms !== info.perms ||
        old.attrs !== info.attrs ||
        old.size !== info.size ||
        old.content !== info.content
      ) {
        modified.add(path);
      }
    }
  }

  for (const [path, info] of prevMap.entries()) {
    if (!nextMap.has(path)) {
      const parts = path.split(os === 'windows' ? '\\' : '/');
      removed.push({ path, name: parts[parts.length - 1] || path, type: info.type });
    }
  }

  const events = [];
  if (added.size > 0) events.push(`${added.size} created`);
  if (modified.size > 0) events.push(`${modified.size} updated`);
  if (removed.length > 0) events.push(`${removed.length} deleted`);

  return {
    added,
    modified,
    removed,
    summary: events.join(' • '),
    hasChanges: added.size > 0 || modified.size > 0 || removed.length > 0,
  };
}

export function flattenDirTree(fs, os, cwd) {
  const rootPath = os === 'windows' ? 'C:' : '/';
  const items = [];
  const normCwd = (cwd || rootPath).replace(/[\\/]+$/, '') || rootPath;

  const visit = (node, name, path, depth) => {
    const isDir = node.type === 'dir';
    const isCwd = path === normCwd || (os === 'windows' && path.toLowerCase() === normCwd.toLowerCase());
    items.push({
      name,
      path,
      depth,
      type: node.type,
      perms: node.perms || (isDir ? 'drwxr-xr-x' : '-rw-r--r--'),
      attrs: node.attrs || (isDir ? 'D' : 'A'),
      size: node.size ?? 0,
      owner: node.owner || (os === 'windows' ? 'Student' : 'student'),
      isCwd,
      childCount: isDir ? Object.keys(node.children || {}).length : 0,
    });
    if (isDir && node.children) {
      const entries = Object.entries(node.children).sort(([aN, a], [bN, b]) => {
        if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
        return aN.localeCompare(bN);
      });
      for (const [childName, childNode] of entries) {
        visit(childNode, childName, joinPath(path, childName, os), depth + 1);
      }
    }
  };

  if (fs) {
    visit(fs, rootPath, rootPath, 0);
  }
  return items;
}

export function parsePingAnimation(cmd, stdout, os) {
  if (!cmd || !stdout) return null;
  const trimmed = cmd.trim();
  if (!/^ping(\s|$)/i.test(trimmed)) return null;

  // Header line: Linux `PING google.com (142.250.190.46)` | Windows `Pinging google.com [142.250.190.46]`
  const headerLinux = stdout.match(/^PING\s+(\S+)\s+\(([^)]+)\)/m);
  const headerWin = stdout.match(/^Pinging\s+(\S+)\s+\[([^\]]+)\]/m);
  const host = headerLinux?.[1] || headerWin?.[1] || '';
  const ip = headerLinux?.[2] || headerWin?.[2] || '';
  if (!host) return null;

  const packets = [];
  if (os === 'linux') {
    const re = /(\d+)\s+bytes from [^:]+:\s+icmp_seq=(\d+)\s+ttl=(\d+)\s+time=([\d.]+)\s*ms/g;
    let m;
    while ((m = re.exec(stdout)) !== null) {
      packets.push({
        bytes: Number(m[1]),
        seq: Number(m[2]),
        ttl: Number(m[3]),
        timeMs: Number(m[4]),
      });
    }
  } else {
    const re = /Reply from [^:]+:\s+bytes=(\d+)\s+time[=<]([\d.]+)ms\s+TTL=(\d+)/gi;
    let m;
    let seq = 1;
    while ((m = re.exec(stdout)) !== null) {
      packets.push({
        bytes: Number(m[1]),
        seq: seq++,
        timeMs: Number(m[2]),
        ttl: Number(m[3]),
      });
    }
  }

  const lossMatch = stdout.match(/(\d+)%\s+(?:packet\s+)?loss/i);
  const lossPct = lossMatch ? Number(lossMatch[1]) : 0;
  const avgMs = packets.length
    ? Number((packets.reduce((s, p) => s + p.timeMs, 0) / packets.length).toFixed(1))
    : 0;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sourceHost: os === 'linux' ? 'student@stdcodeway' : 'STDCODEWAY-PC',
    targetHost: host,
    targetIp: ip,
    os,
    packets,
    lossPct,
    avgMs,
  };
}
