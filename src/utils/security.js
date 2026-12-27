// Centralized production hardening utilities for stdcodeway:
//  - Input sanitization (text, display names, emails, code buffers, terminal commands, URL params)
//  - Safe progress payload validation (localStorage & Firestore boundaries)
//  - Sliding-window client-side rate limiters (auth, code execution, diagnostics, terminal, sync)
//  - Origin/CORS allowlist validation helper and non-sensitive security telemetry

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;

export const MAX_CODE_CHARS = 64000;
export const MAX_TERMINAL_CMD_CHARS = 512;
export const MAX_DISPLAY_NAME_CHARS = 64;
export const MAX_LOG_ENTRIES = 16;
export const MAX_LESSONS_STORED = 200;
export const MAX_ACTIVE_DATES_STORED = 730;
export const MAX_XP_VALUE = 1_000_000;

function stripControlChars(str, allowNewlines = false) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code === 0 || code === 127) continue;
    if (code < 32) {
      if (allowNewlines && (code === 10 || code === 13 || code === 9)) {
        out += str[i];
      } else if (code === 10 || code === 13 || code === 9) {
        out += ' ';
      }
      continue;
    }
    out += str[i];
  }
  return out;
}

/**
 * Strips null bytes and unsafe ASCII control characters, preserving newlines/tabs when requested.
 */
export function sanitizeText(value, { maxLength = 256, allowNewlines = false } = {}) {
  if (typeof value !== 'string') return '';
  return stripControlChars(value, allowNewlines).trim().slice(0, maxLength);
}

/**
 * Sanitizes student display names for profiles & printable certificates.
 */
