// Live AI Command Assistant for both Linux (Bash) and Windows (CMD).
// Detects wrong OS commands, typos, lookalike characters, invalid flags, and syntax mistakes.

const LINUX_COMMANDS = [
  'help', 'clear', 'pwd', 'ls', 'cd', 'mkdir', 'touch', 'cat', 'echo', 'rm', 'rmdir',
  'cp', 'mv', 'head', 'tail', 'wc', 'grep', 'find', 'chmod', 'chown', 'stat', 'file',
  'tree', 'whoami', 'id', 'hostname', 'uname', 'date', 'uptime', 'df', 'free', 'ps',
  'top', 'kill', 'env', 'export', 'which', 'history', 'man', 'apt', 'apt-get', 'sudo',
  'ip', 'ifconfig', 'ping', 'netstat', 'curl', 'ssh', 'traceroute', 'nslookup', 'dig',
  'tar', 'exit',
];

const WINDOWS_COMMANDS = [
  'help', 'cls', 'cd', 'chdir', 'dir', 'md', 'mkdir', 'rd', 'rmdir', 'type', 'echo',
  'copy', 'xcopy', 'robocopy', 'move', 'ren', 'rename', 'del', 'erase', 'findstr',
  'find', 'fc', 'attrib', 'tree', 'where', 'whoami', 'hostname', 'ver', 'date', 'time',
  'set', 'path', 'systeminfo', 'tasklist', 'taskkill', 'ipconfig', 'ping', 'tracert',
  'nslookup', 'netsh', 'netstat', 'arp', 'chkdsk', 'sfc', 'diskpart', 'shutdown',
  'color', 'title', 'doskey', 'exit',
  'gcc', 'g++', 'javac', 'java', 'python', 'python3', 'pip', 'pip3',
  'node', 'npm', 'npx', 'start',
];

const LINUX_BLOCKED_RUNTIMES = new Set([
  'gcc', 'g++', 'clang', 'cc', 'javac', 'java', 'python', 'python3',
  'pip', 'pip3', 'node', 'npm', 'npx', 'deno', 'bun', 'go', 'rustc',
  'cargo', 'php', 'ruby', 'perl',
]);

const CROSS_OS_TO_WINDOWS = {
  ls: { target: 'dir', reason: '`ls` is a Linux command. Windows CMD uses `dir` to list files.' },
  pwd: { target: 'cd', reason: '`pwd` is Linux-only. In Windows CMD, run `cd` with no arguments to print the current folder.' },
  clear: { target: 'cls', reason: '`clear` is a Linux/Bash command. Windows CMD uses `cls` to clear the screen.' },
  cat: { target: 'type', reason: '`cat` is Linux-only. Windows CMD uses `type <file>` to display file contents.' },
  rm: { target: 'del', reason: '`rm` is a Linux command. Windows CMD uses `del <file>` (or `rd /s <folder>` for directories).' },
  cp: { target: 'copy', reason: '`cp` is Linux-only. Windows CMD uses `copy <source> <dest>`.' },
  mv: { target: 'move', reason: '`mv` is Linux-only. Windows CMD uses `move <source> <dest>`.' },
  grep: { target: 'findstr', reason: '`grep` is a Linux utility. Windows CMD uses `findstr "text" <file>`.' },
  ifconfig: { target: 'ipconfig', reason: '`ifconfig` is a Linux command. Windows CMD uses `ipconfig`.' },
  ip: { target: 'ipconfig', reason: '`ip` is a Linux networking tool. Windows CMD uses `ipconfig`.' },
  traceroute: { target: 'tracert', reason: 'Linux calls it `traceroute`, while Windows CMD uses `tracert`.' },
  ps: { target: 'tasklist', reason: '`ps` is Linux-only. Windows CMD uses `tasklist` to view running processes.' },
  kill: { target: 'taskkill /PID', reason: '`kill` is Linux-only. Windows CMD uses `taskkill /PID <id> /F`.' },
  which: { target: 'where', reason: '`which` is Linux-only. Windows CMD uses `where <command>`.' },
  uname: { target: 'systeminfo', reason: '`uname` is a Linux command. Windows CMD uses `systeminfo` or `ver`.' },
  man: { target: 'help', reason: '`man` is Linux-only. Windows CMD uses `help` or `<command> /?`.' },
  export: { target: 'set', reason: '`export` is Bash syntax. Windows CMD uses `set KEY=value`.' },
  touch: { target: 'type nul >', reason: '`touch` does not exist in CMD. Use `type nul > filename.txt` to create an empty file.' },
  chmod: { target: 'attrib', reason: '`chmod` is Linux permissions syntax. Windows CMD uses `attrib` for basic file attributes.' },
  env: { target: 'set', reason: '`env` is Linux-only. Windows CMD uses `set` with no arguments to list variables.' },
};

