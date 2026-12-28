// Dual-layer client-side persistence store for stdcodeway (IndexedDB + localStorage).
// Guarantees instant synchronous hydration on refresh via localStorage while mirroring
// full workspace snapshots (code, filenames, cursors, logs, history, virtual FS) into
// IndexedDB for resilient, larger-capacity storage. Falls back safely if either is blocked.

import {
  sanitizeCodeInput,
  sanitizeText,
  sanitizeUrlParam,
} from './security.js';

export const WORKSPACE_LS_KEY = 'stdcodeway-workspace-v1';
const IDB_NAME = 'stdcodeway-archive-db';
const IDB_VERSION = 1;
const IDB_STORE = 'workspace_state';
const IDB_KEY = 'active_session';

const MAX_LOGS_PER_OS = 120;
const MAX_HISTORY_PER_OS = 80;

export const ALLOWED_OS = ['linux', 'windows'];
export const ALLOWED_RUNTIMES = ['os', 'c', 'cpp', 'java', 'python', 'javascript', 'html', 'css'];
export const ALLOWED_CODE_LANGS = ['html', 'css', 'javascript', 'python', 'java', 'c', 'cpp'];

export function createEmptyRuntimeCode() {
  return {
    c: '',
    cpp: '',
    java: '',
    python: '',
    javascript: '',
    html: '',
    css: '',
  };
}

export function createDefaultWorkspaceMeta() {
  return {
    terminal: {
      activeOs: 'linux',
      activeRuntime: 'os',
      input: '',
      codeByOs: {
        linux: createEmptyRuntimeCode(),
        windows: createEmptyRuntimeCode(),
      },
      filenamesByRuntime: {
        c: 'main.c',
        cpp: 'main.cpp',
        java: 'Main.java',
        python: 'main.py',
        javascript: 'script.js',
        html: 'index.html',
        css: 'styles.css',
      },
      cursors: {},
      logs: null, // populated with welcome entries by Terminal when null
      sessions: null, // populated with initial virtual FS by Terminal when null
      vizMode: '2d',
    },
    playground: {
      activeLang: 'html',
      tierByLang: {
        html: 'basics',
        css: 'basics',
        javascript: 'basics',
        python: 'basics',
        java: 'basics',
        c: 'basics',
        cpp: 'basics',
      },
      codeByKey: {},
      cursors: {},
    },
    lessons: {
      activeLang: 'java',
      activeIndexByLang: {},
      draftCodeByLesson: {},
      cursors: {},
    },
    visualizer: {
      activeLang: 'python',
      code: '',
    },
    updatedAt: null,
  };
}

function sanitizeCodeMap(rawMap) {
  const base = createEmptyRuntimeCode();
  if (!rawMap || typeof rawMap !== 'object') return base;
  for (const key of ALLOWED_CODE_LANGS) {
    if (typeof rawMap[key] === 'string') {
      base[key] = sanitizeCodeInput(rawMap[key]);
    }
  }
  return base;
}

function sanitizeLogList(rawList) {
  if (!Array.isArray(rawList)) return null;
  return rawList
    .filter((entry) => entry && typeof entry === 'object' && typeof entry.type === 'string')
    .slice(-MAX_LOGS_PER_OS)
    .map((entry, idx) => ({
      id: typeof entry.id === 'string' ? entry.id.slice(0, 80) : `log-${idx}`,
      type: sanitizeText(entry.type, { maxLength: 24 }) || 'stdout',
      text: typeof entry.text === 'string' ? entry.text.slice(0, 12000) : '',
      prompt: typeof entry.prompt === 'string' ? entry.prompt.slice(0, 120) : undefined,
      exitCode: typeof entry.exitCode === 'number' ? entry.exitCode : undefined,
      hint: entry.hint && typeof entry.hint === 'object' ? entry.hint : undefined,
    }));
}

function sanitizeSession(raw) {
  if (!raw || typeof raw !== 'object' || !raw.fs || typeof raw.cwd !== 'string') return null;
  const history = Array.isArray(raw.history)
    ? raw.history
        .filter((h) => typeof h === 'string')
        .map((h) => sanitizeText(h, { maxLength: 512 }))
        .filter(Boolean)
        .slice(-MAX_HISTORY_PER_OS)
    : [];
  return {
    ...raw,
    cwd: sanitizeText(raw.cwd, { maxLength: 260 }) || '/',
    history,
  };
}

function sanitizeCursorMap(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw)) {
    if (typeof k === 'string' && k.length <= 64 && Number.isFinite(Number(v)) && Number(v) >= 0) {
      out[k] = Math.floor(Number(v));
    }
  }
  return out;
}