export function sanitizeDisplayName(value) {
  return sanitizeText(value, { maxLength: MAX_DISPLAY_NAME_CHARS })
    .replace(/[<>`]/g, '')
    .replace(/\s{2,}/g, ' ');
}

/**
 * Normalizes and validates email addresses before passing to Firebase Auth.
 */
export function sanitizeEmail(value) {
  const clean = sanitizeText(value, { maxLength: 160 }).toLowerCase();
  return clean;
}

export function isValidEmail(value) {
  const clean = sanitizeEmail(value);
  return clean.length >= 5 && clean.length <= 160 && EMAIL_RE.test(clean);
}

/**
 * Guards code editors and client-side evaluators against NUL bytes and extreme payloads
 * that could trigger main-thread stalls or regex backtracking.
 */
export function sanitizeCodeInput(value, maxLength = MAX_CODE_CHARS) {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').replace(/\r\n/g, '\n').slice(0, maxLength);
}

/**
 * Guards simulated CLI terminal command inputs.
 */
export function sanitizeTerminalCommand(value) {
  return sanitizeText(value, { maxLength: MAX_TERMINAL_CMD_CHARS, allowNewlines: false });
}

/**
 * Strictly validates URL query parameters against an explicit allowlist.
 */
export function sanitizeUrlParam(value, allowlist, fallback) {
  if (typeof value !== 'string') return fallback;
  const clean = value.trim().toLowerCase();
  return allowlist.includes(clean) ? clean : fallback;
}

/**
 * Escapes HTML special characters when rendering untrusted strings in HTML contexts.
 */
export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Neutralizes dangerous top-level escape patterns inside student HTML/JS preview srcDoc
 * while preserving legitimate HTML5, legacy attributes (e.g. <body bgcolor="...">),
 * CSS3, Flexbox/Grid, animations, and sandboxed DOM scripts.
 */
export function sanitizePreviewHtml(rawHtml) {
  const clean = sanitizeCodeInput(rawHtml, MAX_CODE_CHARS);
  return clean
    // Prevent parent/top window navigation or javascript: href escapes inside iframes
    .replace(/(href\s*=\s*["'])\s*javascript:[^"']*(["'])/gi, '$1#$2')
    .replace(/\btarget\s*=\s*["']_(top|parent)["']/gi, 'target="_self"')
    .replace(/<meta[^>]+http-equiv\s*=\s*["']refresh["'][^>]*>/gi, '');
}

/**
 * Validates and clamps a persisted progress object read from localStorage or Firestore.
 */
export function sanitizeProgressPayload(raw, defaultState) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const clampInt = (n, min = 0, max = MAX_XP_VALUE) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return min;
    return Math.min(max, Math.max(min, Math.floor(num)));
  };

  const completedLessons = Array.isArray(src.completedLessons)
    ? Array.from(
        new Set(
          src.completedLessons
            .filter((id) => typeof id === 'string' && /^[a-z0-9_-]{1,64}$/i.test(id))
        )
      ).slice(0, MAX_LESSONS_STORED)
    : [];

  const activeDates = Array.isArray(src.activeDates)
    ? Array.from(
        new Set(
          src.activeDates.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
        )
      )
        .sort()
        .slice(-MAX_ACTIVE_DATES_STORED)
    : [];

  const gameHighScores = { ...defaultState.gameHighScores };
  if (src.gameHighScores && typeof src.gameHighScores === 'object') {
    for (const key of Object.keys(gameHighScores)) {
      gameHighScores[key] = clampInt(src.gameHighScores[key], 0, 100_000);
    }
  }

  const gameBestPct = { ...defaultState.gameBestPct };
  if (src.gameBestPct && typeof src.gameBestPct === 'object') {
    for (const key of Object.keys(gameBestPct)) {
      gameBestPct[key] = clampInt(src.gameBestPct[key], 0, 100);
    }
  }

  const activityLog = Array.isArray(src.activityLog)
    ? src.activityLog
        .filter((entry) => entry && typeof entry === 'object' && typeof entry.id === 'string')
        .slice(0, MAX_LOG_ENTRIES)
        .map((entry) => ({
          id: sanitizeText(entry.id, { maxLength: 80 }),
          type: sanitizeText(entry.type || 'milestone', { maxLength: 32 }),
          title: sanitizeText(entry.title || 'Activity', { maxLength: 120 }),
          detail: sanitizeText(entry.detail || '', { maxLength: 200 }),
          xp: clampInt(entry.xp, 0, 5000),
          timestamp:
            typeof entry.timestamp === 'string' && !Number.isNaN(Date.parse(entry.timestamp))
              ? entry.timestamp
              : new Date().toISOString(),
        }))
    : defaultState.activityLog;

  const lastActiveDate =
    typeof src.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(src.lastActiveDate)
      ? src.lastActiveDate
      : defaultState.lastActiveDate;

  return {
    ...defaultState,
    completedLessons,
    xp: clampInt(src.xp, 0, MAX_XP_VALUE),
    activeDates,
    lastActiveDate,
    studentName: sanitizeDisplayName(src.studentName || ''),
    playgroundRuns: clampInt(src.playgroundRuns, 0, 100_000),
    gamesPlayed: clampInt(src.gamesPlayed, 0, 100_000),
    gameHighScores,
    gameBestPct,
    activityLog: activityLog.length ? activityLog : defaultState.activityLog,
  };
}

/**
 * Sliding-window client-side rate limiter to protect Auth, code runners,
 * diagnostic analyzers, terminal execution, and cloud sync from spam/abuse.
 */
export function createRateLimiter({ name = 'limiter', maxRequests = 20, windowMs = 10_000 } = {}) {
  let timestamps = [];
  let blockedCount = 0;
  let totalCount = 0;

  return {
    name,
    maxRequests,
    windowMs,
    check() {
      const now = Date.now();
      const cutoff = now - windowMs;
      timestamps = timestamps.filter((t) => t > cutoff);
      totalCount += 1;

      if (timestamps.length >= maxRequests) {
        blockedCount += 1;
        const retryAfterMs = Math.max(200, timestamps[0] + windowMs - now);
        return {
          allowed: false,
          remaining: 0,
          retryAfterMs,
          retryAfterSec: Math.ceil(retryAfterMs / 1000),
        };
      }

      timestamps.push(now);
      return {
        allowed: true,
        remaining: maxRequests - timestamps.length,
        retryAfterMs: 0,
        retryAfterSec: 0,
      };
    },
    getStats() {
      const cutoff = Date.now() - windowMs;
      const active = timestamps.filter((t) => t > cutoff).length;
      return {
        name,
        maxRequests,
        windowMs,
        activeInWindow: active,
        totalAllowedOrChecked: totalCount,
        blockedCount,
      };
    },
    reset() {
      timestamps = [];
      blockedCount = 0;
      totalCount = 0;
    },
  };
}

// Shared application rate limiters
export const authRateLimiter = createRateLimiter({
  name: 'auth',
  maxRequests: 6,
  windowMs: 60_000,
});

export const codeRunRateLimiter = createRateLimiter({
  name: 'code-run',
  maxRequests: 24,
  windowMs: 10_000,
});

export const terminalCmdRateLimiter = createRateLimiter({
  name: 'terminal-cmd',
  maxRequests: 30,
  windowMs: 10_000,
});

export const diagnosticRateLimiter = createRateLimiter({
  name: 'ai-diagnostics',
  maxRequests: 40,
  windowMs: 10_000,
});

export const storageSyncRateLimiter = createRateLimiter({
  name: 'firestore-sync',
  maxRequests: 12,
  windowMs: 10_000,
});

/**
 * Returns configured CORS allowlist origins from environment variables plus current origin.
 */
export function getAllowedOrigins() {
  const configured = String(import.meta?.env?.VITE_ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);
  const current =
    typeof window !== 'undefined' && window.location?.origin ? [window.location.origin] : [];
  return Array.from(new Set([...current, ...configured]));
}

export function isOriginAllowed(origin) {
  if (!origin) return false;
  const normalized = String(origin).trim().replace(/\/$/, '');
  return getAllowedOrigins().includes(normalized);
}

/**
 * Parses fail-closed admin email allowlist from VITE_ADMIN_EMAILS.
 * Returns an empty Set when unconfigured so admin routes remain strictly inaccessible.
 */
export function getAdminEmailAllowlist() {
  const raw = String(import.meta?.env?.VITE_ADMIN_EMAILS || '');
  return new Set(
    raw
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter((e) => EMAIL_RE.test(e))
  );
}

export function isAuthorizedAdminUser(user) {
  if (!user || !user.email) return false;
  // Require verified email when Firebase reports verification status explicitly
  if (user.emailVerified === false && user.providerData?.[0]?.providerId === 'password') {
    return false;
  }
  const allowlist = getAdminEmailAllowlist();
  if (allowlist.size === 0) return false;
  return allowlist.has(String(user.email).trim().toLowerCase());
}

/**
 * Lightweight shared telemetry for diagnostic checks & security health (read-only snapshot).
 */
const diagnosticTelemetry = {
  totalRuns: 0,
  fixesSuggested: 0,
  fixesApplied: 0,
  lastEngineMs: 0,
};

export function recordDiagnosticRun({ durationMs = 0, hasSuggestion = false } = {}) {
  diagnosticTelemetry.totalRuns += 1;
  diagnosticTelemetry.lastEngineMs = Math.round(durationMs * 100) / 100;
  if (hasSuggestion) diagnosticTelemetry.fixesSuggested += 1;
}

export function recordDiagnosticFixApplied() {
  diagnosticTelemetry.fixesApplied += 1;
}

export function getSecurityTelemetrySnapshot() {
  return {
    diagnostics: { ...diagnosticTelemetry },
    rateLimiters: [
      authRateLimiter.getStats(),
      codeRunRateLimiter.getStats(),
      terminalCmdRateLimiter.getStats(),
      diagnosticRateLimiter.getStats(),
      storageSyncRateLimiter.getStats(),
    ],
    allowedOrigins: getAllowedOrigins(),
  };
}