const CROSS_OS_TO_LINUX = {
  dir: { target: 'ls', reason: '`dir` is the Windows CMD command. In Linux Bash, use `ls` (or `ls -la`).' },
  cls: { target: 'clear', reason: '`cls` is Windows CMD-only. In Linux Bash, use `clear`.' },
  ipconfig: { target: 'ip addr', reason: '`ipconfig` is a Windows command. Linux uses `ip addr` (or `ifconfig`).' },
  del: { target: 'rm', reason: '`del` is Windows CMD-only. Linux uses `rm <file>` (or `rm -r <dir>`).' },
  erase: { target: 'rm', reason: '`erase` is Windows CMD-only. Linux uses `rm <file>`.' },
  type: { target: 'cat', reason: 'In CMD, `type` prints files. In Linux Bash, use `cat <file>`.' },
  copy: { target: 'cp', reason: '`copy` is Windows CMD-only. Linux uses `cp <source> <dest>`.' },
  xcopy: { target: 'cp -r', reason: '`xcopy` is Windows-only. Linux uses `cp -r <source> <dest>`.' },
  robocopy: { target: 'cp -r', reason: '`robocopy` is Windows-only. Linux uses `cp -r` (or `rsync`).' },
  move: { target: 'mv', reason: '`move` is Windows CMD-only. Linux uses `mv <source> <dest>`.' },
  ren: { target: 'mv', reason: '`ren` is Windows CMD-only. Linux renames files with `mv old new`.' },
  rename: { target: 'mv', reason: '`rename` syntax differs in Linux. Use `mv old new` to rename.' },
  md: { target: 'mkdir', reason: '`md` is a Windows shorthand. Linux uses `mkdir <folder>`.' },
  rd: { target: 'rmdir', reason: '`rd` is Windows CMD-only. Linux uses `rmdir` (or `rm -r`).' },
  findstr: { target: 'grep', reason: '`findstr` is Windows-only. Linux uses `grep "text" <file>`.' },
  tracert: { target: 'traceroute', reason: 'Windows calls it `tracert`. Linux uses `traceroute`.' },
  tasklist: { target: 'ps aux', reason: '`tasklist` is Windows-only. Linux uses `ps aux` to list processes.' },
  taskkill: { target: 'kill', reason: '`taskkill` is Windows-only. Linux uses `kill <PID>` (or `kill -9 <PID>`).' },
  systeminfo: { target: 'uname -a', reason: '`systeminfo` is Windows-only. Linux uses `uname -a` (plus `df -h`, `free -h`).' },
  where: { target: 'which', reason: '`where` is Windows-only. Linux uses `which <command>`.' },
  ver: { target: 'uname -a', reason: '`ver` is Windows CMD-only. Linux uses `uname -a` or `cat /etc/os-release`.' },
  set: { target: 'env', reason: 'In Windows CMD, `set` shows environment variables. In Linux Bash, use `env` (or `export KEY=val`).' },
  attrib: { target: 'chmod', reason: '`attrib` is Windows-only. Linux changes file permissions with `chmod`.' },
};

