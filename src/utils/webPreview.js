// Browser-grade sandboxed iframe srcDoc builder for HTML, CSS, and JS previews.
// Ensures legacy HTML attributes (<body bgcolor="...">, <font>, <center>, <table>, etc.)
// AND modern CSS (inline style, <style>, background colors, gradients, Flexbox, Grid,
// animations, and DOM scripts) render identically to a real web browser across
// Terminal, Playground, and Games.

import { sanitizeCodeInput, sanitizePreviewHtml } from './security.js';

const NEUTRAL_BASE_CSS = `
  html, body {
    margin: 0;
    padding: 0;
    min-height: 100%;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  body {
    padding: 12px;
    box-sizing: border-box;
  }
`;

export function isFullHtmlDocument(rawHtml = '') {
  return /<!doctype\s+html|<html[\s>]|<head[\s>]|<body[\s>]/i.test(rawHtml);
}

export function hasCustomStyling(rawHtml = '') {
  return /<style[\s>]|style\s*=|bgcolor\s*=|<font[\s>]|<center[\s>]|<table[\s>]|<script[\s>]/i.test(
    rawHtml
  );
}

function ensureCharsetMeta(html) {
  if (/<meta[^>]+charset/i.test(html)) return html;
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head[^>]*>/i, (m) => `${m}\n  <meta charset="utf-8" />`);
  }
  return html;
}

/**
 * Builds a complete, browser-grade HTML document for `<iframe srcDoc={...}>`.
 *
 * Key behavior:
 * - Never wraps a full document (`<!DOCTYPE>`, `<html>`, `<head>`, `<body>`) inside a second `<body>`.
 * - Never injects template `companionCss` over `<body bgcolor="...">` or custom `<style>` rules.
 * - Supports legacy attributes (`bgcolor`, `text`, `link`, `align`, `<font>`, `<center>`, tables)
 *   alongside modern CSS3 (background-color, gradients, Flexbox, Grid, animations) and JS DOM.
 */
export function buildWebPreviewDoc({
  mode = 'html', // 'html' | 'css'
  htmlCode = '',
  cssCode = '',
  companionCss = '',
  companionHtml = '',
  allowCompanionCss = false,
}) {
  if (mode === 'css') {
    const cleanCss = sanitizeCodeInput(cssCode);
    const safeHtml = sanitizePreviewHtml(
      companionHtml ||
        `<div class="preview-box"><h2>CSS Preview</h2><p>Edit styles to update live.</p></div>`
    );
    if (isFullHtmlDocument(safeHtml)) {
      const injected = `<style>\n${cleanCss}\n</style>`;
      if (/<\/head>/i.test(safeHtml)) {
        return safeHtml.replace(/<\/head>/i, `${injected}\n</head>`);
      }
      return `${injected}\n${safeHtml}`;
    }
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
${cleanCss}
  </style>
</head>
<body>
${safeHtml}
</body>
</html>`;
  }

  // HTML mode
  const raw = sanitizePreviewHtml(htmlCode);
  const fullDoc = isFullHtmlDocument(raw);

  if (fullDoc) {
    // User supplied <html>, <head>, <body>, or <!DOCTYPE html> — render faithfully as a real browser!
    if (/<!doctype\s+html/i.test(raw)) {
      return ensureCharsetMeta(raw);
    }
    if (/<html[\s>]/i.test(raw)) {
      return `<!doctype html>\n${ensureCharsetMeta(raw)}`;
    }
    // Fragment contains <body ...> or <head ...> without <html> wrapper — preserve its exact attributes (e.g. bgcolor)!
    const hasHead = /<head[\s>]/i.test(raw);
    const hasBody = /<body[\s>]/i.test(raw);
    if (hasHead && hasBody) {
      return `<!doctype html>\n<html lang="en">\n${ensureCharsetMeta(raw)}\n</html>`;
    }
    if (hasBody) {
      return `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n</head>\n${raw}\n</html>`;
    }
    return `<!doctype html>\n<html lang="en">\n${ensureCharsetMeta(raw)}\n</html>`;
  }

  // HTML fragment (no <html> / <body> / <!DOCTYPE>)
  // Only inject companionCss if explicitly allowed (Playground starter cards) AND user hasn't added custom styles/bgcolor/scripts
  const shouldUseCompanion = Boolean(allowCompanionCss && companionCss && !hasCustomStyling(raw));
  const styleBlock = shouldUseCompanion ? companionCss : NEUTRAL_BASE_CSS;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
${styleBlock}
  </style>
</head>
<body>
${raw}
</body>
</html>`;
}

/**
 * Builds a sandboxed JS / Node.js browser console execution document with full ES6+ and DOM support.
 */
export function buildJsSandboxDoc(userCode, runId, sourceTag = 'stdcodeway-js', stdinQueue = []) {
  const safeCode = sanitizeCodeInput(userCode).replace(/<\/script>/gi, '<\\/script>');
  const safeQueue = JSON.stringify(
    Array.isArray(stdinQueue) ? stdinQueue.map((x) => String(x ?? '')) : []
  ).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8" /></head>
  <body>
    <div id="app"></div>
    <script>
      (function () {
        const runId = ${runId};
        const stdinQueue = ${safeQueue};
        let stdinIdx = 0;
        let haltedForInput = false;
        const formatArg = (val) => {
          if (val === undefined) return 'undefined';
          if (val === null) return 'null';
          if (typeof val === 'string') return val;
          if (typeof val === 'object') {
            try { return JSON.stringify(val); } catch { return String(val); }
          }
          return String(val);
        };
        const post = (kind, text) => {
          parent.postMessage({ source: '${sourceTag}', runId, kind, text }, '*');
        };
        window.prompt = (msg) => {
          const promptText = msg === undefined ? 'Enter input:' : String(msg);
          if (stdinIdx < stdinQueue.length) {
            return stdinQueue[stdinIdx++];
          }
          haltedForInput = true;
          post('stdin-request', JSON.stringify({ prompt: promptText }));
          throw new Error('__STDCODEWAY_STDIN_WAIT__');
        };
        console.log = (...args) => post('log', args.map(formatArg).join(' '));
        console.info = (...args) => post('log', args.map(formatArg).join(' '));
        console.warn = (...args) => post('warn', args.map(formatArg).join(' '));
        console.error = (...args) => post('error', args.map(formatArg).join(' '));
        console.table = (data) => post('log', formatArg(data));
        try {
          ${safeCode}
        } catch (err) {
          if (!haltedForInput && (!err || err.message !== '__STDCODEWAY_STDIN_WAIT__')) {
            post('runtime-error', JSON.stringify({
              name: err && err.name ? err.name : 'RuntimeError',
              message: err && err.message ? err.message : String(err),
              stack: err && err.stack ? err.stack : '',
            }));
          }
        } finally {
          if (!haltedForInput) {
            post('done', '');
          }
        }
      })();
    </script>
  </body>
</html>`;
}
