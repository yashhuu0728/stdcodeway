// Dual virtual filesystem + authentic Bash (Linux) and CMD (Windows) command simulators.
// All execution is 100% client-side and safe.
import { simulateCode } from './codeRunner.js';
import { validateCodeStrict } from './strictValidator.js';

const LINUX_BLOCKED_RUNTIMES = new Set([
  'gcc', 'g++', 'clang', 'cc', 'javac', 'java', 'python', 'python3',
  'pip', 'pip3', 'node', 'npm', 'npx', 'deno', 'bun', 'go', 'rustc',
  'cargo', 'php', 'ruby', 'perl',
]);

function resolveSimIp(host) {
  const clean = host.toLowerCase();
  const known = {
    localhost: '127.0.0.1',
    '127.0.0.1': '127.0.0.1',
    'stdcodeway.vercel.app': '76.76.21.21',
    'google.com': '142.250.190.46',
    'www.google.com': '142.250.190.46',
    'github.com': '140.82.121.3',
    'example.com': '93.184.216.34',
    '8.8.8.8': '8.8.8.8',
    '1.1.1.1': '1.1.1.1',
  };
  if (known[clean]) return known[clean];
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(clean)) return clean;
  let hash = 0;
  for (let i = 0; i < clean.length; i++) hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  return `93.${(hash % 200) + 20}.${((hash >> 8) % 220) + 10}.${((hash >> 16) % 240) + 2}`;
}

function parsePingArgs(args, os) {
  let count = 4;
  let continuous = false;
  let host = '';
  const countFlag = os === 'windows' ? '-n' : '-c';
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const low = a.toLowerCase();
    if (low === countFlag) {
      const val = parseInt(args[i + 1], 10);
      if (!Number.isNaN(val)) count = Math.min(8, Math.max(1, val));
      i++;
      continue;
    }
    if (low.startsWith(countFlag) && /^\d+$/.test(low.slice(2))) {
      count = Math.min(8, Math.max(1, parseInt(low.slice(2), 10)));
      continue;
    }
    if (low.startsWith('--count=')) {
      const val = parseInt(low.slice(8), 10);
      if (!Number.isNaN(val)) count = Math.min(8, Math.max(1, val));
      continue;
    }
    if (low === '--count') {
      const val = parseInt(args[i + 1], 10);
      if (!Number.isNaN(val)) count = Math.min(8, Math.max(1, val));
      i++;
      continue;
    }
    if (os === 'windows' && low === '-t') {
      continuous = true;
      continue;
    }
    if ((low === '-4' || low === '-6' || low === '-a') && args.length > 1) {
      continue;
    }
    if (!a.startsWith('-') && !host) {
      host = a.replace(/^https?:\/\//i, '').split('/')[0].trim();
    }
  }
  return { count, continuous, host };
}

function parseHeadTailArgs(args) {
  let count = 10;
  const files = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-n') {
      const val = parseInt(args[i + 1], 10);
      if (!Number.isNaN(val)) count = Math.max(1, val);
      i++;
      continue;
    }
    if (/^-n\d+$/.test(a)) {
      count = Math.max(1, parseInt(a.slice(2), 10));
      continue;
    }
    if (/^-\d+$/.test(a)) {
      count = Math.max(1, parseInt(a.slice(1), 10));
      continue;
    }
    if (a.startsWith('--lines=')) {
      const val = parseInt(a.slice(8), 10);
      if (!Number.isNaN(val)) count = Math.max(1, val);
      continue;
    }
    if (!a.startsWith('-')) files.push(a);
  }
  return { count, fileArg: files[0] || null };
}

function checkLinuxRuntimeBlock(cmd, wrapOutput) {
  const low = cmd.toLowerCase();
  if (LINUX_BLOCKED_RUNTIMES.has(low)) {
    return wrapOutput(
      '',
      `Linux (Bash) mode is strictly for Linux-native OS commands.\n"${cmd}" is a programming runtime/compiler and is only available in the Windows (CMD) tab.`,
      false,
      {
        redirectOs: 'windows',
        redirectHint: 'Switch to the Windows (CMD) tab for pre-loaded C, C++, Java (JDK), Python, Node.js, HTML & CSS runtimes.',
      }
    );
  }
  return null;
}

function cloneNode(node) {
  if (node.type === 'file') return { ...node };
  const children = {};
  for (const [k, v] of Object.entries(node.children || {})) {
    children[k] = cloneNode(v);
  }
  return { ...node, children };
}

export function createInitialLinuxFs() {
  return {
    type: 'dir',
    perms: 'drwxr-xr-x',
    owner: 'root',
    children: {
      home: {
        type: 'dir',
        perms: 'drwxr-xr-x',
        owner: 'root',
        children: {
          student: {
            type: 'dir',
            perms: 'drwxr-xr-x',
            owner: 'student',
            children: {
              '.bashrc': {
                type: 'file',
                perms: '-rw-r--r--',
                owner: 'student',
                size: 214,
                content:
                  '# ~/.bashrc: executed by bash for non-login shells\nexport PATH="$HOME/.local/bin:$PATH"\nalias ll="ls -la"\nalias la="ls -A"\necho "Welcome back, student!"',
              },
              'welcome.txt': {
                type: 'file',
                perms: '-rw-r--r--',
                owner: 'student',
                size: 168,
                content:
                  'Welcome to the stdcodeway Linux Terminal (Bash)!\nTry commands like: ls -la, pwd, cd projects, cat welcome.txt, grep, chmod, ip addr, ping google.com\nType "help" to see all available commands.',
              },
              projects: {
                type: 'dir',
                perms: 'drwxr-xr-x',
                owner: 'student',
                children: {
                  'hello.py': {
                    type: 'file',
                    perms: '-rwxr-xr-x',
                    owner: 'student',
                    size: 92,
                    content:
                      '#!/usr/bin/env python3\nname = "stdcodeway"\nfor i in range(1, 4):\n    print(f"Hello {name} #{i}")',
                  },
                  'app.js': {
                    type: 'file',
                    perms: '-rw-r--r--',
                    owner: 'student',
                    size: 118,
                    content:
                      'const mode = "linux-bash";\nconsole.log(`Running practice workspace in ${mode}`);\nconsole.log("Status: OK");',
                  },
                  'deploy.sh': {
                    type: 'file',
                    perms: '-rw-r--r--',
                    owner: 'student',
                    size: 145,
                    content:
                      '#!/bin/bash\n# Tip: make executable with chmod +x deploy.sh\necho "Building stdcodeway..."\necho "Deployment simulation complete!"',
                  },
                },
              },
              documents: {
                type: 'dir',
                perms: 'drwxr-xr-x',
                owner: 'student',
                children: {
                  'cheatsheet.txt': {
                    type: 'file',
                    perms: '-rw-r--r--',
                    owner: 'student',
                    size: 256,
                    content:
                      'Linux Quick Reference:\n- ls -la : list all files with details\n- pwd : print working directory\n- chmod 755 file : set rwxr-xr-x permissions\n- grep "text" file : search inside a file\n- ip addr : show network interfaces\n- ps aux : list running processes',
                  },
                  'server.log': {
                    type: 'file',
                    perms: '-rw-r--r--',
                    owner: 'student',
                    size: 312,
                    content:
                      '2026-12-21 08:00:01 INFO  Server started on port 8080\n2026-12-21 08:01:14 INFO  Connected to database\n2026-12-21 08:02:45 WARN  Slow query detected (320ms)\n2026-12-21 08:03:10 ERROR Timeout reaching backup-01\n2026-12-21 08:03:42 INFO  Retry succeeded\n2026-12-21 08:05:00 INFO  Health check passed',
                  },
                },
              },
              downloads: {
                type: 'dir',
                perms: 'drwxr-xr-x',
                owner: 'student',
                children: {
                  'notes.md': {
                    type: 'file',
                    perms: '-rw-r--r--',
                    owner: 'student',
                    size: 112,
                    content: '# Study Notes\n- Practice file navigation\n- Test grep with server.log\n- Check permissions with ls -l',
                  },
                },
              },
            },
          },
        },
      },
      etc: {
        type: 'dir',
        perms: 'drwxr-xr-x',
        owner: 'root',
        children: {
          hosts: {
            type: 'file',
            perms: '-rw-r--r--',
            owner: 'root',
            size: 74,
            content: '127.0.0.1\tlocalhost\n::1\t\tlocalhost\n192.168.1.42\tstdcodeway-linux',
          },
          'os-release': {
            type: 'file',
            perms: '-rw-r--r--',
            owner: 'root',
            size: 118,
            content:
              'NAME="Ubuntu"\nVERSION="24.04.1 LTS (Noble Numbat)"\nID=ubuntu\nPRETTY_NAME="Ubuntu 24.04.1 LTS"\nHOME_URL="https://ubuntu.com/"',
          },
        },
      },
      var: {
        type: 'dir',
        perms: 'drwxr-xr-x',
        owner: 'root',
        children: {
          log: {
            type: 'dir',
            perms: 'drwxr-xr-x',
            owner: 'root',
            children: {
              syslog: {
                type: 'file',
                perms: '-rw-r-----',
                owner: 'root',
                size: 189,
                content:
                  'Dec 21 08:00:01 stdcodeway systemd[1]: Started OpenSSH server.\nDec 21 08:01:02 stdcodeway kernel: eth0: link up 1000Mbps\nDec 21 08:02:15 stdcodeway cron[412]: Running daily check',
              },
            },
          },
        },
      },
      tmp: {
        type: 'dir',
        perms: 'drwxrwxrwt',
        owner: 'root',
        children: {},
      },
    },
  };
}