const VALID_LINUX_FLAGS = {
  ls: new Set(['l', 'a', 'h', 'R', 'la', 'al', 'lh', 'hl', 'lah', 'lha']),
  mkdir: new Set(['p', 'v']),
  cat: new Set(['n']),
  rm: new Set(['r', 'R', 'f', 'rf', 'fr', 'i']),
  cp: new Set(['r', 'R', 'v', 'i']),
  grep: new Set(['i', 'n', 'r', 'v', 'c', 'in', 'ni', 'rn', 'ir']),
  head: new Set(['n']),
  tail: new Set(['n']),
  wc: new Set(['l', 'w', 'c']),
  uname: new Set(['a', 'r', 's', 'm']),
  df: new Set(['h']),
  free: new Set(['h', 'm', 'g']),
  ping: new Set(['c']),
  curl: new Set(['I', 's', 'v', 'L']),
  netstat: new Set(['t', 'u', 'l', 'n', 'a', 'r', 'tuln', 'tulpn', 'an']),
  kill: new Set(['9', '15']),
  find: new Set(['name', 'type']),
  tar: new Set(['c', 'x', 'z', 'f', 'v', 't', 'czf', 'xzf', 'tf']),
};

const VALID_WINDOWS_SWITCHES = {
  dir: new Set(['/w', '/p', '/a', '/s', '/b']),
  rd: new Set(['/s', '/q']),
  rmdir: new Set(['/s', '/q']),
  del: new Set(['/f', '/q', '/s', '/p']),
  erase: new Set(['/f', '/q', '/s']),
  ipconfig: new Set(['/all', '/release', '/renew', '/flushdns', '/displaydns']),
  findstr: new Set(['/i', '/n', '/s', '/r']),
  tree: new Set(['/f', '/a']),
  xcopy: new Set(['/s', '/e', '/i', '/y']),
  tasklist: new Set(['/fi', '/v']),
  taskkill: new Set(['/pid', '/im', '/f']),
  sfc: new Set(['/scannow']),
  shutdown: new Set(['/s', '/r', '/a', '/t']),
  netstat: new Set(['-ano', '-an', '-r', '-b']),
  arp: new Set(['-a', '-d']),
  ping: new Set(['-n', '-t', '-a']),
  tracert: new Set(['-d', '-h']),
  cd: new Set(['/d']),
};

const LOOKALIKE_FIXES = [
  { re: /^1s(\b|$)/i, fix: (s) => s.replace(/^1s/i, 'ls'), why: 'You typed the digit `1` instead of lowercase letter `l` in `ls`.' },
  { re: /^c1s(\b|$)/i, fix: (s) => s.replace(/^c1s/i, 'cls'), why: 'You typed the digit `1` instead of letter `l` in `cls`.' },
  { re: /^c1ear(\b|$)/i, fix: (s) => s.replace(/^c1ear/i, 'clear'), why: 'You typed the digit `1` instead of letter `l` in `clear`.' },
  { re: /^sl(\b|$)/i, fix: (s) => s.replace(/^sl/i, 'ls'), why: '`sl` is a classic typo for `ls` (list directory contents).' },
  { re: /^de1(\b|$)/i, fix: (s) => s.replace(/^de1/i, 'del'), why: 'You typed digit `1` instead of letter `l` in `del`.' },
];

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function findClosest(word, list, maxDist = 2) {
  let best = null;
  let bestDist = maxDist + 1;
  for (const candidate of list) {
    if (candidate === word) return null;
    const d = levenshtein(word, candidate);
    if (d < bestDist) {
      bestDist = d;
      best = candidate;
    }
  }
  return best;
}