export function sanitizeWorkspaceState(raw) {
  const def = createDefaultWorkspaceMeta();
  if (!raw || typeof raw !== 'object') return def;

  const t = raw.terminal && typeof raw.terminal === 'object' ? raw.terminal : {};
  const p = raw.playground && typeof raw.playground === 'object' ? raw.playground : {};
  const l = raw.lessons && typeof raw.lessons === 'object' ? raw.lessons : {};
  const v = raw.visualizer && typeof raw.visualizer === 'object' ? raw.visualizer : {};

  // Support migrating legacy flat runtimeCode if present
  const legacyCode = t.runtimeCode ? sanitizeCodeMap(t.runtimeCode) : null;
  const linuxCode = t.codeByOs?.linux
    ? sanitizeCodeMap(t.codeByOs.linux)
    : legacyCode || createEmptyRuntimeCode();
  const windowsCode = t.codeByOs?.windows
    ? sanitizeCodeMap(t.codeByOs.windows)
    : legacyCode || createEmptyRuntimeCode();

  const filenames = { ...def.terminal.filenamesByRuntime };
  if (t.filenamesByRuntime && typeof t.filenamesByRuntime === 'object') {
    for (const k of ALLOWED_CODE_LANGS) {
      const f = sanitizeText(t.filenamesByRuntime[k], { maxLength: 64 }).replace(/[/\\:*?"<>|]/g, '');
      if (f) filenames[k] = f;
    }
  }

  const sanitizedLogs =
    t.logs && typeof t.logs === 'object'
      ? {
          linux: sanitizeLogList(t.logs.linux),
          windows: sanitizeLogList(t.logs.windows),
        }
      : null;

  const sanitizedSessions =
    t.sessions && typeof t.sessions === 'object'
      ? {
          linux: sanitizeSession(t.sessions.linux),
          windows: sanitizeSession(t.sessions.windows),
        }
      : null;

  const pgCodeByKey = {};
  if (p.codeByKey && typeof p.codeByKey === 'object') {
    for (const [k, val] of Object.entries(p.codeByKey)) {
      if (typeof k === 'string' && /^[a-z]+:(basics|intermediate|project)$/.test(k) && typeof val === 'string') {
        pgCodeByKey[k] = sanitizeCodeInput(val);
      }
    }
  }

  const pgTierByLang = { ...def.playground.tierByLang };
  if (p.tierByLang && typeof p.tierByLang === 'object') {
    for (const k of ALLOWED_CODE_LANGS) {
      pgTierByLang[k] = sanitizeUrlParam(p.tierByLang[k], ['basics', 'intermediate', 'project'], 'basics');
    }
  }

  const lessonDraftCodeById = {};
  if (l.draftCodeByLesson && typeof l.draftCodeByLesson === 'object') {
    for (const [k, val] of Object.entries(l.draftCodeByLesson)) {
      if (typeof k === 'string' && /^[a-z0-9_-]{1,64}$/i.test(k) && typeof val === 'string') {
        lessonDraftCodeById[k] = sanitizeCodeInput(val);
      }
    }
  }

  const lessonIndexByLang = {};
  if (l.activeIndexByLang && typeof l.activeIndexByLang === 'object') {
    for (const [k, val] of Object.entries(l.activeIndexByLang)) {
      if (typeof k === 'string' && /^[a-z]{1,16}$/i.test(k) && Number.isFinite(Number(val))) {
        lessonIndexByLang[k] = Math.max(0, Math.floor(Number(val)));
      }
    }
  }

  return {
    terminal: {
      activeOs: sanitizeUrlParam(t.activeOs, ALLOWED_OS, 'linux'),
      activeRuntime: sanitizeUrlParam(t.activeRuntime, ALLOWED_RUNTIMES, 'os'),
      input: typeof t.input === 'string' ? t.input.slice(0, 512) : '',
      codeByOs: { linux: linuxCode, windows: windowsCode },
      filenamesByRuntime: filenames,
      cursors: sanitizeCursorMap(t.cursors),
      logs: sanitizedLogs && (sanitizedLogs.linux || sanitizedLogs.windows) ? sanitizedLogs : null,
      sessions:
        sanitizedSessions && (sanitizedSessions.linux || sanitizedSessions.windows)
          ? sanitizedSessions
          : null,
      vizMode: t.vizMode === '3d' ? '3d' : '2d',
    },
    playground: {
      activeLang: sanitizeUrlParam(p.activeLang, ALLOWED_CODE_LANGS, 'html'),
      tierByLang: pgTierByLang,
      codeByKey: pgCodeByKey,
      cursors: sanitizeCursorMap(p.cursors),
    },
    lessons: {
      activeLang: sanitizeUrlParam(l.activeLang, ['java', 'python', 'c', 'html', 'css'], 'java'),
      activeIndexByLang: lessonIndexByLang,
      draftCodeByLesson: lessonDraftCodeById,
      cursors: sanitizeCursorMap(l.cursors),
    },
    visualizer: {
      activeLang: sanitizeUrlParam(v.activeLang, ALLOWED_CODE_LANGS, 'python'),
      code: typeof v.code === 'string' ? sanitizeCodeInput(v.code) : '',
    },
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  };
}

export function readWorkspaceLocalSync() {
  try {
    if (typeof localStorage === 'undefined') return createDefaultWorkspaceMeta();
    const raw = localStorage.getItem(WORKSPACE_LS_KEY);
    if (!raw) return createDefaultWorkspaceMeta();
    return sanitizeWorkspaceState(JSON.parse(raw));
  } catch {
    return createDefaultWorkspaceMeta();
  }
}

export function writeWorkspaceLocalSync(state) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(WORKSPACE_LS_KEY, JSON.stringify(state));
  } catch {
    // Gracefully handle quota/privacy restrictions
  }
}

function openWorkspaceDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function readWorkspaceIndexedDb() {
  try {
    const db = await openWorkspaceDb();
    if (!db) return null;
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const getReq = store.get(IDB_KEY);
      getReq.onsuccess = () => resolve(getReq.result ? sanitizeWorkspaceState(getReq.result) : null);
      getReq.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function writeWorkspaceIndexedDb(state) {
  try {
    const db = await openWorkspaceDb();
    if (!db) return false;
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(state, IDB_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}