export function createInitialWindowsFs() {
  return {
    type: 'dir',
    attrs: 'D',
    children: {
      Users: {
        type: 'dir',
        attrs: 'D',
        children: {
          Student: {
            type: 'dir',
            attrs: 'D',
            children: {
              'welcome.txt': {
                type: 'file',
                attrs: 'A',
                size: 184,
                content:
                  'Welcome to the stdcodeway Windows Terminal (CMD)!\r\nTry commands like: dir, cd Projects, type welcome.txt, mkdir lab, ipconfig /all, ping google.com\r\nType "help" to list all supported commands.',
              },
              Desktop: {
                type: 'dir',
                attrs: 'D',
                children: {
                  'shortcut.url': {
                    type: 'file',
                    attrs: 'A',
                    size: 56,
                    content: '[InternetShortcut]\r\nURL=https://stdcodeway.vercel.app',
                  },
                },
              },
              Documents: {
                type: 'dir',
                attrs: 'D',
                children: {
                  'cmd-notes.txt': {
                    type: 'file',
                    attrs: 'A',
                    size: 248,
                    content:
                      'Windows CMD Quick Reference:\r\n- dir /a : list all files including hidden\r\n- cd .. : go up one directory\r\n- type file.txt : show file contents\r\n- findstr "text" file : search inside files\r\n- ipconfig /all : detailed network configuration\r\n- tasklist : view running processes',
                  },
                  'network.log': {
                    type: 'file',
                    attrs: 'A',
                    size: 266,
                    content:
                      '[08:00:02] INFO  Adapter Ethernet0 initialized\r\n[08:01:18] INFO  DHCP lease acquired: 192.168.1.42\r\n[08:02:09] WARN  DNS query latency 85ms\r\n[08:02:44] ERROR Ping timeout to 10.0.0.99\r\n[08:03:01] INFO  Connection restored',
                  },
                },
              },
              Downloads: {
                type: 'dir',
                attrs: 'D',
                children: {},
              },
              Projects: {
                type: 'dir',
                attrs: 'D',
                children: {
                  'main.c': {
                    type: 'file',
                    attrs: 'A',
                    size: 118,
                    content: '#include <stdio.h>\r\nint main() {\r\n  printf("Hello from Windows C (GCC)!\\n");\r\n  return 0;\r\n}',
                  },
                  'main.cpp': {
                    type: 'file',
                    attrs: 'A',
                    size: 132,
                    content: '#include <iostream>\r\nusing namespace std;\r\nint main() {\r\n  cout << "Hello from Windows C++ (G++)!" << endl;\r\n  return 0;\r\n}',
                  },
                  'Main.java': {
                    type: 'file',
                    attrs: 'A',
                    size: 146,
                    content: 'public class Main {\r\n  public static void main(String[] args) {\r\n    System.out.println("Hello from Windows Java (JDK 21)!");\r\n  }\r\n}',
                  },
                  'hello.py': {
                    type: 'file',
                    attrs: 'A',
                    size: 82,
                    content: 'print("Hello from Windows CMD!")\r\nprint("Python version: 3.12")',
                  },
                  'app.js': {
                    type: 'file',
                    attrs: 'A',
                    size: 88,
                    content: 'console.log("Hello from Node.js v22 on Windows CMD!");\nconsole.log("2 + 3 =", 2 + 3);',
                  },
                  'index.html': {
                    type: 'file',
                    attrs: 'A',
                    size: 112,
                    content: '<!doctype html>\r\n<html>\r\n<body>\r\n  <h1>Hello stdcodeway</h1>\r\n</body>\r\n</html>',
                  },
                  'styles.css': {
                    type: 'file',
                    attrs: 'A',
                    size: 74,
                    content: 'body {\r\n  color: #1e293b;\r\n  background-color: #f8fafc;\r\n}',
                  },
                  'build.bat': {
                    type: 'file',
                    attrs: 'A',
                    size: 94,
                    content: '@echo off\r\necho Running build script...\r\necho Build succeeded!',
                  },
                },
              },
            },
          },
        },
      },
      Windows: {
        type: 'dir',
        attrs: 'D',
        children: {
          System32: {
            type: 'dir',
            attrs: 'D',
            children: {
              'cmd.exe': { type: 'file', attrs: 'A', size: 289792, content: '[binary executable]' },
              'ipconfig.exe': { type: 'file', attrs: 'A', size: 42496, content: '[binary executable]' },
              'ping.exe': { type: 'file', attrs: 'A', size: 24576, content: '[binary executable]' },
              'tracert.exe': { type: 'file', attrs: 'A', size: 20480, content: '[binary executable]' },
              'nslookup.exe': { type: 'file', attrs: 'A', size: 65536, content: '[binary executable]' },
            },
          },
        },
      },
    },
  };
}

export function createInitialTerminalState(os) {
  if (os === 'windows') {
    return {
      os: 'windows',
      cwd: 'C:\\Users\\Student',
      fs: createInitialWindowsFs(),
      env: {
        USERNAME: 'Student',
        COMPUTERNAME: 'STDCODEWAY-PC',
        USERPROFILE: 'C:\\Users\\Student',
        OS: 'Windows_NT',
        PATH: 'C:\\Windows\\System32;C:\\Windows;C:\\MinGW\\bin;C:\\Java\\jdk-21\\bin;C:\\Python312;C:\\Program Files\\nodejs',
        PROMPT: '$P$G',
      },
      installedPackages: ['numpy', 'pandas', 'scipy', 'matplotlib', 'requests', 'flask', 'pytest', 'pillow', 'sympy'],
      npmPackages: ['express', 'react', 'vite', 'axios', 'lodash', 'dotenv'],
      history: [],
    };
  }
  return {
    os: 'linux',
    cwd: '/home/student',
    fs: createInitialLinuxFs(),
    env: {
      USER: 'student',
      HOME: '/home/student',
      HOSTNAME: 'stdcodeway',
      SHELL: '/bin/bash',
      PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
      LANG: 'en_US.UTF-8',
    },
    installedPackages: ['curl', 'git', 'nano', 'vim', 'net-tools', 'openssh-client'],
    history: [],
  };
}