export function analyzeTerminalInput(rawInput, os = 'linux') {
  const input = rawInput.trim();
  if (!input) return null;

  // 1. Check unclosed quotes
  const doubleCount = (input.match(/"/g) || []).length;
  const singleCount = (input.match(/'/g) || []).length;
  if (doubleCount % 2 !== 0) {
    return {
      kind: 'syntax',
      suggestion: `${input}"`,
      reason: 'Unclosed double quote (`"`) detected.',
      tip: 'Always pair opening and closing quotes around text or filenames with spaces.',
    };
  }
  if (singleCount % 2 !== 0 && os === 'linux') {
    return {
      kind: 'syntax',
      suggestion: `${input}'`,
      reason: 'Unclosed single quote (`\'`) detected.',
      tip: 'Close the quote before pressing Enter.',
    };
  }

  // 2. Check lookalike character typos (1s -> ls, c1s -> cls, etc.)
  for (const rule of LOOKALIKE_FIXES) {
    if (rule.re.test(input)) {
      return {
        kind: 'lookalike',
        suggestion: rule.fix(input),
        reason: rule.why,
        tip: 'Watch out for lookalike digits like `1`/`0` vs letters `l`/`O`.',
      };
    }
  }

  const parts = input.split(/\s+/);
  let head = parts[0];
  let rest = parts.slice(1);
  let hasSudo = false;
  if (os === 'linux' && head === 'sudo' && rest.length > 0) {
    hasSudo = true;
    head = rest[0];
    rest = rest.slice(1);
  }
  const headLower = head.toLowerCase();
  const restStr = rest.join(' ');
  const prefix = hasSudo ? 'sudo ' : '';

  // 2b. Enforce strict OS isolation: block programming runtimes in Linux (Bash)
  if (os === 'linux' && LINUX_BLOCKED_RUNTIMES.has(headLower)) {
    return {
      kind: 'switch-os',
      switchOs: 'windows',
      suggestion: input,
      reason: `Linux (Bash) mode only supports Linux-native OS commands. "${head}" is a programming runtime/compiler available in the Windows (CMD) tab.`,
      tip: 'Click "Switch to Windows (CMD)" to run C, C++, Java, Python, Node.js, HTML & CSS.',
    };
  }

  // 3. Common Bash spacing mistakes
  if (os === 'linux' && head === 'cd..') {
    return {
      kind: 'syntax',
      suggestion: 'cd ..',
      reason: 'Linux Bash requires a space between `cd` and `..`.',
      tip: 'Unlike Windows CMD, Bash treats `cd..` as a single unknown command name.',
    };
  }
  if (os === 'linux' && head === 'cd/') {
    return {
      kind: 'syntax',
      suggestion: 'cd /',
      reason: 'Add a space between `cd` and `/` to jump to the root directory.',
      tip: 'Bash separates commands and arguments with spaces.',
    };
  }

  // 4. Cross-OS command detection
  if (os === 'windows' && CROSS_OS_TO_WINDOWS[headLower]) {
    const info = CROSS_OS_TO_WINDOWS[headLower];
    let suggestedRest = restStr;
    if (headLower === 'ls' && rest.includes('-la')) suggestedRest = '/a';
    if (headLower === 'ls' && rest.includes('-l')) suggestedRest = '';
    if (headLower === 'rm' && rest.includes('-rf')) {
      return {
        kind: 'wrong-os',
        suggestion: `rd /s /q ${rest.filter((r) => !r.startsWith('-')).join(' ')}`.trim(),
        reason: '`rm -rf` is Linux syntax. In Windows CMD, use `rd /s /q` for folders or `del` for files.',
        tip: 'Press Tab or click Apply Fix to convert automatically.',
      };
    }
    return {
      kind: 'wrong-os',
      suggestion: `${info.target}${suggestedRest ? ' ' + suggestedRest : ''}`.trim(),
      reason: info.reason,
      tip: 'Press Tab or click Apply Fix to switch to the Windows CMD equivalent.',
    };
  }

  if (os === 'linux' && CROSS_OS_TO_LINUX[headLower]) {
    const info = CROSS_OS_TO_LINUX[headLower];
    let suggestedRest = restStr;
    if (headLower === 'ipconfig' && restStr.toLowerCase() === '/all') suggestedRest = '';
    if (headLower === 'dir' && restStr.toLowerCase() === '/a') suggestedRest = '-la';
    if (headLower === 'ping' && rest.includes('-n')) {
      suggestedRest = rest.map((t) => (t === '-n' ? '-c' : t)).join(' ');
    }
    return {
      kind: 'wrong-os',
      suggestion: `${prefix}${info.target}${suggestedRest ? ' ' + suggestedRest : ''}`.trim(),
      reason: info.reason,
      tip: 'Press Tab or click Apply Fix to switch to the Linux Bash equivalent.',
    };
  }

  // 5. Wrong OS flag style or letter O instead of 0
  if (os === 'linux' && head === 'chmod' && rest[0] && /[oO]/.test(rest[0]) && /^[0-7oO]{3}$/.test(rest[0])) {
    const fixedMode = rest[0].replace(/[oO]/g, '0');
    return {
      kind: 'lookalike',
      suggestion: `${prefix}chmod ${fixedMode}${rest[1] ? ' ' + rest.slice(1).join(' ') : ''}`,
      reason: `Used letter \`O\` instead of digit \`0\` in permission mode \`${rest[0]}\`.`,
      tip: 'Octal chmod permissions only use digits 0–7 (e.g. `chmod 755` or `chmod 644`).',
    };
  }

  if (os === 'linux' && head === 'ping' && rest.some((r) => r.toLowerCase() === '-n')) {
    return {
      kind: 'invalid-flag',
      suggestion: `${prefix}ping ${rest.map((r) => (r.toLowerCase() === '-n' ? '-c' : r)).join(' ')}`,
      reason: 'In Linux, `ping` uses `-c <count>` (not `-n`, which is Windows CMD).',
      tip: 'Example: `ping -c 4 google.com`',
    };
  }

  if (os === 'windows' && headLower === 'ping' && rest.some((r) => r.toLowerCase() === '-c')) {
    return {
      kind: 'invalid-flag',
      suggestion: `ping ${rest.map((r) => (r.toLowerCase() === '-c' ? '-n' : r)).join(' ')}`,
      reason: 'In Windows CMD, `ping` uses `-n <count>` (not `-c`, which is Linux).',
      tip: 'Example: `ping -n 4 google.com`',
    };
  }

  if (os === 'windows' && headLower === 'ipconfig' && rest.some((r) => r.startsWith('-'))) {
    const fixed = rest.map((r) => (r.startsWith('-') ? '/' + r.slice(1) : r)).join(' ');
    return {
      kind: 'invalid-flag',
      suggestion: `ipconfig ${fixed}`,
      reason: 'Windows `ipconfig` switches start with a forward slash (`/`), not `-`.',
      tip: 'Use `ipconfig /all`, `/flushdns`, `/release`, or `/renew`.',
    };
  }

  if (os === 'windows' && headLower === 'dir' && rest.some((r) => /^-[a-zA-Z]+$/.test(r))) {
    const fixed = rest.map((r) => (/^-[a-zA-Z]+$/.test(r) ? '/' + r.slice(1) : r)).join(' ');
    return {
      kind: 'invalid-flag',
      suggestion: `dir ${fixed}`,
      reason: 'Windows `dir` uses forward-slash switches like `/a`, `/w`, `/s`, `/b`.',
      tip: 'Replace `-` with `/` for Windows CMD options.',
    };
  }

  if (os === 'linux' && head === 'ls' && rest.some((r) => /^\/[a-zA-Z]+$/.test(r))) {
    const fixed = rest.map((r) => (/^\/[a-zA-Z]+$/.test(r) ? '-' + r.slice(1) : r)).join(' ');
    return {
      kind: 'invalid-flag',
      suggestion: `${prefix}ls ${fixed}`,
      reason: 'Linux uses hyphens (`-`) for flags, not Windows-style slashes (`/`).',
      tip: 'Try `ls -la` or `ls -lh`.',
    };
  }

  // 6. Validate flags for known commands
  if (os === 'linux' && VALID_LINUX_FLAGS[head]) {
    const allowed = VALID_LINUX_FLAGS[head];
    for (const arg of rest) {
      if (arg.startsWith('-') && arg.length > 1 && arg !== '--') {
        const cleanFlag = arg.replace(/^-+/, '');
        if (!allowed.has(cleanFlag) && !cleanFlag.split('').every((c) => allowed.has(c))) {
          const fallback = Array.from(allowed)[0];
          const fixedRest = rest.map((a) => (a === arg ? `-${fallback}` : a)).join(' ');
          return {
            kind: 'invalid-flag',
            suggestion: `${prefix}${head} ${fixedRest}`,
            reason: `Flag \`${arg}\` is not recognized for \`${head}\`.`,
            tip: `Valid options include: ${Array.from(allowed).slice(0, 5).map((f) => `-${f}`).join(', ')}`,
          };
        }
      }
    }
  }

  if (os === 'windows' && VALID_WINDOWS_SWITCHES[headLower]) {
    const allowed = VALID_WINDOWS_SWITCHES[headLower];
    for (const arg of rest) {
      const low = arg.toLowerCase();
      if ((low.startsWith('/') && low.length > 1 && !low.includes('\\')) || (headLower === 'ipconfig' && low.startsWith('-'))) {
        if (!allowed.has(low)) {
          const fallback = Array.from(allowed)[0];
          const fixedRest = rest.map((a) => (a === arg ? fallback : a)).join(' ');
          return {
            kind: 'invalid-flag',
            suggestion: `${headLower} ${fixedRest}`,
            reason: `Switch \`${arg}\` is not valid for \`${headLower}\`.`,
            tip: `Valid switches: ${Array.from(allowed).slice(0, 5).join(', ')}`,
          };
        }
      }
    }
  }

  // 7. Missing required arguments
  const cmdList = os === 'linux' ? LINUX_COMMANDS : WINDOWS_COMMANDS;
  if (os === 'linux' && cmdList.includes(head)) {
    if (head === 'mkdir' && rest.length === 0) {
      return { kind: 'syntax', suggestion: 'mkdir my-folder', reason: '`mkdir` needs a folder name.', tip: 'Example: `mkdir practice` or `mkdir -p a/b`.' };
    }
    if (head === 'touch' && rest.length === 0) {
      return { kind: 'syntax', suggestion: 'touch notes.txt', reason: '`touch` needs a filename to create.', tip: 'Example: `touch notes.txt`.' };
    }
    if (head === 'chmod' && rest.length === 1) {
      return { kind: 'syntax', suggestion: `chmod 755 ${rest[0]}`, reason: '`chmod` requires both a permission mode and a file path.', tip: 'Example: `chmod +x projects/deploy.sh` or `chmod 644 welcome.txt`.' };
    }
    if (head === 'cp' && rest.length === 1) {
      return { kind: 'syntax', suggestion: `cp ${rest[0]} backup.txt`, reason: '`cp` requires both a source and destination path.', tip: 'Example: `cp welcome.txt copy.txt`.' };
    }
    if (head === 'mv' && rest.length === 1) {
      return { kind: 'syntax', suggestion: `mv ${rest[0]} new-name.txt`, reason: '`mv` requires both a source and destination path.', tip: 'Example: `mv old.txt new.txt`.' };
    }
    if (head === 'apt' && rest.length === 0) {
      return { kind: 'syntax', suggestion: 'apt update', reason: '`apt` needs an action such as `update`, `install`, `remove`, or `search`.', tip: 'Remember to prefix system installs with `sudo`.' };
    }
  }

  // 8. Check command typo via Levenshtein distance
  if (!cmdList.includes(headLower)) {
    const closest = findClosest(headLower, cmdList, 2);
    if (closest) {
      return {
        kind: 'typo',
        suggestion: `${prefix}${closest}${restStr ? ' ' + restStr : ''}`,
        reason: `Unknown ${os === 'linux' ? 'Linux' : 'Windows'} command \`${head}\`. Did you mean \`${closest}\`?`,
        tip: 'Press Tab or click Apply Fix to correct the spelling instantly.',
      };
    }
  }

  return null;
}