// Tokenizer supporting single/double quotes and basic redirections
export function tokenizeCommand(input) {
  const tokens = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else if (ch === '>') {
      if (current) {
        tokens.push(current);
        current = '';
      }
      if (input[i + 1] === '>') {
        tokens.push('>>');
        i++;
      } else {
        tokens.push('>');
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return { tokens, unclosedQuote: quote };
}

// -------- Path Helpers --------
function normalizeLinuxPath(cwd, target = '') {
  if (!target || target === '~') return '/home/student';
  let raw = target;
  if (raw.startsWith('~/')) raw = '/home/student/' + raw.slice(2);
  else if (!raw.startsWith('/')) raw = cwd + '/' + raw;

  const parts = raw.split('/').filter(Boolean);
  const stack = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return '/' + stack.join('/');
}

function normalizeWindowsPath(cwd, target = '') {
  if (!target) return cwd;
  let cleaned = target.replace(/\//g, '\\').trim();
  let isAbs = false;
  if (/^[a-zA-Z]:/.test(cleaned)) {
    isAbs = true;
    cleaned = cleaned.replace(/^[a-zA-Z]:/, '');
  } else if (cleaned.startsWith('\\')) {
    isAbs = true;
  }
  const baseParts = isAbs ? [] : cwd.replace(/^[a-zA-Z]:\\?/, '').split('\\').filter(Boolean);
  const parts = cleaned.split('\\').filter(Boolean);
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') baseParts.pop();
    else baseParts.push(part);
  }
  return baseParts.length ? `C:\\${baseParts.join('\\')}` : 'C:\\';
}

function getNode(fsRoot, absPath, os) {
  const parts =
    os === 'windows'
      ? absPath.replace(/^[a-zA-Z]:\\?/, '').split('\\').filter(Boolean)
      : absPath.split('/').filter(Boolean);
  let node = fsRoot;
  for (const part of parts) {
    if (!node || node.type !== 'dir') return null;
    if (os === 'windows') {
      const matchKey = Object.keys(node.children || {}).find(
        (k) => k.toLowerCase() === part.toLowerCase()
      );
      if (!matchKey) return null;
      node = node.children[matchKey];
    } else {
      if (!node.children || !(part in node.children)) return null;
      node = node.children[part];
    }
  }
  return node;
}

function getParentAndName(fsRoot, absPath, os) {
  const parts =
    os === 'windows'
      ? absPath.replace(/^[a-zA-Z]:\\?/, '').split('\\').filter(Boolean)
      : absPath.split('/').filter(Boolean);
  if (parts.length === 0) return { parent: null, name: '' };
  const name = parts.pop();
  let parent = fsRoot;
  for (const part of parts) {
    if (!parent || parent.type !== 'dir') return { parent: null, name };
    if (os === 'windows') {
      const matchKey = Object.keys(parent.children || {}).find(
        (k) => k.toLowerCase() === part.toLowerCase()
      );
      if (!matchKey) return { parent: null, name };
      parent = parent.children[matchKey];
    } else {
      if (!parent.children || !(part in parent.children)) return { parent: null, name };
      parent = parent.children[part];
    }
  }
  if (os === 'windows' && parent?.children) {
    const existing = Object.keys(parent.children).find(
      (k) => k.toLowerCase() === name.toLowerCase()
    );
    return { parent, name: existing || name };
  }
  return { parent, name };
}

function octalToPerms(octal, isDir) {
  const map = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
  const digits = octal.padStart(3, '0').slice(-3);
  if (!/^[0-7]{3}$/.test(digits)) return null;
  return (isDir ? 'd' : '-') + digits.split('').map((d) => map[Number(d)]).join('');
}

function applySymbolicChmod(currentPerms, mode) {
  const isDir = currentPerms[0] === 'd';
  const chars = currentPerms.slice(1).split('');
  const m = mode.match(/^([ugoa]*)([+-=])([rwx]+)$/);
  if (!m) return null;
  const who = m[1] || 'a';
  const op = m[2];
  const bits = m[3];
  const groups = [];
  if (who.includes('u') || who.includes('a')) groups.push(0);
  if (who.includes('g') || who.includes('a')) groups.push(3);
  if (who.includes('o') || who.includes('a')) groups.push(6);

  for (const base of groups) {
    if (op === '=') {
      chars[base] = '-';
      chars[base + 1] = '-';
      chars[base + 2] = '-';
    }
    for (const b of bits) {
      const idx = b === 'r' ? base : b === 'w' ? base + 1 : base + 2;
      chars[idx] = op === '-' ? '-' : b;
    }
  }
  return (isDir ? 'd' : '-') + chars.join('');
}

function collectFilesLinux(node, prefix, results) {
  for (const [name, child] of Object.entries(node.children || {})) {
    const full = prefix === '/' ? `/${name}` : `${prefix}/${name}`;
    results.push({ path: full, name, node: child });
    if (child.type === 'dir') collectFilesLinux(child, full, results);
  }
}

function buildTreeWindows(node, prefix = '', lines = [], showFiles = false) {
  const entries = Object.entries(node.children || {}).sort(([a], [b]) => a.localeCompare(b));
  const filtered = showFiles ? entries : entries.filter(([, n]) => n.type === 'dir');
  filtered.forEach(([name, child], idx) => {
    const isLast = idx === filtered.length - 1;
    const connector = isLast ? '└───' : '├───';
    lines.push(`${prefix}${connector}${name}`);
    if (child.type === 'dir') {
      buildTreeWindows(child, prefix + (isLast ? '    ' : '│   '), lines, showFiles);
    }
  });
  return lines;
}

const LINUX_MAN_PAGES = {
  ls: 'ls [OPTION]... [FILE]...\n  List directory contents.\n  -l  Use a long listing format\n  -a  Include entries starting with .\n  -h  Human-readable sizes (with -l)\n  -R  List subdirectories recursively',
  cd: 'cd [DIRECTORY]\n  Change the shell working directory. Use ~ for home, .. for parent, - for previous.',
  pwd: 'pwd\n  Print the name of the current working directory.',
  mkdir: 'mkdir [-p] DIRECTORY...\n  Create directories.\n  -p  Make parent directories as needed',
  touch: 'touch FILE...\n  Create an empty file or update timestamps.',
  cat: 'cat [-n] FILE...\n  Concatenate and display files.\n  -n  Number all output lines',
  rm: 'rm [-r] [-f] FILE...\n  Remove files or directories.\n  -r  Remove directories recursively\n  -f  Ignore nonexistent files, never prompt',
  chmod: 'chmod MODE FILE\n  Change file mode bits (e.g. chmod 755 script.sh or chmod +x deploy.sh).',
  chown: 'chown OWNER[:GROUP] FILE\n  Change file owner and group.',
  grep: 'grep [-i] [-n] [-r] PATTERN [FILE]\n  Search for lines matching PATTERN.',
  find: 'find [PATH] [-name PATTERN]\n  Search for files in a directory hierarchy.',
  ping: 'ping [-c COUNT] HOST\n  Send ICMP ECHO_REQUEST packets to a network host.',
  ip: 'ip [addr | link | route]\n  Show or manipulate routing, network devices, and IP addresses.',
  ifconfig: 'ifconfig\n  Display network interface configuration (modern alternative: ip addr).',
  netstat: 'netstat [-tuln | -an | -r]\n  Print network connections, routing tables, and listening ports.',
  curl: 'curl [-I | -s] URL\n  Transfer data from or to a server using HTTP/HTTPS.',
  ssh: 'ssh USER@HOST\n  OpenSSH remote login client.',
  apt: 'apt [update | upgrade | install PKG | remove PKG | search TERM | list]\n  Debian/Ubuntu package manager (simulated).',
  ps: 'ps [aux | -ef]\n  Report a snapshot of current running processes.',
  df: 'df [-h]\n  Report filesystem disk space usage.',
  free: 'free [-h | -m]\n  Display amount of free and used memory.',
};

// -------- Execute Single Linux Command --------
function executeLinuxSingle(rawLine, state, stdin = null) {
  const { tokens, unclosedQuote } = tokenizeCommand(rawLine);
  if (unclosedQuote) {
    return {
      stdout: '',
      stderr: `bash: unexpected EOF while looking for matching \`${unclosedQuote}'`,
      ok: false,
      state,
    };
  }
  if (tokens.length === 0) return { stdout: '', stderr: '', ok: true, state };

  // Handle redirection > or >>
  let redirectOp = null;
  let redirectTarget = null;
  const cmdTokens = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === '>' || tokens[i] === '>>') {
      redirectOp = tokens[i];
      redirectTarget = tokens[i + 1];
      break;
    }
    cmdTokens.push(tokens[i]);
  }

  let cmd = cmdTokens[0];
  let args = cmdTokens.slice(1);
  let sudoUsed = false;
  if (cmd === 'sudo') {
    if (!args.length) {
      return { stdout: '', stderr: 'usage: sudo command [args...]', ok: false, state };
    }
    sudoUsed = true;
    cmd = args[0];
    args = args.slice(1);
  }

  const nextFs = cloneNode(state.fs);
  let nextCwd = state.cwd;
  const nextEnv = { ...state.env };
  const nextPkgs = [...state.installedPackages];
  const flags = [];
  const positional = [];
  for (const a of args) {
    if (a.startsWith('-') && a !== '-' && a.length > 1) flags.push(a);
    else positional.push(a);
  }
  const hasFlag = (ch) =>
    flags.some((f) => (f.startsWith('--') ? f === `--${ch}` : f.slice(1).includes(ch)));

  const wrapOutput = (stdout, stderr = '', ok = true, extra = {}) => {
    if (redirectOp && ok) {
      if (!redirectTarget) {
        return { stdout: '', stderr: 'bash: syntax error near unexpected token `newline\'', ok: false, state };
      }
      const abs = normalizeLinuxPath(nextCwd, redirectTarget);
      const { parent, name } = getParentAndName(nextFs, abs, 'linux');
      if (!parent || parent.type !== 'dir') {
        return {
          stdout: '',
          stderr: `bash: ${redirectTarget}: No such file or directory`,
          ok: false,
          state,
        };
      }
      const existing = parent.children[name];
      const text = stdout.endsWith('\n') ? stdout : stdout + (stdout ? '\n' : '');
      const content = redirectOp === '>>' && existing ? `${existing.content}\n${text.trimEnd()}` : text.trimEnd();
      parent.children[name] = {
        type: 'file',
        perms: existing?.perms || '-rw-r--r--',
        owner: sudoUsed ? 'root' : 'student',
        size: content.length,
        content,
      };
      return {
        stdout: '',
        stderr,
        ok: true,
        state: { ...state, fs: nextFs, cwd: nextCwd, env: nextEnv, installedPackages: nextPkgs },
        ...extra,
      };
    }
    return {
      stdout,
      stderr,
      ok,
      state: { ...state, fs: nextFs, cwd: nextCwd, env: nextEnv, installedPackages: nextPkgs },
      ...extra,
    };
  };

  const blocked = checkLinuxRuntimeBlock(cmd, wrapOutput);
  if (blocked) return blocked;

  switch (cmd) {
    case 'help':
      return wrapOutput(
        [
          'stdcodeway Linux Bash Simulator — Linux-Native OS Commands ONLY:',
          '  Navigation : pwd, ls [-la|-lh|-R], cd, tree, find',
          '  Files      : mkdir [-p], touch, cat [-n], cp [-r], mv, rm [-rf], rmdir, echo (> / >>)',
          '  Text       : grep [-i|-n|-r], head [-n], tail [-n], wc [-l|-w|-c]',
          '  Perms      : chmod, chown, stat, file',
          '  System     : whoami, id, hostname, uname [-a], date, uptime, df [-h], free [-h], ps [aux], top, kill, env, export, which, history, man',
          '  Packages   : apt [update|upgrade|install|remove|search|list], sudo',
          '  Networking : ip [addr|route|link], ifconfig, ping [-c], netstat [-tuln], curl [-I], ssh, traceroute, nslookup, dig',
          '  Other      : tar, clear, exit',
          '  Note       : Programming runtimes (C, C++, Java, Python, Node.js, HTML/CSS) live in the Windows (CMD) tab.',
        ].join('\n')
      );

    case 'clear':
      return wrapOutput('', '', true, { clear: true });

    case 'pwd':
      return wrapOutput(nextCwd);

    case 'whoami':
      return wrapOutput(sudoUsed ? 'root' : nextEnv.USER || 'student');

    case 'id':
      return wrapOutput(
        sudoUsed
          ? 'uid=0(root) gid=0(root) groups=0(root)'
          : 'uid=1000(student) gid=1000(student) groups=1000(student),27(sudo)'
      );

    case 'hostname':
      return wrapOutput(nextEnv.HOSTNAME || 'stdcodeway');

    case 'uname': {
      if (hasFlag('a')) {
        return wrapOutput('Linux stdcodeway 6.8.0-45-generic #45-Ubuntu SMP x86_64 GNU/Linux');
      }
      if (hasFlag('r')) return wrapOutput('6.8.0-45-generic');
      if (hasFlag('s')) return wrapOutput('Linux');
      return wrapOutput('Linux');
    }

    case 'date':
      return wrapOutput(new Date().toString());

    case 'uptime':
      return wrapOutput(' 08:25:14 up 3 days, 14:12,  1 user,  load average: 0.14, 0.18, 0.11');

    case 'echo': {
      const expanded = positional.map((p) =>
        p.replace(/\$([A-Z_][A-Z0-9_]*)/g, (_, key) => nextEnv[key] ?? '')
      );
      return wrapOutput(expanded.join(' '));
    }

    case 'ls': {
      const showAll = hasFlag('a');
      const longFmt = hasFlag('l');
      const human = hasFlag('h');
      const recursive = hasFlag('R');
      const target = positional[0] || '.';
      const abs = normalizeLinuxPath(nextCwd, target);
      const node = getNode(nextFs, abs, 'linux');
      if (!node) {
        return wrapOutput('', `ls: cannot access '${target}': No such file or directory`, false);
      }

      const formatSize = (sz) => {
        if (!human) return String(sz).padStart(6, ' ');
        if (sz >= 1024) return `${(sz / 1024).toFixed(1)}K`.padStart(6, ' ');
        return `${sz}B`.padStart(6, ' ');
      };

      const renderDir = (dirNode, label) => {
        const entries = Object.entries(dirNode.children || {})
          .filter(([name]) => showAll || !name.startsWith('.'))
          .sort(([a], [b]) => a.localeCompare(b));
        const lines = [];
        if (label) lines.push(`${label}:`);
        if (longFmt) {
          lines.push(`total ${entries.length * 4}`);
          if (showAll) {
            lines.push(`${dirNode.perms || 'drwxr-xr-x'}  2 ${dirNode.owner || 'student'} student ${formatSize(4096)} Dec 21 08:00 .`);
            lines.push(`drwxr-xr-x  4 root    root    ${formatSize(4096)} Dec 21 08:00 ..`);
          }
          for (const [name, child] of entries) {
            const sz = child.type === 'dir' ? 4096 : child.size ?? (child.content?.length || 0);
            const suffix = child.type === 'dir' ? '/' : '';
            lines.push(
              `${child.perms || (child.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--')}  1 ${(child.owner || 'student').padEnd(7)} ${(child.owner || 'student').padEnd(7)} ${formatSize(sz)} Dec 21 08:10 ${name}${suffix}`
            );
          }
        } else {
          const names = [];
          if (showAll) names.push('.', '..');
          for (const [name, child] of entries) {
            names.push(child.type === 'dir' ? `${name}/` : name);
          }
          lines.push(names.join('  '));
        }
        if (recursive) {
          for (const [name, child] of entries) {
            if (child.type === 'dir') {
              lines.push('');
              lines.push(renderDir(child, `${label || target}/${name}`.replace(/\/+/g, '/')));
            }
          }
        }
        return lines.join('\n');
      };

      if (node.type === 'file') {
        if (longFmt) {
          const sz = node.size ?? (node.content?.length || 0);
          return wrapOutput(
            `${node.perms || '-rw-r--r--'}  1 ${node.owner || 'student'} student ${formatSize(sz)} Dec 21 08:10 ${target}`
          );
        }
        return wrapOutput(target);
      }
      return wrapOutput(renderDir(node, recursive ? target : ''));
    }

    case 'cd': {
      const target = positional[0] || '~';
      const abs = normalizeLinuxPath(nextCwd, target);
      const node = getNode(nextFs, abs, 'linux');
      if (!node) return wrapOutput('', `bash: cd: ${target}: No such file or directory`, false);
      if (node.type !== 'dir') return wrapOutput('', `bash: cd: ${target}: Not a directory`, false);
      nextCwd = abs;
      return wrapOutput('');
    }

    case 'mkdir': {
      if (!positional.length) {
        return wrapOutput('', 'mkdir: missing operand\nTry \'mkdir --help\' for more information.', false);
      }
      const makeParents = hasFlag('p');
      for (const dirArg of positional) {
        const abs = normalizeLinuxPath(nextCwd, dirArg);
        if (makeParents) {
          const parts = abs.split('/').filter(Boolean);
          let cur = nextFs;
          for (const part of parts) {
            if (!cur.children[part]) {
              cur.children[part] = { type: 'dir', perms: 'drwxr-xr-x', owner: 'student', children: {} };
            }
            cur = cur.children[part];
          }
        } else {
          const { parent, name } = getParentAndName(nextFs, abs, 'linux');
          if (!parent) {
            return wrapOutput('', `mkdir: cannot create directory '${dirArg}': No such file or directory`, false);
          }
          if (parent.children[name]) {
            return wrapOutput('', `mkdir: cannot create directory '${dirArg}': File exists`, false);
          }
          parent.children[name] = { type: 'dir', perms: 'drwxr-xr-x', owner: 'student', children: {} };
        }
      }
      return wrapOutput('');
    }

    case 'touch': {
      if (!positional.length) {
        return wrapOutput('', 'touch: missing file operand', false);
      }
      for (const f of positional) {
        const abs = normalizeLinuxPath(nextCwd, f);
        const { parent, name } = getParentAndName(nextFs, abs, 'linux');
        if (!parent || parent.type !== 'dir') {
          return wrapOutput('', `touch: cannot touch '${f}': No such file or directory`, false);
        }
        if (!parent.children[name]) {
          parent.children[name] = {
            type: 'file',
            perms: '-rw-r--r--',
            owner: 'student',
            size: 0,
            content: '',
          };
        }
      }
      return wrapOutput('');
    }

    case 'cat': {
      const showNums = hasFlag('n');
      let text = '';
      if (!positional.length && stdin !== null) {
        text = stdin;
      } else if (!positional.length) {
        return wrapOutput('', 'cat: missing file operand (usage: cat filename)', false);
      } else {
        const chunks = [];
        for (const f of positional) {
          const abs = normalizeLinuxPath(nextCwd, f);
          const node = getNode(nextFs, abs, 'linux');
          if (!node) return wrapOutput('', `cat: ${f}: No such file or directory`, false);
          if (node.type === 'dir') return wrapOutput('', `cat: ${f}: Is a directory`, false);
          chunks.push(node.content || '');
        }
        text = chunks.join('\n');
      }
      if (showNums) {
        text = text
          .split('\n')
          .map((l, i) => `${String(i + 1).padStart(4, ' ')}  ${l}`)
          .join('\n');
      }
      return wrapOutput(text);
    }

    case 'head':
    case 'tail': {
      const { count: n, fileArg } = parseHeadTailArgs(args);
      let text = stdin;
      if (fileArg) {
        const abs = normalizeLinuxPath(nextCwd, fileArg);
        const node = getNode(nextFs, abs, 'linux');
        if (!node) return wrapOutput('', `${cmd}: cannot open '${fileArg}': No such file or directory`, false);
        if (node.type === 'dir') return wrapOutput('', `${cmd}: error reading '${fileArg}': Is a directory`, false);
        text = node.content || '';
      }
      if (text === null) return wrapOutput('', `${cmd}: missing file operand`, false);
      const lines = text.split('\n');
      return wrapOutput((cmd === 'head' ? lines.slice(0, n) : lines.slice(-n)).join('\n'));
    }

    case 'wc': {
      let text = stdin;
      let label = '';
      if (positional[0]) {
        const abs = normalizeLinuxPath(nextCwd, positional[0]);
        const node = getNode(nextFs, abs, 'linux');
        if (!node) return wrapOutput('', `wc: ${positional[0]}: No such file or directory`, false);
        if (node.type === 'dir') return wrapOutput('', `wc: ${positional[0]}: Is a directory`, false);
        text = node.content || '';
        label = ` ${positional[0]}`;
      }
      if (text === null) return wrapOutput('', 'wc: missing file operand', false);
      const lines = text ? text.split('\n').length : 0;
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const bytes = text.length;
      if (hasFlag('l')) return wrapOutput(`${lines}${label}`);
      if (hasFlag('w')) return wrapOutput(`${words}${label}`);
      if (hasFlag('c')) return wrapOutput(`${bytes}${label}`);
      return wrapOutput(`${String(lines).padStart(4)} ${String(words).padStart(4)} ${String(bytes).padStart(4)}${label}`);
    }

    case 'grep': {
      const pattern = positional[0];
      if (!pattern) return wrapOutput('', 'Usage: grep [OPTION]... PATTERNS [FILE]...', false);
      const ignoreCase = hasFlag('i');
      const showLineNum = hasFlag('n');
      const regex = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), ignoreCase ? 'i' : '');
      const matches = [];

      const searchText = (text, label) => {
        text.split('\n').forEach((line, idx) => {
          if (regex.test(line)) {
            const prefix = `${label ? `${label}:` : ''}${showLineNum ? `${idx + 1}:` : ''}`;
            matches.push(`${prefix}${line}`);
          }
        });
      };

      if (positional[1]) {
        const abs = normalizeLinuxPath(nextCwd, positional[1]);
        const node = getNode(nextFs, abs, 'linux');
        if (!node) return wrapOutput('', `grep: ${positional[1]}: No such file or directory`, false);
        if (node.type === 'dir') {
          if (!hasFlag('r')) return wrapOutput('', `grep: ${positional[1]}: Is a directory`, false);
          const all = [];
          collectFilesLinux(node, positional[1], all);
          all
            .filter((item) => item.node.type === 'file')
            .forEach((item) => searchText(item.node.content || '', item.path));
        } else {
          searchText(node.content || '', '');
        }
      } else if (stdin !== null) {
        searchText(stdin, '');
      } else {
        return wrapOutput('', 'grep: missing file operand (try: grep "INFO" documents/server.log)', false);
      }
      return wrapOutput(matches.join('\n') || '(no matches)');
    }

    case 'find': {
      const rootArg = positional[0] && !positional[0].startsWith('-') ? positional[0] : '.';
      const nameIdx = args.indexOf('-name');
      const namePattern = nameIdx !== -1 ? args[nameIdx + 1] : null;
      const abs = normalizeLinuxPath(nextCwd, rootArg);
      const node = getNode(nextFs, abs, 'linux');
      if (!node) return wrapOutput('', `find: '${rootArg}': No such file or directory`, false);
      const all = [];
      collectFilesLinux(node, rootArg === '.' ? '.' : abs, all);
      let filtered = all;
      if (namePattern) {
        const re = new RegExp('^' + namePattern.replace(/\./g, '\\.').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
        filtered = all.filter((i) => re.test(i.name));
      }
      return wrapOutput(filtered.map((i) => i.path).join('\n') || '');
    }

    case 'rm': {
      if (!positional.length) return wrapOutput('', 'rm: missing operand', false);
      const recursive = hasFlag('r') || hasFlag('R');
      const force = hasFlag('f');
      for (const target of positional) {
        const abs = normalizeLinuxPath(nextCwd, target);
        if (abs === '/' || abs === '/home' || abs === '/home/student') {
          return wrapOutput('', `rm: refusing to remove protected directory '${target}'`, false);
        }
        const { parent, name } = getParentAndName(nextFs, abs, 'linux');
        if (!parent || !(name in parent.children)) {
          if (!force) return wrapOutput('', `rm: cannot remove '${target}': No such file or directory`, false);
          continue;
        }
        const node = parent.children[name];
        if (node.type === 'dir' && !recursive) {
          return wrapOutput('', `rm: cannot remove '${target}': Is a directory (use rm -r)`, false);
        }
        delete parent.children[name];
      }
      return wrapOutput('');
    }

    case 'rmdir': {
      if (!positional.length) return wrapOutput('', 'rmdir: missing operand', false);
      for (const target of positional) {
        const abs = normalizeLinuxPath(nextCwd, target);
        const { parent, name } = getParentAndName(nextFs, abs, 'linux');
        if (!parent || !(name in parent.children)) {
          return wrapOutput('', `rmdir: failed to remove '${target}': No such file or directory`, false);
        }
        const node = parent.children[name];
        if (node.type !== 'dir') {
          return wrapOutput('', `rmdir: failed to remove '${target}': Not a directory`, false);
        }
        if (Object.keys(node.children || {}).length > 0) {
          return wrapOutput('', `rmdir: failed to remove '${target}': Directory not empty`, false);
        }
        delete parent.children[name];
      }
      return wrapOutput('');
    }

    case 'cp': {
      if (positional.length < 2) return wrapOutput('', 'cp: missing destination file operand', false);
      const [srcArg, dstArg] = positional;
      const srcAbs = normalizeLinuxPath(nextCwd, srcArg);
      const srcNode = getNode(nextFs, srcAbs, 'linux');
      if (!srcNode) return wrapOutput('', `cp: cannot stat '${srcArg}': No such file or directory`, false);
      if (srcNode.type === 'dir' && !hasFlag('r') && !hasFlag('R')) {
        return wrapOutput('', `cp: -r not specified; omitting directory '${srcArg}'`, false);
      }
      const dstAbs = normalizeLinuxPath(nextCwd, dstArg);
      const existingDst = getNode(nextFs, dstAbs, 'linux');
      if (existingDst && existingDst.type === 'dir') {
        const name = srcAbs.split('/').pop();
        existingDst.children[name] = cloneNode(srcNode);
      } else {
        const { parent, name } = getParentAndName(nextFs, dstAbs, 'linux');
        if (!parent || parent.type !== 'dir') {
          return wrapOutput('', `cp: cannot create '${dstArg}': No such file or directory`, false);
        }
        parent.children[name] = cloneNode(srcNode);
      }
      return wrapOutput('');
    }

    case 'mv': {
      if (positional.length < 2) return wrapOutput('', 'mv: missing destination file operand', false);
      const [srcArg, dstArg] = positional;
      const srcAbs = normalizeLinuxPath(nextCwd, srcArg);
      const { parent: srcParent, name: srcName } = getParentAndName(nextFs, srcAbs, 'linux');
      if (!srcParent || !(srcName in srcParent.children)) {
        return wrapOutput('', `mv: cannot stat '${srcArg}': No such file or directory`, false);
      }
      const srcNode = srcParent.children[srcName];
      const dstAbs = normalizeLinuxPath(nextCwd, dstArg);
      const existingDst = getNode(nextFs, dstAbs, 'linux');
      if (existingDst && existingDst.type === 'dir') {
        existingDst.children[srcName] = cloneNode(srcNode);
      } else {
        const { parent: dstParent, name: dstName } = getParentAndName(nextFs, dstAbs, 'linux');
        if (!dstParent || dstParent.type !== 'dir') {
          return wrapOutput('', `mv: cannot move '${srcArg}' to '${dstArg}': No such file or directory`, false);
        }
        dstParent.children[dstName] = cloneNode(srcNode);
      }
      delete srcParent.children[srcName];
      return wrapOutput('');
    }

    case 'chmod': {
      if (args.length < 2) return wrapOutput('', 'chmod: missing operand (usage: chmod 755 file or chmod +x file)', false);
      const mode = args[0];
      const target = args[1];
      const abs = normalizeLinuxPath(nextCwd, target);
      const node = getNode(nextFs, abs, 'linux');
      if (!node) return wrapOutput('', `chmod: cannot access '${target}': No such file or directory`, false);
      let newPerms = null;
      if (/^[0-7]{3,4}$/.test(mode)) newPerms = octalToPerms(mode, node.type === 'dir');
      else newPerms = applySymbolicChmod(node.perms || '-rw-r--r--', mode);
      if (!newPerms) return wrapOutput('', `chmod: invalid mode: '${mode}'`, false);
      node.perms = newPerms;
      return wrapOutput('');
    }

    case 'chown': {
      if (positional.length < 2) return wrapOutput('', 'chown: missing operand (usage: chown user file)', false);
      const [ownerSpec, target] = positional;
      const abs = normalizeLinuxPath(nextCwd, target);
      const node = getNode(nextFs, abs, 'linux');
      if (!node) return wrapOutput('', `chown: cannot access '${target}': No such file or directory`, false);
      node.owner = ownerSpec.split(':')[0] || 'student';
      return wrapOutput('');
    }

    case 'stat': {
      if (!positional[0]) return wrapOutput('', 'stat: missing operand', false);
      const abs = normalizeLinuxPath(nextCwd, positional[0]);
      const node = getNode(nextFs, abs, 'linux');
      if (!node) return wrapOutput('', `stat: cannot stat '${positional[0]}': No such file or directory`, false);
      return wrapOutput(
        [
          `  File: ${positional[0]}`,
          `  Size: ${node.type === 'dir' ? 4096 : node.size ?? (node.content?.length || 0)}\tType: ${node.type === 'dir' ? 'directory' : 'regular file'}`,
          `Access: (${node.perms || '-rw-r--r--'})  Uid: (1000/${node.owner || 'student'})`,
        ].join('\n')
      );
    }

    case 'file': {
      if (!positional[0]) return wrapOutput('', 'Usage: file filename', false);
      const abs = normalizeLinuxPath(nextCwd, positional[0]);
      const node = getNode(nextFs, abs, 'linux');
      if (!node) return wrapOutput('', `${positional[0]}: cannot open (No such file or directory)`, false);
      if (node.type === 'dir') return wrapOutput(`${positional[0]}: directory`);
      if (positional[0].endsWith('.py')) return wrapOutput(`${positional[0]}: Python script, UTF-8 text executable`);
      if (positional[0].endsWith('.sh')) return wrapOutput(`${positional[0]}: Bourne-Again shell script, ASCII text`);
      if (positional[0].endsWith('.js')) return wrapOutput(`${positional[0]}: JavaScript source, UTF-8 text`);
      return wrapOutput(`${positional[0]}: ASCII text`);
    }

    case 'tree': {
      const target = positional[0] || '.';
      const abs = normalizeLinuxPath(nextCwd, target);
      const node = getNode(nextFs, abs, 'linux');
      if (!node || node.type !== 'dir') return wrapOutput('', `${target} [error opening dir]`, false);
      const lines = [target];
      buildTreeWindows(node, '', lines, true);
      return wrapOutput(lines.join('\n'));
    }

    case 'df':
      return wrapOutput(
        hasFlag('h')
          ? 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        50G   14G   34G  29% /\ntmpfs           3.9G  1.2M  3.9G   1% /tmp'
          : 'Filesystem     1K-blocks     Used Available Use% Mounted on\n/dev/sda1       52428800 14680064  35651584  29% /\ntmpfs            4089446     1228   4088218   1% /tmp'
      );

    case 'free':
      return wrapOutput(
        hasFlag('h')
          ? '               total        used        free      shared  buff/cache   available\nMem:           7.8Gi       2.1Gi       3.4Gi       180Mi       2.3Gi       5.2Gi\nSwap:          2.0Gi          0B       2.0Gi'
          : '               total        used        free      shared  buff/cache   available\nMem:            7987        2150        3482         180        2355        5324\nSwap:           2048           0        2048'
      );

    case 'ps':
      return wrapOutput(
        [
          'USER       PID %CPU %MEM   STAT CMD',
          'root         1  0.0  0.2   Ss   /sbin/init',
          'root       412  0.0  0.3   Ss   /usr/sbin/sshd',
          'student   1042  0.1  0.4   Ss   /bin/bash',
          'student   1188  1.2  0.8   R+   ps ' + (args.join(' ') || ''),
        ].join('\n')
      );

    case 'top':
      return wrapOutput(
        [
          'top - 08:25:14 up 3 days, 14:12,  1 user,  load average: 0.14, 0.18, 0.11',
          'Tasks:  96 total,   1 running,  95 sleeping,   0 stopped',
          '%Cpu(s):  3.2 us,  1.1 sy,  0.0 ni, 95.4 id',
          'MiB Mem :   7987.0 total,   3482.0 free,   2150.0 used',
          '  PID USER      %CPU %MEM COMMAND',
          ' 1042 student    0.1  0.4 bash',
          '  412 root       0.0  0.3 sshd',
          '(snapshot mode — real top runs interactively)',
        ].join('\n')
      );

    case 'kill': {
      const pid = positional[0];
      if (!pid || !/^\d+$/.test(pid)) return wrapOutput('', 'kill: usage: kill [-9] PID', false);
      return wrapOutput(`Sent ${hasFlag('9') ? 'SIGKILL' : 'SIGTERM'} to process ${pid} (simulated)`);
    }

    case 'env':
      return wrapOutput(Object.entries(nextEnv).map(([k, v]) => `${k}=${v}`).join('\n'));

    case 'export': {
      const pair = positional[0];
      if (!pair || !pair.includes('=')) {
        return wrapOutput('', 'export: usage: export KEY=value', false);
      }
      const [k, ...rest] = pair.split('=');
      nextEnv[k] = rest.join('=').replace(/^["']|["']$/g, '');
      return wrapOutput('');
    }

    case 'which': {
      const target = positional[0];
      if (!target) return wrapOutput('', 'which: missing command name', false);
      const known = ['ls', 'cd', 'cat', 'grep', 'chmod', 'cp', 'mv', 'rm', 'curl', 'ssh', 'python3', 'git', 'apt', 'ping'];
      if (known.includes(target)) return wrapOutput(`/usr/bin/${target}`);
      return wrapOutput('', `which: no ${target} in (${nextEnv.PATH})`, false);
    }

    case 'history':
      return wrapOutput(
        state.history.map((h, i) => `${String(i + 1).padStart(4, ' ')}  ${h}`).join('\n') || '(empty history)'
      );

    case 'man': {
      const topic = positional[0];
      if (!topic) return wrapOutput('', 'What manual page do you want? Try: man ls', false);
      return wrapOutput(LINUX_MAN_PAGES[topic] || `No manual entry for ${topic}`);
    }

    case 'apt':
    case 'apt-get': {
      const sub = positional[0];
      if (!sub) return wrapOutput('', 'Usage: apt [update|upgrade|install|remove|search|list]', false);
      if (sub === 'update') {
        return wrapOutput(
          'Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nGet:2 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]\nReading package lists... Done\nAll packages are up to date.'
        );
      }
      if (sub === 'upgrade') {
        return wrapOutput('Reading package lists... Done\n0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.');
      }
      if (sub === 'list') {
        return wrapOutput(nextPkgs.map((p) => `${p}/noble,now installed`).join('\n'));
      }
      if (sub === 'search') {
        const term = positional[1] || '';
        return wrapOutput(`${term || 'tree'}/noble 2.1.1 amd64\n  Simulated package match for "${term || 'tree'}"`);
      }
      if (sub === 'install') {
        const pkg = positional[1];
        if (!pkg) return wrapOutput('', 'E: apt install requires a package name', false);
        if (!nextPkgs.includes(pkg)) nextPkgs.push(pkg);
        return wrapOutput(
          `Reading package lists... Done\nBuilding dependency tree... Done\nThe following NEW packages will be installed:\n  ${pkg}\nUnpacking ${pkg}... Setting up ${pkg}... Done!`
        );
      }
      if (sub === 'remove') {
        const pkg = positional[1];
        if (!pkg) return wrapOutput('', 'E: apt remove requires a package name', false);
        const idx = nextPkgs.indexOf(pkg);
        if (idx === -1) return wrapOutput('', `E: Unable to locate package ${pkg}`, false);
        nextPkgs.splice(idx, 1);
        return wrapOutput(`Removing ${pkg}...\nDone.`);
      }
      return wrapOutput('', `E: Invalid operation ${sub}`, false);
    }

    case 'ip': {
      const sub = positional[0] || 'addr';
      if (sub === 'route' || sub === 'r') {
        return wrapOutput('default via 192.168.1.1 dev eth0 proto dhcp metric 100\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.42');
      }
      if (sub === 'link') {
        return wrapOutput('1: lo: <LOOPBACK,UP> mtu 65536 state UNKNOWN\n2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500 state UP');
      }
      return wrapOutput(
        [
          '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN',
          '    inet 127.0.0.1/8 scope host lo',
          '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP',
          '    link/ether 02:42:ac:11:00:08 brd ff:ff:ff:ff:ff:ff',
          '    inet 192.168.1.42/24 brd 192.168.1.255 scope global eth0',
        ].join('\n')
      );
    }

    case 'ifconfig':
      return wrapOutput(
        [
          'eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500',
          '        inet 192.168.1.42  netmask 255.255.255.0  broadcast 192.168.1.255',
          '        ether 02:42:ac:11:00:08  txqueuelen 1000  (Ethernet)',
          '',
          'lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536',
          '        inet 127.0.0.1  netmask 255.0.0.0',
        ].join('\n')
      );

    case 'ping': {
      const { count, host } = parsePingArgs(args, 'linux');
      if (!host) return wrapOutput('', 'ping: usage error: Destination address required', false);
      const ip = resolveSimIp(host);
      const lines = [`PING ${host} (${ip}) 56(84) bytes of data.`];
      for (let i = 1; i <= count; i++) {
        lines.push(`64 bytes from ${host} (${ip}): icmp_seq=${i} ttl=56 time=${(11.4 + i * 0.6).toFixed(1)} ms`);
      }
      lines.push(`\n--- ${host} ping statistics ---\n${count} packets transmitted, ${count} received, 0% packet loss, time ${count * 1000}ms`);
      return wrapOutput(lines.join('\n'));
    }

    case 'netstat':
      return wrapOutput(
        [
          'Active Internet connections (only servers)',
          'Proto Recv-Q Send-Q Local Address           Foreign Address         State',
          'tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN',
          'tcp        0      0 127.0.0.1:8080          0.0.0.0:*               LISTEN',
          'udp        0      0 127.0.0.53:53           0.0.0.0:*',
        ].join('\n')
      );

    case 'curl': {
      const url = positional[0];
      if (!url) return wrapOutput('', 'curl: try \'curl https://example.com\'', false);
      if (hasFlag('I')) {
        return wrapOutput(
          `HTTP/2 200\ncontent-type: text/html; charset=UTF-8\nserver: stdcodeway-sim\nstrict-transport-security: max-age=31536000`
        );
      }
      return wrapOutput(`<!doctype html><html><body><h1>Response from ${url}</h1><p>200 OK (simulated)</p></body></html>`);
    }

    case 'ssh': {
      const target = positional[0];
      if (!target || !target.includes('@')) {
        return wrapOutput('', 'usage: ssh user@hostname', false);
      }
      return wrapOutput(
        `Connecting to ${target}...\nAuthenticated (simulated session — remote SSH is sandboxed).`
      );
    }

    case 'traceroute': {
      const host = positional[0];
      if (!host) return wrapOutput('', 'Specify host: traceroute example.com', false);
      return wrapOutput(
        [
          `traceroute to ${host} (93.184.216.34), 30 hops max`,
          ' 1  192.168.1.1 (192.168.1.1)  1.4 ms',
          ' 2  10.14.0.1 (10.14.0.1)  6.8 ms',
          ` 3  ${host} (93.184.216.34)  14.2 ms`,
        ].join('\n')
      );
    }

    case 'nslookup':
    case 'dig': {
      const host = positional[0];
      if (!host) return wrapOutput('', `Usage: ${cmd} hostname`, false);
      return wrapOutput(
        cmd === 'dig'
          ? `;; ANSWER SECTION:\n${host}.\t\t300\tIN\tA\t93.184.216.34`
          : `Server:\t\t127.0.0.53\nAddress:\t127.0.0.53#53\n\nNon-authoritative answer:\nName:\t${host}\nAddress: 93.184.216.34`
      );
    }

    case 'tar':
      return wrapOutput(`tar: simulated archive operation for [${args.join(' ')}] completed.`);

    case 'exit':
      return wrapOutput('logout (sandbox session stays open — switch tabs anytime).');

    default:
      return wrapOutput('', `bash: ${cmd}: command not found`, false);
  }
}

// -------- Execute Windows CMD --------
function executeWindowsCommand(rawLine, state) {
  const { tokens, unclosedQuote } = tokenizeCommand(rawLine);
  if (unclosedQuote) {
    return {
      stdout: '',
      stderr: `The syntax of the command is incorrect. Unclosed quote (${unclosedQuote}).`,
      ok: false,
      state,
    };
  }
  if (tokens.length === 0) return { stdout: '', stderr: '', ok: true, state };

  // Redirection handling (e.g., type nul > file.txt, echo Hi > note.txt)
  let redirectOp = null;
  let redirectTarget = null;
  const cmdTokens = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === '>' || tokens[i] === '>>') {
      redirectOp = tokens[i];
      redirectTarget = tokens[i + 1];
      break;
    }
    cmdTokens.push(tokens[i]);
  }

  let rawCmd = cmdTokens[0];
  let args = cmdTokens.slice(1);

  // Support cd.. and cd\
  if (rawCmd.toLowerCase() === 'cd..') {
    rawCmd = 'cd';
    args = ['..'];
  } else if (rawCmd.toLowerCase() === 'cd\\') {
    rawCmd = 'cd';
    args = ['\\'];
  }

  const cmd = rawCmd.toLowerCase();
  const nextFs = cloneNode(state.fs);
  let nextCwd = state.cwd;
  const nextEnv = { ...state.env };
  const switches = [];
  const positional = [];
  for (const a of args) {
    if (a.startsWith('/') && a.length >= 2 && /^[a-zA-Z?]+$/.test(a.slice(1))) {
      switches.push(a.toLowerCase());
    } else if (a.startsWith('-') && cmd === 'ping') {
      switches.push(a.toLowerCase());
    } else {
      positional.push(a);
    }
  }
  const hasSw = (sw) => switches.includes(sw.toLowerCase());

  const wrapOutput = (stdout, stderr = '', ok = true, extra = {}) => {
    if (redirectOp && ok) {
      if (!redirectTarget) {
        return { stdout: '', stderr: 'The syntax of the command is incorrect.', ok: false, state };
      }
      const abs = normalizeWindowsPath(nextCwd, redirectTarget);
      const { parent, name } = getParentAndName(nextFs, abs, 'windows');
      if (!parent || parent.type !== 'dir') {
        return { stdout: '', stderr: 'The system cannot find the path specified.', ok: false, state };
      }
      const existing = parent.children[name];
      const text = stdout.trimEnd();
      const content = redirectOp === '>>' && existing ? `${existing.content}\r\n${text}` : text;
      parent.children[name] = {
        type: 'file',
        attrs: 'A',
        size: content.length,
        content,
      };
      return {
        stdout: '',
        stderr,
        ok: true,
        state: { ...state, fs: nextFs, cwd: nextCwd, env: nextEnv },
        ...extra,
      };
    }
    return {
      stdout,
      stderr,
      ok,
      state: { ...state, fs: nextFs, cwd: nextCwd, env: nextEnv },
      ...extra,
    };
  };

  switch (cmd) {
    case 'help':
      return wrapOutput(
        [
          'stdcodeway Windows CMD Simulator — Supported Commands & Runtimes:',
          '  Internal   : DIR, CD/CHDIR, CLS, ECHO, TYPE, MD/MKDIR, RD/RMDIR, COPY, MOVE, REN, DEL/ERASE, SET, PATH, VER, DATE, TIME',
          '  External   : XCOPY, ROBOCOPY, FINDSTR, FIND, FC, ATTRIB, TREE, WHERE',
          '  System     : WHOAMI, HOSTNAME, SYSTEMINFO, TASKLIST, TASKKILL, CHKDSK, SFC, DISKPART, SHUTDOWN, DOSKEY',
          '  Networking : IPCONFIG [/ALL|/FLUSHDNS|/RELEASE|/RENEW], PING [-n|-t], TRACERT, NSLOOKUP, NETSH, NETSTAT [-ano], ARP [-a]',
          '  Runtimes   : gcc (C), g++ (C++), javac/java (JDK 21), python/pip (3.12), node/npm/npx (v22), start index.html',
        ].join('\n')
      );

    case 'cls':
      return wrapOutput('', '', true, { clear: true });

    case 'ver':
      return wrapOutput('Microsoft Windows [Version 10.0.26100.2033]');

    case 'whoami':
      return wrapOutput(`${(nextEnv.COMPUTERNAME || 'stdcodeway-pc').toLowerCase()}\\${(nextEnv.USERNAME || 'student').toLowerCase()}`);

    case 'hostname':
      return wrapOutput(nextEnv.COMPUTERNAME || 'STDCODEWAY-PC');

    case 'date':
      return wrapOutput(`The current date is: ${new Date().toLocaleDateString()}`);

    case 'time':
      return wrapOutput(`The current time is: ${new Date().toLocaleTimeString()}`);

    case 'echo':
    case 'echo.':
      if (cmd === 'echo.') return wrapOutput('');
      return wrapOutput(
        positional
          .map((p) => p.replace(/%([A-Z_]+)%/gi, (_, k) => nextEnv[k.toUpperCase()] ?? ''))
          .join(' ') || 'ECHO is on.'
      );

    case 'dir': {
      const bare = hasSw('/b');
      const wide = hasSw('/w');
      const showSub = hasSw('/s');
      const target = positional[0] || '';
      const abs = normalizeWindowsPath(nextCwd, target);
      const node = getNode(nextFs, abs, 'windows');
      if (!node || node.type !== 'dir') {
        return wrapOutput('', 'File Not Found', false);
      }

      const listOne = (dirNode, dirPath) => {
        const entries = Object.entries(dirNode.children || {}).sort(([a], [b]) => a.localeCompare(b));
        if (bare) return entries.map(([n]) => n).join('\n');
        if (wide) {
          return [
            ` Volume in drive C is Windows`,
            ` Directory of ${dirPath}`,
            '',
            entries.map(([n, c]) => (c.type === 'dir' ? `[${n}]` : n)).join('   '),
          ].join('\n');
        }
        const lines = [
          ' Volume in drive C is Windows',
          ' Volume Serial Number is 4F2A-8C19',
          '',
          ` Directory of ${dirPath}`,
          '',
        ];
        if (dirPath !== 'C:\\') {
          lines.push('12/21/2026  08:00 AM    <DIR>          .');
          lines.push('12/21/2026  08:00 AM    <DIR>          ..');
        }
        let fileCount = 0;
        let dirCount = 0;
        let totalBytes = 0;
        for (const [name, child] of entries) {
          if (child.type === 'dir') {
            dirCount++;
            lines.push(`12/21/2026  08:10 AM    <DIR>          ${name}`);
          } else {
            fileCount++;
            const sz = child.size ?? (child.content?.length || 0);
            totalBytes += sz;
            lines.push(`12/21/2026  08:10 AM    ${String(sz).padStart(14, ' ')} ${name}`);
          }
        }
        lines.push(`               ${fileCount} File(s) ${String(totalBytes).padStart(14, ' ')} bytes`);
        lines.push(`               ${dirCount} Dir(s)  36,421,120,000 bytes free`);
        if (showSub) {
          for (const [name, child] of entries) {
            if (child.type === 'dir') {
              lines.push('');
              lines.push(listOne(child, `${dirPath}${dirPath.endsWith('\\') ? '' : '\\'}${name}`));
            }
          }
        }
        return lines.join('\n');
      };

      return wrapOutput(listOne(node, abs));
    }

    case 'cd':
    case 'chdir': {
      const target = positional.filter((p) => p.toLowerCase() !== '/d')[0];
      if (!target) return wrapOutput(nextCwd);
      const abs = normalizeWindowsPath(nextCwd, target);
      const node = getNode(nextFs, abs, 'windows');
      if (!node || node.type !== 'dir') {
        return wrapOutput('', 'The system cannot find the path specified.', false);
      }
      nextCwd = abs;
      return wrapOutput('');
    }

    case 'md':
    case 'mkdir': {
      if (!positional.length) return wrapOutput('', 'The syntax of the command is incorrect.', false);
      for (const target of positional) {
        const abs = normalizeWindowsPath(nextCwd, target);
        const parts = abs.replace(/^[a-zA-Z]:\\?/, '').split('\\').filter(Boolean);
        let cur = nextFs;
        for (const part of parts) {
          const existing = Object.keys(cur.children).find((k) => k.toLowerCase() === part.toLowerCase());
          if (!existing) cur.children[part] = { type: 'dir', attrs: 'D', children: {} };
          cur = cur.children[existing || part];
        }
      }
      return wrapOutput('');
    }

    case 'rd':
    case 'rmdir': {
      if (!positional.length) return wrapOutput('', 'The syntax of the command is incorrect.', false);
      const recursive = hasSw('/s');
      for (const target of positional) {
        const abs = normalizeWindowsPath(nextCwd, target);
        const { parent, name } = getParentAndName(nextFs, abs, 'windows');
        if (!parent || !(name in parent.children)) {
          return wrapOutput('', 'The system cannot find the file specified.', false);
        }
        const node = parent.children[name];
        if (node.type !== 'dir') return wrapOutput('', 'The directory name is invalid.', false);
        if (Object.keys(node.children || {}).length > 0 && !recursive) {
          return wrapOutput('', 'The directory is not empty. (Use rd /s)', false);
        }
        delete parent.children[name];
      }
      return wrapOutput('');
    }

    case 'type': {
      if (!positional[0]) return wrapOutput('', 'The syntax of the command is incorrect. Usage: type filename', false);
      if (positional[0].toLowerCase() === 'nul') return wrapOutput('');
      const abs = normalizeWindowsPath(nextCwd, positional[0]);
      const node = getNode(nextFs, abs, 'windows');
      if (!node || node.type !== 'file') {
        return wrapOutput('', 'The system cannot find the file specified.', false);
      }
      return wrapOutput(node.content || '');
    }

    case 'copy':
    case 'xcopy':
    case 'robocopy': {
      if (positional.length < 2) return wrapOutput('', 'The syntax of the command is incorrect. Usage: copy src dst', false);
      const [srcArg, dstArg] = positional;
      const srcAbs = normalizeWindowsPath(nextCwd, srcArg);
      const srcNode = getNode(nextFs, srcAbs, 'windows');
      if (!srcNode) return wrapOutput('', 'The system cannot find the file specified.', false);
      const dstAbs = normalizeWindowsPath(nextCwd, dstArg);
      const existingDst = getNode(nextFs, dstAbs, 'windows');
      if (existingDst && existingDst.type === 'dir') {
        const name = srcAbs.split('\\').pop();
        existingDst.children[name] = cloneNode(srcNode);
      } else {
        const { parent, name } = getParentAndName(nextFs, dstAbs, 'windows');
        if (!parent || parent.type !== 'dir') {
          return wrapOutput('', 'The system cannot find the path specified.', false);
        }
        parent.children[name] = cloneNode(srcNode);
      }
      return wrapOutput(cmd === 'copy' ? '        1 file(s) copied.' : '1 File(s) copied');
    }

    case 'move': {
      if (positional.length < 2) return wrapOutput('', 'The syntax of the command is incorrect.', false);
      const [srcArg, dstArg] = positional;
      const srcAbs = normalizeWindowsPath(nextCwd, srcArg);
      const { parent: srcP, name: srcName } = getParentAndName(nextFs, srcAbs, 'windows');
      if (!srcP || !(srcName in srcP.children)) {
        return wrapOutput('', 'The system cannot find the file specified.', false);
      }
      const node = srcP.children[srcName];
      const dstAbs = normalizeWindowsPath(nextCwd, dstArg);
      const existingDst = getNode(nextFs, dstAbs, 'windows');
      if (existingDst && existingDst.type === 'dir') {
        existingDst.children[srcName] = cloneNode(node);
      } else {
        const { parent: dstP, name: dstName } = getParentAndName(nextFs, dstAbs, 'windows');
        if (!dstP) return wrapOutput('', 'The system cannot find the path specified.', false);
        dstP.children[dstName] = cloneNode(node);
      }
      delete srcP.children[srcName];
      return wrapOutput('        1 file(s) moved.');
    }

    case 'ren':
    case 'rename': {
      if (positional.length < 2) return wrapOutput('', 'The syntax of the command is incorrect.', false);
      const srcAbs = normalizeWindowsPath(nextCwd, positional[0]);
      const { parent, name } = getParentAndName(nextFs, srcAbs, 'windows');
      if (!parent || !(name in parent.children)) {
        return wrapOutput('', 'The system cannot find the file specified.', false);
      }
      const newName = positional[1].split('\\').pop();
      parent.children[newName] = parent.children[name];
      delete parent.children[name];
      return wrapOutput('');
    }

    case 'del':
    case 'erase': {
      if (!positional.length) return wrapOutput('', 'The syntax of the command is incorrect.', false);
      for (const target of positional) {
        const abs = normalizeWindowsPath(nextCwd, target);
        const { parent, name } = getParentAndName(nextFs, abs, 'windows');
        if (!parent || !(name in parent.children)) {
          return wrapOutput('', `Could Not Find ${abs}`, false);
        }
        if (parent.children[name].type === 'dir') {
          return wrapOutput('', 'Access is denied. Use RD /S to remove a directory.', false);
        }
        delete parent.children[name];
      }
      return wrapOutput('');
    }

    case 'findstr':
    case 'find': {
      const pattern = positional[0];
      const fileArg = positional[1];
      if (!pattern || !fileArg) {
        return wrapOutput('', `FINDSTR: Bad command line. Usage: ${cmd.toUpperCase()} "text" filename`, false);
      }
      const abs = normalizeWindowsPath(nextCwd, fileArg);
      const node = getNode(nextFs, abs, 'windows');
      if (!node || node.type !== 'file') return wrapOutput('', `FINDSTR: Cannot open ${fileArg}`, false);
      const ignoreCase = hasSw('/i');
      const showNum = hasSw('/n');
      const cleanPat = pattern.replace(/^"|"$/g, '');
      const re = new RegExp(cleanPat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), ignoreCase ? 'i' : '');
      const matches = [];
      (node.content || '').split(/\r?\n/).forEach((line, idx) => {
        if (re.test(line)) matches.push(`${showNum ? `${idx + 1}:` : ''}${line}`);
      });
      return wrapOutput(matches.join('\n') || '(no matches found)');
    }

    case 'fc':
      if (positional.length < 2) return wrapOutput('', 'FC: Insufficient number of file specifications', false);
      return wrapOutput(`Comparing files ${positional[0]} and ${positional[1]}\nFC: comparison complete (simulated).`);

    case 'attrib': {
      if (!positional[0]) return wrapOutput('', 'Parameter format not correct. Try: attrib welcome.txt', false);
      const abs = normalizeWindowsPath(nextCwd, positional[0]);
      const node = getNode(nextFs, abs, 'windows');
      if (!node) return wrapOutput('', `File not found - ${positional[0]}`, false);
      return wrapOutput(`${node.attrs || 'A'}            ${abs}`);
    }

    case 'tree': {
      const target = positional[0] || '.';
      const abs = normalizeWindowsPath(nextCwd, target);
      const node = getNode(nextFs, abs, 'windows');
      if (!node || node.type !== 'dir') return wrapOutput('', 'Invalid path', false);
      const lines = ['Folder PATH listing for volume Windows', abs];
      buildTreeWindows(node, '', lines, hasSw('/f'));
      return wrapOutput(lines.join('\n'));
    }

    case 'where': {
      const target = (positional[0] || '').toLowerCase();
      if (!target) return wrapOutput('', 'ERROR: Invalid syntax. Usage: where command', false);
      const bins = ['cmd', 'ipconfig', 'ping', 'tracert', 'nslookup', 'netsh', 'netstat', 'tasklist'];
      const clean = target.replace(/\.exe$/, '');
      if (bins.includes(clean)) return wrapOutput(`C:\\Windows\\System32\\${clean}.exe`);
      return wrapOutput('', 'INFO: Could not find files for the given pattern(s).', false);
    }

    case 'set': {
      if (!positional[0]) {
        return wrapOutput(Object.entries(nextEnv).map(([k, v]) => `${k}=${v}`).join('\n'));
      }
      const raw = positional.join(' ');
      if (raw.includes('=')) {
        const [k, ...rest] = raw.split('=');
        nextEnv[k.trim().toUpperCase()] = rest.join('=');
        return wrapOutput('');
      }
      const val = nextEnv[raw.toUpperCase()];
      return val ? wrapOutput(`${raw.toUpperCase()}=${val}`) : wrapOutput('', `Environment variable ${raw} not defined`, false);
    }

    case 'path':
      return wrapOutput(`PATH=${nextEnv.PATH}`);

    case 'systeminfo':
      return wrapOutput(
        [
          `Host Name:                 ${nextEnv.COMPUTERNAME || 'STDCODEWAY-PC'}`,
          'OS Name:                   Microsoft Windows 11 Home',
          'OS Version:                10.0.26100 N/A Build 26100',
          'System Type:               x64-based PC',
          'Total Physical Memory:     16,384 MB',
          'Available Physical Memory: 9,412 MB',
          'Network Card(s):           1 NIC(s) Installed (Ethernet0)',
        ].join('\n')
      );

    case 'tasklist':
      return wrapOutput(
        [
          'Image Name                     PID Session Name        Mem Usage',
          '========================= ======== ================ ============',
          'System Idle Process              0 Services                    8 K',
          'explorer.exe                  3412 Console                98,420 K',
          'cmd.exe                       6120 Console                 4,812 K',
          'code.exe                      7488 Console               214,600 K',
        ].join('\n')
      );

    case 'taskkill':
      if (!positional.length && !hasSw('/im') && !hasSw('/pid')) {
        return wrapOutput('', 'ERROR: Invalid syntax. Try: taskkill /PID 6120 /F', false);
      }
      return wrapOutput('SUCCESS: The process has been terminated (simulated).');

    case 'ipconfig': {
      if (hasSw('/flushdns')) {
        return wrapOutput('Windows IP Configuration\n\nSuccessfully flushed the DNS Resolver Cache.');
      }
      if (hasSw('/release')) {
        return wrapOutput('Windows IP Configuration\n\nEthernet adapter Ethernet0:\n   IPv4 Address. . . . . . . . . . . : 0.0.0.0 (released)');
      }
      if (hasSw('/renew')) {
        return wrapOutput('Windows IP Configuration\n\nEthernet adapter Ethernet0:\n   IPv4 Address. . . . . . . . . . . : 192.168.1.42 (renewed)');
      }
      if (hasSw('/all')) {
        return wrapOutput(
          [
            'Windows IP Configuration',
            '',
            `   Host Name . . . . . . . . . . . . : ${nextEnv.COMPUTERNAME || 'STDCODEWAY-PC'}`,
            '   DHCP Enabled. . . . . . . . . . . : Yes',
            '   Physical Address. . . . . . . . . : 02-42-AC-11-00-08',
            '   IPv4 Address. . . . . . . . . . . : 192.168.1.42(Preferred)',
            '   Subnet Mask . . . . . . . . . . . : 255.255.255.0',
            '   Default Gateway . . . . . . . . . : 192.168.1.1',
            '   DNS Servers . . . . . . . . . . . : 8.8.8.8',
          ].join('\n')
        );
      }
      return wrapOutput(
        [
          'Windows IP Configuration',
          '',
          'Ethernet adapter Ethernet0:',
          '   IPv4 Address. . . . . . . . . . . : 192.168.1.42',
          '   Subnet Mask . . . . . . . . . . . : 255.255.255.0',
          '   Default Gateway . . . . . . . . . : 192.168.1.1',
        ].join('\n')
      );
    }

    case 'ping': {
      const { count, continuous, host } = parsePingArgs(args, 'windows');
      if (!host) return wrapOutput('', 'IP address must be specified. Usage: ping google.com', false);
      const ip = resolveSimIp(host);
      const lines = [`Pinging ${host} [${ip}] with 32 bytes of data:`];
      for (let i = 1; i <= count; i++) {
        lines.push(`Reply from ${ip}: bytes=32 time=${11 + i}ms TTL=56`);
      }
      if (continuous) {
        lines.push('(Continuous ping -t preview capped at 4 replies in browser sandbox)');
      }
      lines.push(`\nPing statistics for ${ip}:\n    Packets: Sent = ${count}, Received = ${count}, Lost = 0 (0% loss)`);
      return wrapOutput(lines.join('\n'));
    }

    case 'tracert': {
      const host = positional.find((p) => !p.startsWith('-'))?.replace(/^https?:\/\//i, '').split('/')[0];
      if (!host) return wrapOutput('', 'Usage: tracert target_name', false);
      const ip = resolveSimIp(host);
      return wrapOutput(
        [
          `Tracing route to ${host} [${ip}]`,
          'over a maximum of 30 hops:',
          '  1     2 ms     1 ms     1 ms  192.168.1.1',
          '  2     7 ms     8 ms     7 ms  10.14.0.1',
          `  3    14 ms    13 ms    14 ms  ${host} [${ip}]`,
          'Trace complete.',
        ].join('\n')
      );
    }

    case 'nslookup': {
      const host = positional.find((p) => !p.startsWith('-'))?.replace(/^https?:\/\//i, '').split('/')[0];
      if (!host) return wrapOutput('', 'Usage: nslookup hostname', false);
      const ip = resolveSimIp(host);
      return wrapOutput(
        `Server:  dns.google\nAddress:  8.8.8.8\n\nNon-authoritative answer:\nName:    ${host}\nAddress:  ${ip}`
      );
    }

    case 'netsh': {
      const joined = args.join(' ').toLowerCase();
      if (joined.includes('wlan show profiles')) {
        return wrapOutput('Profiles on interface Wi-Fi:\n    All User Profile     : Campus-WiFi-5G\n    All User Profile     : HomeLab-Net');
      }
      if (joined.includes('interface show interface')) {
        return wrapOutput('Admin State    State          Type             Interface Name\nEnabled        Connected      Dedicated        Ethernet0');
      }
      if (joined.includes('firewall') || joined.includes('advfirewall')) {
        return wrapOutput('Domain Profile: ON | Private Profile: ON | Public Profile: ON');
      }
      return wrapOutput('Usage: netsh wlan show profiles | netsh interface show interface | netsh advfirewall show allprofiles');
    }

    case 'netstat':
      return wrapOutput(
        [
          'Active Connections',
          '  Proto  Local Address          Foreign Address        State           PID',
          '  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       940',
          '  TCP    127.0.0.1:8080         0.0.0.0:0              LISTENING       6120',
          '  TCP    192.168.1.42:51422     93.184.216.34:443      ESTABLISHED     7488',
        ].join('\n')
      );

    case 'arp':
      return wrapOutput(
        'Interface: 192.168.1.42 --- 0x4\n  Internet Address      Physical Address      Type\n  192.168.1.1           aa-bb-cc-dd-ee-01     dynamic\n  192.168.1.255         ff-ff-ff-ff-ff-ff     static'
      );

    case 'chkdsk':
      return wrapOutput('The type of the file system is NTFS.\nWindows has scanned the file system and found no problems (simulated).');

    case 'sfc':
      if (hasSw('/scannow')) {
        return wrapOutput('Beginning system scan...\nVerification 100% complete.\nWindows Resource Protection did not find any integrity violations (simulated).');
      }
      return wrapOutput('Usage: sfc /scannow');

    case 'diskpart':
      return wrapOutput('Microsoft DiskPart (simulated)\nDISKPART> list disk\n  Disk 0    Online          256 GB  (safe read-only simulation)');

    case 'shutdown':
      return wrapOutput('Shutdown command simulated safely (use /s /t 60, /r, or /a to abort).');

    case 'doskey':
      return wrapOutput(state.history.join('\n') || '(empty history)');

    // ---- Pre-loaded Windows Programming Runtimes ----
    case 'gcc':
    case 'g++': {
      const langId = cmd === 'g++' ? 'cpp' : 'c';
      const ver = cmd === 'g++' ? 'g++ (MinGW-w64) 14.2.0' : 'gcc (MinGW-w64) 14.2.0';
      if (args.includes('--version') || args.includes('-v') || args.includes('-V')) {
        return wrapOutput(`${ver}\nStandard libraries pre-loaded: stdio.h, stdlib.h, math.h, string.h, iostream, cmath, string, vector, algorithm (STL)`);
      }
      const src = args.find((a) => /\.(c|cpp|cc)$/i.test(a));
      if (!src) {
        return wrapOutput(`${ver}\nTip: Run \`${cmd} Projects\\${langId === 'cpp' ? 'main.cpp' : 'main.c'} -o main.exe\` or use the ${langId === 'cpp' ? 'C++' : 'C'} runtime tab above.`);
      }
      const abs = normalizeWindowsPath(nextCwd, src);
      const node = getNode(nextFs, abs, 'windows');
      if (!node || node.type !== 'file') {
        return wrapOutput('', `${cmd}: error: ${src}: No such file or directory`, false);
      }
      const check = validateCodeStrict(langId, node.content || '');
      if (!check.ok) {
        return wrapOutput('', `${src}:${check.error.line}:${check.error.column}: error [${check.error.kind}]: ${check.error.message}\nHint: ${check.error.hint}`, false);
      }
      const oIdx = args.indexOf('-o');
      const outName = oIdx !== -1 && args[oIdx + 1] ? args[oIdx + 1] : 'a.exe';
      const outAbs = normalizeWindowsPath(nextCwd, outName);
      const { parent, name } = getParentAndName(nextFs, outAbs, 'windows');
      if (parent && parent.type === 'dir') {
        parent.children[name] = { type: 'file', attrs: 'A', size: 16384, content: `[compiled-${langId}]`, compiledLang: langId, sourceCode: node.content };
      }
      return wrapOutput(`Compiled ${src} -> ${outName} with 0 errors. Run \`${outName}\` to execute.`);
    }

    case 'javac': {
      if (args.includes('-version') || args.includes('--version')) {
        return wrapOutput('javac 21.0.5 (Eclipse Temurin JDK — java.lang, java.util, java.io, Scanner, Collections ready)');
      }
      const src = args.find((a) => /\.java$/i.test(a));
      if (!src) return wrapOutput('javac 21.0.5 — Usage: javac Projects\\Main.java (or switch to the Java runtime tab above).');
      const abs = normalizeWindowsPath(nextCwd, src);
      const node = getNode(nextFs, abs, 'windows');
      if (!node || node.type !== 'file') return wrapOutput('', `error: file not found: ${src}`, false);
      const check = validateCodeStrict('java', node.content || '');
      if (!check.ok) {
        return wrapOutput('', `${src}:${check.error.line}: error [${check.error.kind}]: ${check.error.message}\nHint: ${check.error.hint}`, false);
      }
      return wrapOutput(`Compiled ${src} -> ${src.replace(/\.java$/i, '.class')} successfully (JDK 21).`);
    }

    case 'java': {
      if (args.includes('-version') || args.includes('--version')) {
        return wrapOutput('openjdk version "21.0.5" 2026-10-15\nOpenJDK Runtime Environment (java.lang, java.util, java.io, OOP & collections pre-loaded)');
      }
      const target = args.find((a) => !a.startsWith('-'));
      if (!target) return wrapOutput('Java JDK 21 ready — Run `java Projects\\Main.java` or switch to the Java (JDK) runtime tab above.');
      const candidate = /\.java$/i.test(target) ? target : `${target}.java`;
      const abs = normalizeWindowsPath(nextCwd, candidate);
      const projAbs = normalizeWindowsPath('C:\\Users\\Student\\Projects', candidate);
      const node = getNode(nextFs, abs, 'windows') || getNode(nextFs, projAbs, 'windows');
      if (!node || node.type !== 'file') {
        return wrapOutput('', `Error: Could not find or load main class ${target}`, false);
      }
      const res = simulateCode('java', node.content || '');
      if (!res.ok) return wrapOutput('', `${res.error.kind} (Line ${res.error.line}): ${res.error.message}`, false);
      return wrapOutput(res.output);
    }

    case 'python':
    case 'python3': {
      if (args.includes('--version') || args.includes('-V')) {
        return wrapOutput('Python 3.12.7 (stdlib: math, random, datetime, json, re, statistics + numpy, pandas, scipy, matplotlib, requests, flask, pytest, pillow, sympy)');
      }
      const cIdx = args.indexOf('-c');
      if (cIdx !== -1 && args[cIdx + 1]) {
        const res = simulateCode('python', args[cIdx + 1]);
        if (!res.ok) return wrapOutput('', `${res.error.kind} (Line ${res.error.line}): ${res.error.message}\nHint: ${res.error.hint}`, false);
        return wrapOutput(res.output);
      }
      const fileArg = args.find((a) => !a.startsWith('-'));
      if (!fileArg) return wrapOutput('Python 3.12.7 ready — Run `python Projects\\hello.py`, `python -c "print(2+3)"`, or use the Python tab above.');
      const abs = normalizeWindowsPath(nextCwd, fileArg);
      const node = getNode(nextFs, abs, 'windows');
      if (!node || node.type !== 'file') return wrapOutput('', `python: can't open file '${fileArg}': [Errno 2] No such file or directory`, false);
      const res = simulateCode('python', node.content || '');
      if (!res.ok) return wrapOutput('', `${res.error.kind} (Line ${res.error.line}): ${res.error.message}\nHint: ${res.error.hint}`, false);
      return wrapOutput(res.output);
    }

    case 'pip':
    case 'pip3': {
      const pkgs = state.installedPackages || ['numpy', 'pandas', 'scipy', 'matplotlib', 'requests', 'flask', 'pytest', 'pillow', 'sympy'];
      const sub = (args[0] || '').toLowerCase();
      if (sub === '--version' || sub === '-v') return wrapOutput('pip 24.3 from C:\\Python312\\Lib\\site-packages\\pip (python 3.12)');
      if (sub === 'list') {
        return wrapOutput(['Package      Version', '------------ -------', ...pkgs.map((p) => `${p.padEnd(12)} latest`)].join('\n'));
      }
      if (sub === 'install') {
        const pkg = args[1];
        if (!pkg) return wrapOutput('', 'ERROR: You must give at least one requirement to install', false);
        const nextList = pkgs.includes(pkg) ? pkgs : [...pkgs, pkg];
        return {
          stdout: `Collecting ${pkg}...\nSuccessfully installed ${pkg}-latest`,
          stderr: '',
          ok: true,
          state: { ...state, fs: nextFs, cwd: nextCwd, env: nextEnv, installedPackages: nextList },
        };
      }
      return wrapOutput('pip 24.3 — Usage: pip list | pip install <package> | pip --version');
    }

    case 'node': {
      if (args.includes('-v') || args.includes('--version')) {
        return wrapOutput('v22.12.0 (Node.js LTS — npm 11.0 pre-loaded)');
      }
      const eIdx = args.indexOf('-e');
      if (eIdx !== -1 && args[eIdx + 1]) {
        const exprCode = args[eIdx + 1];
        const check = validateCodeStrict('javascript', exprCode);
        if (!check.ok) return wrapOutput('', `${check.error.kind} (Line ${check.error.line}): ${check.error.message}`, false);
        const m = exprCode.match(/console\.log\((.*)\);?$/);
        if (m) return wrapOutput(m[1].replace(/^["'`]|["'`]$/g, ''));
        return wrapOutput(`Executed: ${exprCode} (use the JS (Node.js) tab above for full live console output)`);
      }
      const fileArg = args.find((a) => !a.startsWith('-'));
      if (!fileArg) return wrapOutput('Welcome to Node.js v22.12.0 — Run `node Projects\\app.js` or switch to the JS (Node.js) tab above.');
      const abs = normalizeWindowsPath(nextCwd, fileArg);
      const node = getNode(nextFs, abs, 'windows');
      if (!node || node.type !== 'file') return wrapOutput('', `Error: Cannot find module '${abs}'`, false);
      const check = validateCodeStrict('javascript', node.content || '');
      if (!check.ok) return wrapOutput('', `${check.error.kind} (Line ${check.error.line}): ${check.error.message}`, false);
      const logs = [];
      for (const line of (node.content || '').split(/\r?\n/)) {
        const lm = line.trim().match(/^console\.log\((.*)\);?$/);
        if (lm) logs.push(lm[1].replace(/^["'`]|["'`]$/g, ''));
      }
      return wrapOutput(logs.join('\n') || `Executed ${fileArg} cleanly.`);
    }

    case 'npm':
    case 'npx': {
      const pkgs = state.npmPackages || ['express', 'react', 'vite', 'axios', 'lodash', 'dotenv'];
      const sub = (args[0] || '').toLowerCase();
      if (sub === '-v' || sub === '--version' || args.length === 0) {
        return wrapOutput('11.0.0');
      }
      if (sub === 'list' || sub === 'ls') {
        return wrapOutput(`stdcodeway-win@1.0.0 C:\\Users\\Student\n${pkgs.map((p) => `├── ${p}@latest`).join('\n')}`);
      }
      if (sub === 'install' || sub === 'i') {
        const pkg = args[1];
        if (!pkg) return wrapOutput('up to date, audited 6 packages in 1s');
        const nextList = pkgs.includes(pkg) ? pkgs : [...pkgs, pkg];
        return {
          stdout: `added 1 package (${pkg}), audited ${nextList.length} packages in 1s`,
          stderr: '',
          ok: true,
          state: { ...state, fs: nextFs, cwd: nextCwd, env: nextEnv, npmPackages: nextList },
        };
      }
      return wrapOutput(`${cmd} ${args.join(' ')} — completed (simulated).`);
    }

    case 'start': {
      const target = positional[0] || 'index.html';
      if (/\.html?$/i.test(target)) {
        return wrapOutput(`Opened ${target} in preview — switch to the HTML tab above to edit & preview live!`);
      }
      if (/\.css$/i.test(target)) {
        return wrapOutput(`Opened ${target} — switch to the CSS tab above to validate & preview live!`);
      }
      return wrapOutput(`Started ${target} (simulated).`);
    }

    case 'color':
    case 'title':
      return wrapOutput('');

    case 'exit':
      return wrapOutput('Session remains open in sandbox — switch OS tabs anytime.');

    default: {
      // Allow executing compiled .exe files created via gcc / g++ inside the virtual FS
      const exeName = rawCmd.replace(/^\.[\\/]/, '');
      const exeAbs = normalizeWindowsPath(nextCwd, exeName);
      const exeNode = getNode(nextFs, exeAbs, 'windows');
      if (exeNode && exeNode.compiledLang && exeNode.sourceCode) {
        const res = simulateCode(exeNode.compiledLang, exeNode.sourceCode);
        if (!res.ok) return wrapOutput('', `${res.error.kind}: ${res.error.message}`, false);
        return wrapOutput(res.output);
      }
      return wrapOutput(
        '',
        `'${rawCmd}' is not recognized as an internal or external command,\noperable program or batch file.`,
        false
      );
    }
  }
}

export function executeTerminalCommand(rawInput, state) {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { stdout: '', stderr: '', ok: true, state };
  }

  const nextStateBase = {
    ...state,
    history: [...state.history, trimmed].slice(-60),
  };

  if (state.os === 'windows') {
    return executeWindowsCommand(trimmed, nextStateBase);
  }

  // Linux pipe support (e.g., cat file | grep text | wc -l)
  const segments = trimmed.split('|').map((s) => s.trim()).filter(Boolean);
  let curState = nextStateBase;
  let pipeInput = null;
  let lastResult = { stdout: '', stderr: '', ok: true, state: curState };
  for (const seg of segments) {
    lastResult = executeLinuxSingle(seg, curState, pipeInput);
    if (!lastResult.ok) return lastResult;
    curState = lastResult.state;
    pipeInput = lastResult.stdout;
  }
  return lastResult;
}
