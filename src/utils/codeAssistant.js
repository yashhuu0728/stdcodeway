// Live inline AI Code Assistant for all Windows (CMD) Terminal language editors:
// HTML, CSS, JavaScript, Python, Java, C, and C++.
// Detects typos, unclosed/mismatched tags, lookalike characters (O vs 0, l vs 1),
// missing brackets/quotes/semicolons/colons, indentation issues, and syntax mistakes
// in real time and returns exact one-click auto-fix patches.

import { validateCodeStrict } from './strictValidator.js';

function indexToLineCol(code, index) {
  const safeIdx = Math.max(0, Math.min(index, code.length));
  const upTo = code.slice(0, safeIdx);
  const split = upTo.split('\n');
  return { line: split.length, col: split[split.length - 1].length + 1 };
}

function getLineOffsets(code) {
  const offsets = [0];
  for (let i = 0; i < code.length; i++) {
    if (code[i] === '\n') offsets.push(i + 1);
  }
  return offsets;
}

function replaceRange(code, start, end, replacement) {
  const safeStart = Math.max(0, Math.min(start, code.length));
  const safeEnd = Math.max(safeStart, Math.min(end, code.length));
  return {
    fixedCode: code.slice(0, safeStart) + replacement + code.slice(safeEnd),
    cursorOffset: safeStart + replacement.length,
  };
}

function makeHint(code, opts) {
  const {
    kind = 'syntax',
    line = 1,
    column = 1,
    token = '',
    reason,
    suggestion,
    tip = 'Press Tab or click Apply Fix to insert this correction.',
    fixedCode = null,
    cursorOffset = null,
    fixLabel = 'Apply Fix',
  } = opts;
  return {
    kind,
    line: Math.max(1, line),
    column: Math.max(1, column),
    token: token || '',
    reason,
    suggestion: suggestion ?? '',
    tip,
    fixedCode: fixedCode !== null && fixedCode !== code ? fixedCode : null,
    cursorOffset,
    fixLabel,
  };
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      // Treat adjacent character transposition (e.g. htlm -> html) as distance 1
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

function findClosest(word, list, maxDist = 2) {
  if (!word) return null;
  let best = null;
  let bestDist = maxDist + 1;
  for (const candidate of list) {
    if (candidate === word) return null;
    if (Math.abs(candidate.length - word.length) > maxDist) continue;
    const d = levenshtein(word, candidate);
    if (d < bestDist) {
      bestDist = d;
      best = candidate;
    }
  }
  return best;
}

function maskStringsAndComments(code, lang) {
  const chars = code.split('');
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i];
    const next = chars[i + 1];

    if (lang === 'python' && ch === '#') {
      while (i < chars.length && chars[i] !== '\n') { chars[i] = ' '; i++; }
      continue;
    }
    if ((lang === 'java' || lang === 'c' || lang === 'cpp' || lang === 'javascript') && ch === '/' && next === '/') {
      while (i < chars.length && chars[i] !== '\n') { chars[i] = ' '; i++; }
      continue;
    }
    if ((lang === 'java' || lang === 'c' || lang === 'cpp' || lang === 'javascript' || lang === 'css') && ch === '/' && next === '*') {
      chars[i] = ' ';
      chars[i + 1] = ' ';
      i += 2;
      while (i < chars.length && !(chars[i] === '*' && chars[i + 1] === '/')) {
        if (chars[i] !== '\n') chars[i] = ' ';
        i++;
      }
      if (i < chars.length) {
        chars[i] = ' ';
        chars[i + 1] = ' ';
        i += 2;
      }
      continue;
    }
    if (lang === 'html' && code.slice(i, i + 4) === '<!--') {
      while (i < chars.length && code.slice(i, i + 3) !== '-->') {
        if (chars[i] !== '\n') chars[i] = ' ';
        i++;
      }
      if (i < chars.length) {
        chars[i] = ' ';
        chars[i + 1] = ' ';
        chars[i + 2] = ' ';
        i += 3;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || (lang === 'javascript' && ch === '`')) {
      const q = ch;
      chars[i] = ' ';
      i++;
      while (i < chars.length) {
        if (chars[i] === '\\') {
          if (chars[i] !== '\n') chars[i] = ' ';
          i++;
          if (i < chars.length && chars[i] !== '\n') chars[i] = ' ';
          i++;
          continue;
        }
        if (chars[i] === q) {
          chars[i] = ' ';
          i++;
          break;
        }
        if (q !== '`' && chars[i] === '\n') break;
        if (chars[i] !== '\n') chars[i] = ' ';
        i++;
      }
      continue;
    }
    i++;
  }
  return chars.join('');
}

// ---------------------------------------------------------------------------
// Universal checks (invisible chars, smart quotes, lookalikes, brackets)
// ---------------------------------------------------------------------------

function checkUniversalChars(code, lines, lineOffsets, lang) {
  const curlyMap = { '\u201C': '"', '\u201D': '"', '\u2018': "'", '\u2019': "'" };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const badSpaceIdx = line.search(/[\u00A0\u200B\uFEFF]/);
    if (badSpaceIdx !== -1) {
      const absIdx = lineOffsets[i] + badSpaceIdx;
      const ch = line[badSpaceIdx];
      const replacement = ch === '\u00A0' ? ' ' : '';
      const patch = replaceRange(code, absIdx, absIdx + 1, replacement);
      return makeHint(code, {
        kind: 'syntax',
        line: i + 1,
        column: badSpaceIdx + 1,
        token: ch,
        reason: `Hidden non-ASCII whitespace character detected on line ${i + 1}.`,
        suggestion: ch === '\u00A0' ? 'normal space' : 'remove hidden char',
        tip: 'Copied text often brings invisible characters that break compilers.',
        ...patch,
      });
    }

    const commentStart =
      lang === 'python'
        ? line.indexOf('#')
        : lang === 'html'
          ? line.indexOf('<!--')
          : line.indexOf('//');
    const scanEnd = commentStart === -1 ? line.length : commentStart;
    for (let c = 0; c < scanEnd; c++) {
      const ch = line[c];
      if (curlyMap[ch]) {
        const absIdx = lineOffsets[i] + c;
        const straight = curlyMap[ch];
        const patch = replaceRange(code, absIdx, absIdx + 1, straight);
        return makeHint(code, {
          kind: 'syntax',
          line: i + 1,
          column: c + 1,
          token: ch,
          reason: `Smart/curly quote (${ch}) on line ${i + 1} is not valid in code.`,
          suggestion: straight,
          tip: `Replace curly quotes with straight ASCII quotes (${straight}).`,
          ...patch,
        });
      }
    }
  }
  return null;
}

function checkLookalikes(code, lines, maskedLines, lineOffsets, lang) {
  for (let i = 0; i < maskedLines.length; i++) {
    const masked = maskedLines[i];
    if (!masked.trim()) continue;

    // 1. Mixed digits + letter O/o (e.g. 1O, 2O0, O5, 1Opx, 0O) excluding hex 0x...
    const mixedRe = /\b(?!0[xX])[0-9]+[oO]+[0-9a-zA-Z]*\b|\b[oO]+[0-9]+[0-9a-zA-Z]*\b/;
    const mixedMatch = masked.match(mixedRe);
    if (mixedMatch) {
      const tok = mixedMatch[0];
      if (/^[oO]\d+$|^\d+[oO]+(?:px|rem|em|%|s|ms|fr|vh|vw)?$|^\d+[oO]+\d*$/.test(tok)) {
        const absStart = lineOffsets[i] + mixedMatch.index;
        const fixed = tok.replace(/[oO]/g, '0');
        const patch = replaceRange(code, absStart, absStart + tok.length, fixed);
        return makeHint(code, {
          kind: 'lookalike',
          line: i + 1,
          column: mixedMatch.index + 1,
          token: tok,
          reason: `Line ${i + 1}: Letter "O" used instead of digit "0" in \`${tok}\`.`,
          suggestion: fixed,
          tip: 'Code parsers treat uppercase letter O and digit 0 completely differently.',
          ...patch,
        });
      }
    }

    // 2. CSS zero value written as letter O/o (e.g. margin: O;)
    if (lang === 'css') {
      const cssZeroRe = /:\s*([oO])(?:px|rem|em|%|s|ms|fr|vw|vh)?\s*[;}]/;
      const cssZero = masked.match(cssZeroRe);
      if (cssZero) {
        const tok = cssZero[1];
        const relIdx = masked.indexOf(tok, cssZero.index);
        const absStart = lineOffsets[i] + relIdx;
        const patch = replaceRange(code, absStart, absStart + 1, '0');
        return makeHint(code, {
          kind: 'lookalike',
          line: i + 1,
          column: relIdx + 1,
          token: tok,
          reason: `Line ${i + 1}: Used letter "${tok}" instead of zero "0" in CSS value.`,
          suggestion: '0',
          tip: 'Replace the letter O with digit 0 (e.g. margin: 0;).',
          ...patch,
        });
      }
    } else {
      // 3. Standalone uppercase O in strict numeric positions (return O, = O;, range(O), etc.)
      const standalonePatterns = [
        /(?:\breturn|\brange\s*\()\s*(O)\b/,
        /(?:=\s*|<\s*|>\s*|<=\s*|>=\s*|==\s*|!=\s*|\+\s*|-\s*|\*\s*|\/\s*)(O)(?=\s*(?:[;,)\]}]|px|rem|em|%|$))/,
      ];
      for (const re of standalonePatterns) {
        const m = masked.match(re);
        if (m) {
          const relIdx = masked.indexOf(m[1], m.index);
          const absStart = lineOffsets[i] + relIdx;
          const patch = replaceRange(code, absStart, absStart + 1, '0');
          return makeHint(code, {
            kind: 'lookalike',
            line: i + 1,
            column: relIdx + 1,
            token: m[1],
            reason: `Line ${i + 1}: Letter "O" used where digit "0" is expected.`,
            suggestion: '0',
            tip: 'Use digit 0 (zero) instead of uppercase letter O for numbers.',
            ...patch,
          });
        }
      }
    }

    // 4. Lowercase letter l glued after a digit (e.g. 1l, 1lpx)
    if (lang === 'python' || lang === 'javascript' || lang === 'css') {
      const badL = masked.match(/\b(\d+l)(?:px|rem|em|%|)\b/);
      if (badL) {
        const tok = badL[1];
        const fixed = tok.replace(/l/g, '1');
        const absStart = lineOffsets[i] + badL.index;
        const patch = replaceRange(code, absStart, absStart + tok.length, fixed);
        return makeHint(code, {
          kind: 'lookalike',
          line: i + 1,
          column: badL.index + 1,
          token: tok,
          reason: `Line ${i + 1}: Lowercase letter "l" attached to digits in \`${tok}\`.`,
          suggestion: fixed,
          tip: 'Use the digit 1 instead of lowercase letter l in numbers.',
          ...patch,
        });
      }
    }
  }
  return null;
}

function checkStringsAndBracketsWithFix(code, lang) {
  const stack = [];
  const openers = { '(': ')', '{': '}', '[': ']' };
  const closers = { ')': '(', '}': '{', ']': '[' };

  let i = 0;
  let line = 1;
  let col = 1;

  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];

    // Comments
    if (lang === 'python' && ch === '#') {
      while (i < code.length && code[i] !== '\n') { i++; col++; }
      continue;
    }
    if ((lang === 'java' || lang === 'c' || lang === 'cpp' || lang === 'javascript') && ch === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n') { i++; col++; }
      continue;
    }
    if ((lang === 'java' || lang === 'c' || lang === 'cpp' || lang === 'javascript' || lang === 'css') && ch === '/' && next === '*') {
      const startLine = line;
      const startCol = col;
      i += 2;
      col += 2;
      let closed = false;
      while (i < code.length) {
        if (code[i] === '*' && code[i + 1] === '/') {
          i += 2;
          col += 2;
          closed = true;
          break;
        }
        if (code[i] === '\n') { line++; col = 1; } else col++;
        i++;
      }
      if (!closed) {
        const patch = replaceRange(code, code.length, code.length, ' */');
        return makeHint(code, {
          kind: 'syntax',
          line: startLine,
          column: startCol,
          token: '/*',
          reason: `Line ${startLine}: Unclosed multi-line comment starting with \`/*\`.`,
          suggestion: '*/',
          tip: 'Close every /* comment block with */.',
          ...patch,
        });
      }
      continue;
    }

    // String literals
    if (ch === '"' || ch === "'" || (lang === 'javascript' && ch === '`')) {
      const q = ch;
      const startLine = line;
      const startCol = col;
      let closed = false;
      i++;
      col++;
      while (i < code.length) {
        if (code[i] === '\\' && i + 1 < code.length) {
          i += 2;
          col += 2;
          continue;
        }
        if (code[i] === q) {
          i++;
          col++;
          closed = true;
          break;
        }
        if (q !== '`' && code[i] === '\n') break;
        if (code[i] === '\n') { line++; col = 1; } else col++;
        i++;
      }
      if (!closed) {
        // Insert closing quote right at end of line (or before trailing ) or ;)
        let insertAt = i;
        if (insertAt > 0 && (code[insertAt - 1] === '\r')) insertAt--;
        const patch = replaceRange(code, insertAt, insertAt, q);
        return makeHint(code, {
          kind: 'syntax',
          line: startLine,
          column: startCol,
          token: q,
          reason: `Line ${startLine}: Unclosed string literal starting with \`${q}\`.`,
          suggestion: q,
          tip: `Add a matching closing ${q} to end the text.`,
          ...patch,
        });
      }
      continue;
    }

    // Brackets
    if (openers[ch]) {
      stack.push({ ch, line, col, idx: i });
    } else if (closers[ch]) {
      if (stack.length === 0) {
        const patch = replaceRange(code, i, i + 1, '');
        return makeHint(code, {
          kind: 'bracket',
          line,
          column: col,
          token: ch,
          reason: `Line ${line}: Unexpected closing \`${ch}\` with no matching opening \`${closers[ch]}\`.`,
          suggestion: `remove ${ch}`,
          tip: `Delete the extra \`${ch}\` or add a matching \`${closers[ch]}\` earlier.`,
          ...patch,
        });
      }
      const top = stack.pop();
      if (openers[top.ch] !== ch) {
        const expected = openers[top.ch];
        const patch = replaceRange(code, i, i + 1, expected);
        return makeHint(code, {
          kind: 'bracket',
          line,
          column: col,
          token: ch,
          reason: `Line ${line}: Mismatched bracket — expected \`${expected}\` to close \`${top.ch}\` from line ${top.line}, found \`${ch}\`.`,
          suggestion: expected,
          tip: `Replace \`${ch}\` with \`${expected}\` to match \`${top.ch}\`.`,
          ...patch,
        });
      }
    }

    if (ch === '\n') { line++; col = 1; } else col++;
    i++;
  }

  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1];
    const closer = openers[unclosed.ch];
    const insertStr = closer === '}' && !code.endsWith('\n') && code.includes('\n')
      ? `\n${closer}`
      : closer;
    const patch = replaceRange(code, code.length, code.length, insertStr);
    return makeHint(code, {
      kind: 'bracket',
      line: unclosed.line,
      column: unclosed.col,
      token: unclosed.ch,
      reason: `Line ${unclosed.line}: Missing closing \`${closer}\` for \`${unclosed.ch}\`.`,
      suggestion: closer,
      tip: `Close \`${unclosed.ch}\` with a matching \`${closer}\`.`,
      ...patch,
    });
  }
  return null;
}

// ---------------------------------------------------------------------------
// HTML Analyzer
// ---------------------------------------------------------------------------

const VALID_HTML_TAGS = new Set([
  'html', 'head', 'title', 'base', 'link', 'meta', 'style',
  'body', 'article', 'section', 'nav', 'aside', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'hgroup', 'header', 'footer', 'address', 'main',
  'p', 'hr', 'pre', 'blockquote', 'ol', 'ul', 'menu', 'li', 'dl', 'dt', 'dd',
  'figure', 'figcaption', 'div',
  'a', 'em', 'strong', 'small', 's', 'cite', 'q', 'dfn', 'abbr', 'ruby', 'rt', 'rp',
  'data', 'time', 'code', 'var', 'samp', 'kbd', 'sub', 'sup', 'i', 'b', 'u', 'mark',
  'bdi', 'bdo', 'span', 'br', 'wbr',
  'ins', 'del',
  'picture', 'source', 'img', 'iframe', 'embed', 'object', 'video', 'audio', 'track',
  'map', 'area', 'svg', 'path', 'circle', 'rect', 'line', 'g',
  'table', 'caption', 'colgroup', 'col', 'tbody', 'thead', 'tfoot', 'tr', 'td', 'th',
  'form', 'label', 'input', 'button', 'select', 'datalist', 'optgroup', 'option',
  'textarea', 'output', 'progress', 'meter', 'fieldset', 'legend',
  'details', 'summary', 'dialog',
  'script', 'noscript', 'template', 'slot', 'canvas', 'center', 'font',
]);

const VALID_HTML_TAGS_LIST = Array.from(VALID_HTML_TAGS);

const VOID_HTML_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr',
]);

const HTML_TAG_TYPOS = {
  htmd: 'html', htlm: 'html', hml: 'html', hmtl: 'html', htm: 'html',
  headd: 'head', haed: 'head', hed: 'head',
  bdy: 'body', bod: 'body', boyd: 'body', bofy: 'body',
  tite: 'title', titel: 'title', tilte: 'title',
  dvi: 'div', idv: 'div', divv: 'div',
  buton: 'button', buttn: 'button', bttuon: 'button', btn: 'button',
  spna: 'span', sapn: 'span',
  sectoin: 'section', seciton: 'section',
  artilce: 'article', articel: 'article',
  heder: 'header', heaer: 'header',
  foter: 'footer', footr: 'footer',
  inpt: 'input', inptu: 'input',
  im: 'img', igm: 'img', image: 'img',
  h11: 'h1', par: 'p', nva: 'nav', lable: 'label', fomr: 'form',
  scirpt: 'script', scrpt: 'script', sript: 'script',
  styl: 'style', stlye: 'style', sytle: 'style',
  taebl: 'table', tabe: 'table',
  ul1: 'ul', o1: 'ol', l1: 'li',
  hO: 'h1',
};

const HTML_ATTR_TYPOS = {
  hrfe: 'href', herf: 'href',
  scr: 'src', rsc: 'src',
  clss: 'class', clas: 'class', calss: 'class',
  styel: 'style', sytle: 'style',
  altt: 'alt',
  placholder: 'placeholder', placeholer: 'placeholder',
  tyep: 'type', tpye: 'type',
  vlaue: 'value', vaue: 'value',
  naem: 'name',
  onclck: 'onclick', onlcick: 'onclick',
  widht: 'width', heigth: 'height',
  bgcolr: 'bgcolor', bgcolour: 'bgcolor', bgcolro: 'bgcolor', bgclor: 'bgcolor', bcolor: 'bgcolor', backgcolor: 'bgcolor',
  txtcolor: 'text', cellpading: 'cellpadding', cellspacng: 'cellspacing', alignn: 'align', bordr: 'border',
};

const VALID_HTML_ATTRS = [
  'href', 'src', 'class', 'id', 'style', 'alt', 'title', 'type', 'value', 'name',
  'placeholder', 'onclick', 'onsubmit', 'onchange', 'width', 'height', 'bgcolor',
  'color', 'text', 'link', 'vlink', 'alink', 'align', 'valign', 'border',
  'cellpadding', 'cellspacing', 'colspan', 'rowspan', 'for', 'target', 'rel',
  'lang', 'charset', 'content', 'required', 'disabled', 'checked', 'selected',
  'method', 'action', 'rows', 'cols', 'min', 'max', 'step', 'size', 'face',
];

function analyzeHtml(code) {
  const stack = [];
  let i = 0;

  while (i < code.length) {
    // HTML comment
    if (code.slice(i, i + 4) === '<!--') {
      const end = code.indexOf('-->', i + 4);
      if (end === -1) {
        const { line, col } = indexToLineCol(code, i);
        const patch = replaceRange(code, code.length, code.length, ' -->');
        return makeHint(code, {
          kind: 'syntax',
          line,
          column: col,
          token: '<!--',
          reason: `Line ${line}: Unclosed HTML comment \`<!--\`.`,
          suggestion: '-->',
          tip: 'Close every HTML comment with `-->`.',
          ...patch,
        });
      }
      i = end + 3;
      continue;
    }

    if (code[i] === '<') {
      const { line, col } = indexToLineCol(code, i);
      const closeIdx = code.indexOf('>', i + 1);
      if (closeIdx === -1) {
        const snippet = code.slice(i, Math.min(code.length, i + 24)).split('\n')[0];
        const insertAt = i + snippet.length;
        const patch = replaceRange(code, insertAt, insertAt, '>');
        return makeHint(code, {
          kind: 'tag',
          line,
          column: col,
          token: snippet,
          reason: `Line ${line}: Unclosed HTML tag \`${snippet}\` — missing closing \`>\`.`,
          suggestion: `${snippet}>`,
          tip: 'Every HTML tag starting with `<` must end with `>`.',
          ...patch,
        });
      }

      const rawTag = code.slice(i + 1, closeIdx);
      if (rawTag.includes('<')) {
        const relNextOpen = rawTag.indexOf('<');
        const nextOpenAbs = i + 1 + relNextOpen;
        const beforeNext = rawTag.slice(0, relNextOpen).trimEnd();
        const p = indexToLineCol(code, i + 1 + beforeNext.length);
        const patch = replaceRange(code, i + 1 + beforeNext.length, i + 1 + beforeNext.length, '>');
        return makeHint(code, {
          kind: 'tag',
          line: p.line,
          column: p.col,
          token: `<${beforeNext}`,
          reason: `Line ${line}: Missing \`>\` to close \`<${beforeNext}\` before the next tag starts.`,
          suggestion: `<${beforeNext}>`,
          tip: 'Close the tag with `>` before opening another `<tag>`.',
          ...patch,
          cursorOffset: nextOpenAbs + 1,
        });
      }

      // Declarations like <!DOCTYPE html>
      if (rawTag.startsWith('!')) {
        const upperDecl = rawTag.trim().toUpperCase();
        if (upperDecl.startsWith('!DOCTYP') && !upperDecl.startsWith('!DOCTYPE')) {
          const patch = replaceRange(code, i, closeIdx + 1, '<!DOCTYPE html>');
          return makeHint(code, {
            kind: 'typo',
            line,
            column: col,
            token: `<${rawTag}>`,
            reason: `Line ${line}: Typo in DOCTYPE declaration \`<${rawTag}>\`.`,
            suggestion: '<!DOCTYPE html>',
            tip: 'HTML5 documents start with `<!DOCTYPE html>`.',
            ...patch,
          });
        }
        i = closeIdx + 1;
        continue;
      }
      if (rawTag.startsWith('?')) {
        i = closeIdx + 1;
        continue;
      }

      // Check attribute double-quote balance
      const dq = (rawTag.match(/"/g) || []).length;
      if (dq % 2 !== 0) {
        const patch = replaceRange(code, closeIdx, closeIdx, '"');
        return makeHint(code, {
          kind: 'syntax',
          line,
          column: col,
          token: `<${rawTag.slice(0, 20)}`,
          reason: `Line ${line}: Unclosed double quote \`"\` inside HTML tag.`,
          suggestion: `<${rawTag}">`,
          tip: 'Pair every opening attribute quote with a closing `"`.',
          ...patch,
        });
      }

      // Check missing '=' before quoted attribute like class"card"
      const tagNoValidVals = rawTag.replace(/=\s*"[^"]*"/g, '=""').replace(/=\s*'[^']*'/g, "=''");
      const missingEq = tagNoValidVals.match(/\s([a-zA-Z-]+)"/);
      if (missingEq) {
        const attrName = missingEq[1];
        const relAttrIdx = rawTag.indexOf(`${attrName}"`);
        if (relAttrIdx !== -1) {
          const insertAt = i + 1 + relAttrIdx + attrName.length;
          const patch = replaceRange(code, insertAt, insertAt, '=');
          return makeHint(code, {
            kind: 'syntax',
            line,
            column: col + 1 + relAttrIdx,
            token: `${attrName}"`,
            reason: `Line ${line}: Missing \`=\` between attribute \`${attrName}\` and its value.`,
            suggestion: `${attrName}="..."`,
            tip: `Write HTML attributes as \`${attrName}="value"\`.`,
            ...patch,
          });
        }
      }

      const trimmedRaw = rawTag.trim();
      const isClosing = trimmedRaw.startsWith('/');
      const isSelfClosing = trimmedRaw.endsWith('/');
      const leadingWs = rawTag.length - rawTag.trimStart().length;
      const slashOffset = isClosing ? 1 : 0;
      const nameStartInRaw = leadingWs + slashOffset;
      const afterSlash = rawTag.slice(nameStartInRaw);
      const nameMatch = afterSlash.match(/^([a-zA-Z][a-zA-Z0-9-]*)/);

      if (!nameMatch) {
        return makeHint(code, {
          kind: 'tag',
          line,
          column: col,
          token: `<${rawTag}>`,
          reason: `Line ${line}: Invalid or empty HTML tag name \`<${rawTag}>\`.`,
          suggestion: '<div>',
          tip: 'Tag names must start with a letter, like `<div>`, `<h1>`, or `<p>`.',
        });
      }

      const origTagName = nameMatch[1];
      const tagName = origTagName.toLowerCase();
      const tagNameAbsStart = i + 1 + nameStartInRaw;
      const tagNameAbsEnd = tagNameAbsStart + origTagName.length;

      // Detect HTML tag typos (explicit map + fuzzy Levenshtein against valid HTML5 tags)
      let suggestedTag = HTML_TAG_TYPOS[origTagName] || HTML_TAG_TYPOS[tagName] || null;
      if (
        !suggestedTag &&
        !VALID_HTML_TAGS.has(tagName) &&
        !tagName.includes('-') && // allow custom elements like <my-card>
        tagName.length >= 2
      ) {
        const maxD = tagName.length <= 3 ? 1 : 2;
        const closest = findClosest(tagName, VALID_HTML_TAGS_LIST, maxD);
        if (closest) suggestedTag = closest;
      }

      if (suggestedTag && suggestedTag !== tagName) {
        const patch = replaceRange(code, tagNameAbsStart, tagNameAbsEnd, suggestedTag);
        const badLabel = isClosing ? `</${origTagName}>` : `<${origTagName}>`;
        const goodLabel = isClosing ? `</${suggestedTag}>` : `<${suggestedTag}>`;
        return makeHint(code, {
          kind: 'typo',
          line,
          column: col + 1 + nameStartInRaw,
          token: badLabel,
          reason: `Line ${line}: Unknown HTML tag \`${badLabel}\`. Did you mean \`${goodLabel}\`?`,
          suggestion: goodLabel,
          tip: 'Check the tag spelling — HTML browsers ignore misspelled tag names.',
          ...patch,
        });
      }

      // Check common & fuzzy attribute typos + inline style="..." CSS property typos on opening tags
      if (!isClosing) {
        const attrPartStart = nameStartInRaw + origTagName.length;
        const attrPart = rawTag.slice(attrPartStart);
        const attrRe = /\s([a-zA-Z-]+)(?=\s*=)/g;
        let am;
        while ((am = attrRe.exec(attrPart)) !== null) {
          const origAttr = am[1];
          const lowAttr = origAttr.toLowerCase();
          let fixedAttr = HTML_ATTR_TYPOS[lowAttr] || null;
          if (
            !fixedAttr &&
            !lowAttr.startsWith('data-') &&
            !lowAttr.startsWith('aria-') &&
            !VALID_HTML_ATTRS.includes(lowAttr) &&
            lowAttr.length >= 4
          ) {
            fixedAttr = findClosest(lowAttr, VALID_HTML_ATTRS, 2);
          }
          if (fixedAttr && fixedAttr !== lowAttr) {
            const absStart = i + 1 + attrPartStart + am.index + 1;
            const patch = replaceRange(code, absStart, absStart + origAttr.length, fixedAttr);
            return makeHint(code, {
              kind: 'typo',
              line,
              column: col + 1 + attrPartStart + am.index + 1,
              token: origAttr,
              reason: `Line ${line}: Unknown HTML attribute \`${origAttr}\`. Did you mean "${fixedAttr}"?`,
              suggestion: fixedAttr,
              tip: `Misspelled attributes like \`${origAttr}\` are silently ignored by browsers.`,
              ...patch,
            });
          }
        }

        // Inspect inline style="..." declarations for CSS typos like style="backgroung: red"
        const styleValMatch = attrPart.match(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/i);
        if (styleValMatch) {
          const styleBody = styleValMatch[2];
          const bodyRelStart = attrPart.indexOf(styleValMatch[0]) + styleValMatch[0].indexOf(styleBody);
          const declRe = /([a-zA-Z-]+)\s*:/g;
          let dm;
          while ((dm = declRe.exec(styleBody)) !== null) {
            const origProp = dm[1];
            const lowProp = origProp.toLowerCase();
            let fixedProp = CSS_PROP_TYPOS[lowProp] || null;
            if (!fixedProp && !lowProp.startsWith('--') && !COMMON_CSS_PROPS.includes(lowProp) && lowProp.length >= 4) {
              fixedProp = findClosest(lowProp, COMMON_CSS_PROPS, 2);
            }
            if (fixedProp && fixedProp !== lowProp) {
              const absStart = i + 1 + attrPartStart + bodyRelStart + dm.index;
              const p = indexToLineCol(code, absStart);
              const patch = replaceRange(code, absStart, absStart + origProp.length, fixedProp);
              return makeHint(code, {
                kind: 'typo',
                line: p.line,
                column: p.col,
                token: origProp,
                reason: `Line ${p.line}: Unknown CSS property \`${origProp}\` inside inline style. Did you mean "${fixedProp}"?`,
                suggestion: fixedProp,
                tip: 'Browsers ignore misspelled CSS properties inside style="...".',
                ...patch,
              });
            }
          }
        }
      }

      if (isClosing) {
        if (VOID_HTML_TAGS.has(tagName)) {
          const patch = replaceRange(code, i, closeIdx + 1, '');
          return makeHint(code, {
            kind: 'tag',
            line,
            column: col,
            token: `</${origTagName}>`,
            reason: `Line ${line}: Void element \`<${tagName}>\` does not take a closing tag.`,
            suggestion: `remove </${origTagName}>`,
            tip: `Elements like \`<br>\`, \`<img>\`, and \`<input>\` close themselves.`,
            ...patch,
          });
        }
        if (stack.length === 0) {
          const patch = replaceRange(code, i, closeIdx + 1, '');
          return makeHint(code, {
            kind: 'tag',
            line,
            column: col,
            token: `</${origTagName}>`,
            reason: `Line ${line}: Unexpected closing tag \`</${origTagName}>\` with no matching opening tag.`,
            suggestion: `remove </${origTagName}>`,
            tip: `Add an opening \`<${tagName}>\` earlier or remove this extra closing tag.`,
            ...patch,
          });
        }
        const top = stack.pop();
        if (top.tag !== tagName) {
          const patch = replaceRange(code, i, closeIdx + 1, `</${top.tag}>`);
          return makeHint(code, {
            kind: 'tag',
            line,
            column: col,
            token: `</${origTagName}>`,
            reason: `Line ${line}: Mismatched closing tag — expected \`</${top.tag}>\` (opened on line ${top.line}), found \`</${origTagName}>\`.`,
            suggestion: `</${top.tag}>`,
            tip: 'HTML tags must close in the reverse order they were opened.',
            ...patch,
          });
        }
      } else if (!isSelfClosing && !VOID_HTML_TAGS.has(tagName)) {
        // For <style> and <script>, jump to the matching closing tag so CSS/JS comparisons (<, >)
        // never break HTML parsing — and live-check <style> CSS properties for typos!
        if (tagName === 'style' || tagName === 'script') {
          const closeRe = new RegExp(`<\\/${tagName}\\s*>`, 'i');
          const restAfterOpen = code.slice(closeIdx + 1);
          const closeMatch = restAfterOpen.match(closeRe);
          if (closeMatch) {
            const innerStart = closeIdx + 1;
            const innerEnd = innerStart + closeMatch.index;
            if (tagName === 'style') {
              const cssInner = code.slice(innerStart, innerEnd);
              const cssLines = cssInner.split('\n');
              const cssOffsets = getLineOffsets(cssInner);
              const cssMasked = maskStringsAndComments(cssInner, 'css').split('\n');
              const cssHint = analyzeCss(cssInner, cssLines, cssMasked, cssOffsets);
              if (cssHint && cssHint.token) {
                const absLineOffset = indexToLineCol(code, innerStart).line - 1;
                const relIdx = cssInner.indexOf(cssHint.token);
                if (relIdx !== -1 && cssHint.fixedCode) {
                  const fullFixed = code.slice(0, innerStart) + cssHint.fixedCode + code.slice(innerEnd);
                  const absPos = indexToLineCol(code, innerStart + relIdx);
                  return makeHint(code, {
                    kind: cssHint.kind,
                    line: absPos.line,
                    column: absPos.col,
                    token: cssHint.token,
                    reason: cssHint.reason.replace(/^Line \d+:/, `Line ${absLineOffset + cssHint.line}:`),
                    suggestion: cssHint.suggestion,
                    tip: cssHint.tip,
                    fixedCode: fullFixed,
                    cursorOffset: innerStart + (cssHint.cursorOffset ?? relIdx),
                  });
                }
              }
            }
            i = innerEnd + closeMatch[0].length;
            continue;
          }
        }
        stack.push({ tag: tagName, line, col });
      }

      i = closeIdx + 1;
      continue;
    }
    i++;
  }

  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1];
    const closingTag = `</${unclosed.tag}>`;
    const patch = replaceRange(code, code.length, code.length, closingTag);
    return makeHint(code, {
      kind: 'tag',
      line: unclosed.line,
      column: unclosed.col,
      token: `<${unclosed.tag}>`,
      reason: `Line ${unclosed.line}: Unclosed HTML tag \`<${unclosed.tag}>\` — missing \`${closingTag}\`.`,
      suggestion: closingTag,
      tip: `Pair every opening \`<${unclosed.tag}>\` with a closing \`${closingTag}\`.`,
      ...patch,
    });
  }

  return null;
}

// ---------------------------------------------------------------------------
// CSS Analyzer
// ---------------------------------------------------------------------------

const CSS_PROP_TYPOS = {
  colr: 'color', cloor: 'color', colour: 'color',
  backround: 'background', backgroud: 'background', backgroung: 'background', bckground: 'background',
  'background-colr': 'background-color', 'backgroud-color': 'background-color', 'backgroung-color': 'background-color', 'backround-color': 'background-color',
  'font-clor': 'color', 'text-color': 'color',
  pading: 'padding', paddng: 'padding',
  margn: 'margin', mrgin: 'margin',
  dispaly: 'display', disply: 'display',
  'font-siz': 'font-size', 'font-wieght': 'font-weight', 'font-famly': 'font-family',
  boder: 'border', bordr: 'border', 'border-raduis': 'border-radius',
  widht: 'width', heigth: 'height', heihgt: 'height',
  positoin: 'position', postion: 'position',
  'align-item': 'align-items', 'justify-contnet': 'justify-content',
  'text-algin': 'text-align', 'line-heigth': 'line-height',
  opactiy: 'opacity', cursr: 'cursor',
};

const COMMON_CSS_PROPS = [
  'color', 'background', 'background-color', 'padding', 'padding-top', 'padding-bottom',
  'padding-left', 'padding-right', 'margin', 'margin-top', 'margin-bottom',
  'margin-left', 'margin-right', 'display', 'font-size', 'font-weight', 'font-family',
  'font-style', 'border', 'border-radius', 'border-color', 'width', 'height',
  'max-width', 'min-width', 'max-height', 'min-height', 'position', 'top', 'right',
  'bottom', 'left', 'align-items', 'justify-content', 'flex-direction', 'flex-wrap',
  'gap', 'text-align', 'text-decoration', 'line-height', 'letter-spacing', 'opacity',
  'overflow', 'cursor', 'box-shadow', 'z-index', 'transform', 'transition',
  'grid-template-columns', 'grid-template-rows', 'box-sizing', 'list-style',
];

const CSS_UNIT_TYPOS = {
  pxx: 'px', pzx: 'px', xp: 'px',
  rme: 'rem', erm: 'rem',
  emx: 'em',
  vhh: 'vh', vww: 'vw',
};

function checkCssDeclaration(code, rawDecl, absDeclStart, allowMissingSemi = false) {
  const leadWs = rawDecl.length - rawDecl.trimStart().length;
  const trimmed = rawDecl.trim();
  if (!trimmed) return null;

  const declAbs = absDeclStart + leadWs;
  const { line, col } = indexToLineCol(code, declAbs);

  const colonRel = trimmed.indexOf(':');
  if (colonRel === -1) {
    const firstTok = trimmed.split(/\s+/)[0];
    return makeHint(code, {
      kind: 'syntax',
      line,
      column: col,
      token: firstTok,
      reason: `Line ${line}: Missing colon \`:\` in CSS declaration \`${trimmed}\`.`,
      suggestion: `${firstTok}: value;`,
      tip: 'CSS declarations use `property: value;` format (e.g. `color: #38bdf8;`).',
    });
  }

  const propRaw = trimmed.slice(0, colonRel).trim();
  const prop = propRaw.toLowerCase();
  const afterColon = trimmed.slice(colonRel + 1);
  const valRaw = afterColon.trim();
  const hasSemi = valRaw.endsWith(';');
  const val = valRaw.replace(/;$/, '').trim();

  if (!prop) {
    return makeHint(code, {
      kind: 'syntax',
      line,
      column: col + colonRel,
      token: ':',
      reason: `Line ${line}: Missing CSS property name before \`:\`.`,
      suggestion: 'color: value;',
      tip: 'Add a property name like `color` or `padding` before the colon.',
    });
  }

  if (!val) {
    return makeHint(code, {
      kind: 'syntax',
      line,
      column: col + colonRel,
      token: `${prop}:`,
      reason: `Line ${line}: Empty value for CSS property \`${prop}\`.`,
      suggestion: `${prop}: 12px;`,
      tip: 'Provide a value after the colon.',
    });
  }

  // Property typo (explicit or fuzzy)
  let fixedProp = CSS_PROP_TYPOS[prop] || null;
  if (!fixedProp && !prop.startsWith('--') && !COMMON_CSS_PROPS.includes(prop)) {
    fixedProp = findClosest(prop, COMMON_CSS_PROPS, prop.length <= 4 ? 1 : 2);
  }
  if (fixedProp && fixedProp !== prop) {
    const propIdx = trimmed.indexOf(propRaw);
    const absStart = declAbs + propIdx;
    const patch = replaceRange(code, absStart, absStart + propRaw.length, fixedProp);
    return makeHint(code, {
      kind: 'typo',
      line,
      column: col + propIdx,
      token: propRaw,
      reason: `Line ${line}: Unknown CSS property \`${propRaw}\`. Did you mean \`${fixedProp}\`?`,
      suggestion: fixedProp,
      tip: 'Browsers silently skip misspelled CSS property names.',
      ...patch,
    });
  }

  // Invalid unit typo
  const badUnit = val.match(/\b(\d+(?:\.\d+)?)(pxx|rme|emx|pzx|vhh|vww|erm)\b/i);
  if (badUnit) {
    const badTok = badUnit[0];
    const fixedUnit = CSS_UNIT_TYPOS[badUnit[2].toLowerCase()];
    const fixedTok = `${badUnit[1]}${fixedUnit}`;
    const relIdx = trimmed.indexOf(badTok, colonRel);
    const absStart = declAbs + relIdx;
    const patch = replaceRange(code, absStart, absStart + badTok.length, fixedTok);
    return makeHint(code, {
      kind: 'typo',
      line,
      column: col + relIdx,
      token: badTok,
      reason: `Line ${line}: Invalid CSS unit in \`${badTok}\`. Did you mean \`${fixedTok}\`?`,
      suggestion: fixedTok,
      tip: 'Valid CSS units include `px`, `rem`, `em`, `%`, `vh`, `vw`, and `fr`.',
      ...patch,
    });
  }

  // Missing semicolon
  if (!hasSemi && !allowMissingSemi) {
    const absInsert = declAbs + trimmed.length;
    const patch = replaceRange(code, absInsert, absInsert, ';');
    return makeHint(code, {
      kind: 'semicolon',
      line,
      column: col + trimmed.length,
      token: val.split(/\s+/).pop(),
      reason: `Line ${line}: Missing semicolon \`;\` at the end of \`${prop}\` declaration.`,
      suggestion: `${trimmed};`,
      tip: 'Every CSS property declaration should end with a semicolon (`;`).',
      ...patch,
    });
  }

  return null;
}

function analyzeCss(code, lines, maskedLines, lineOffsets) {
  let depth = 0;
  let inMultiLineDecl = false;

  for (let i = 0; i < maskedLines.length; i++) {
    const raw = lines[i];
    const masked = maskedLines[i];
    const trimmed = masked.trim();

    if (trimmed) {
      if (inMultiLineDecl) {
        if (trimmed.endsWith(';')) {
          inMultiLineDecl = false;
        } else if (trimmed.includes('}')) {
          const braceIdx = raw.indexOf('}');
          const absIdx = lineOffsets[i] + braceIdx;
          const patch = replaceRange(code, absIdx, absIdx, '; ');
          return makeHint(code, {
            kind: 'semicolon',
            line: i + 1,
            column: braceIdx + 1,
            token: '}',
            reason: `Line ${i + 1}: Missing semicolon \`;\` before closing brace \`}\`.`,
            suggestion: '; }',
            tip: 'End every CSS declaration with a semicolon (;).',
            ...patch,
          });
        }
        continue;
      }

      // Single-line rule blocks such as `body { colr: red }` or `h1 { color: red; pading: 10pxx }`
      if (masked.includes('{') && masked.includes('}')) {
        let searchFrom = 0;
        while (searchFrom < masked.length) {
          const openIdx = masked.indexOf('{', searchFrom);
          if (openIdx === -1) break;
          const closeIdx = masked.indexOf('}', openIdx + 1);
          if (closeIdx === -1) break;
          const innerMasked = masked.slice(openIdx + 1, closeIdx);
          const innerRaw = raw.slice(openIdx + 1, closeIdx);
          if (innerMasked.trim() && !innerMasked.includes('{')) {
            let segStart = 0;
            while (segStart < innerRaw.length) {
              const semiRel = innerMasked.indexOf(';', segStart);
              const segEnd = semiRel === -1 ? innerRaw.length : semiRel + 1;
              const rawDecl = innerRaw.slice(segStart, segEnd);
              if (innerMasked.slice(segStart, segEnd).trim()) {
                const hint = checkCssDeclaration(
                  code,
                  rawDecl,
                  lineOffsets[i] + openIdx + 1 + segStart,
                  false
                );
                if (hint) return hint;
              }
              if (semiRel === -1) break;
              segStart = semiRel + 1;
            }
          }
          searchFrom = closeIdx + 1;
        }
      } else if (depth > 0 && !trimmed.includes('{') && !trimmed.includes('}')) {
        const valAfterColon = raw.includes(':')
          ? raw.slice(raw.indexOf(':') + 1).trim()
          : '';
        // Allow multi-line CSS declaration headers like `grid-template-areas:`
        if (raw.trimEnd().endsWith(':') && !valAfterColon) {
          const nextRaw = lines.slice(i + 1).find((l) => l.trim());
          if (nextRaw && !nextRaw.trim().includes(':') && !nextRaw.trim().startsWith('}')) {
            inMultiLineDecl = true;
            continue;
          }
        }
        const allowMissingSemi = valAfterColon.endsWith(',');
        const hint = checkCssDeclaration(code, raw, lineOffsets[i], allowMissingSemi);
        if (hint) return hint;
        if (allowMissingSemi) {
          inMultiLineDecl = true;
          continue;
        }
      }
    }

    for (const ch of masked) {
      if (ch === '{') depth++;
      else if (ch === '}') depth = Math.max(0, depth - 1);
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Generic typo table helper (Python, JavaScript, Java, C, C++)
// ---------------------------------------------------------------------------

function checkTypoList(code, lines, maskedLines, lineOffsets, typos, langLabel, scanRaw = false) {
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const masked = maskedLines[i];
    for (const [bad, good] of typos) {
      const target = scanRaw || bad.startsWith('#') || bad.startsWith('<') ? raw : masked;
      const escaped = bad.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = bad.startsWith('#')
        ? new RegExp(`${escaped}\\b`)
        : bad.startsWith('<') || bad.endsWith('::')
          ? new RegExp(escaped)
          : new RegExp(`\\b${escaped}\\b`);
      const m = target.match(re);
      if (m) {
        // Avoid matching inside strings when scanRaw is true for non-directive tokens
        if (!bad.startsWith('#') && !bad.startsWith('<') && !masked.includes(bad)) continue;
        const absStart = lineOffsets[i] + m.index;
        const patch = replaceRange(code, absStart, absStart + bad.length, good);
        return makeHint(code, {
          kind: 'typo',
          line: i + 1,
          column: m.index + 1,
          token: bad,
          reason: `Line ${i + 1}: Typo in ${langLabel} — \`${bad}\`. Did you mean \`${good}\`?`,
          suggestion: good,
          tip: `${langLabel} is strict about exact spelling and capitalization.`,
          ...patch,
        });
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Python Analyzer
// ---------------------------------------------------------------------------

const PY_TYPOS = [
  ['pritn', 'print'], ['prnt', 'print'], ['prnit', 'print'], ['pirnt', 'print'], ['pint', 'print'],
  ['Print', 'print'], ['rnage', 'range'], ['ragne', 'range'], ['raange', 'range'], ['whlie', 'while'],
  ['retrun', 'return'], ['retunr', 'return'], ['improt', 'import'], ['impotr', 'import'], ['calss', 'class'],
  ['Treu', 'True'], ['Fales', 'False'], ['Nnoe', 'None'], ['eliff', 'elif'], ['esle', 'else'],
  ['dfe', 'def'], ['ture', 'True'], ['flase', 'False'], ['intput', 'input'],
  ['inpt', 'input'], ['lengh', 'len'], ['lenth', 'len'], ['fomr', 'from'],
];

function analyzePython(code, lines, maskedLines, lineOffsets) {
  let sawTabs = false;
  let sawSpaces = false;
  const blockHeaderRe = /^(for|while|if|elif|else|def|class|try|except|finally|with)\b/;
  const needsColonRe = /^(for|while|if|elif|def|class|with)\b|^else$|^try$|^except\b|^finally$/;

  const typoHint = checkTypoList(code, lines, maskedLines, lineOffsets, PY_TYPOS, 'Python');
  if (typoHint) return typoHint;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const masked = maskedLines[i];
    const trimmed = masked.trim();
    if (!trimmed) continue;

    // Leading whitespace & tab/space mixing
    const leadMatch = raw.match(/^([ \t]+)/);
    if (leadMatch) {
      const ws = leadMatch[1];
      if (ws.includes('\t')) sawTabs = true;
      if (ws.includes(' ')) sawSpaces = true;
      if (sawTabs && sawSpaces) {
        const fixedWs = ws.replace(/\t/g, '    ');
        const patch = replaceRange(code, lineOffsets[i], lineOffsets[i] + ws.length, fixedWs);
        return makeHint(code, {
          kind: 'indent',
          line: i + 1,
          column: 1,
          token: ws,
          reason: `Line ${i + 1}: Mixed tabs and spaces detected in Python indentation.`,
          suggestion: '4 spaces',
          tip: 'Use 4 spaces consistently for every indentation level in Python.',
          ...patch,
        });
      }
      const prevNonEmpty = lines.slice(0, i).reverse().find((l) => l.trim() && !l.trim().startsWith('#'));
      if (!prevNonEmpty) {
        const patch = replaceRange(code, lineOffsets[i], lineOffsets[i] + ws.length, '');
        return makeHint(code, {
          kind: 'indent',
          line: i + 1,
          column: 1,
          token: ws,
          reason: `Line ${i + 1}: Unexpected leading indentation at the start of the program.`,
          suggestion: raw.trimStart(),
          tip: 'Top-level Python statements must start at column 1.',
          ...patch,
        });
      }
    }

    // Python 2 print without parentheses: print "Hello" -> print("Hello")
    const py2Match = raw.match(/^(\s*)print\s+(.+?)\s*$/);
    if (py2Match && !raw.trim().startsWith('print(')) {
      const indent = py2Match[1];
      const arg = py2Match[2];
      if (/^["'a-zA-Z0-9]/.test(arg)) {
        const fixed = `${indent}print(${arg})`;
        const patch = replaceRange(code, lineOffsets[i], lineOffsets[i] + raw.length, fixed);
        return makeHint(code, {
          kind: 'syntax',
          line: i + 1,
          column: indent.length + 1,
          token: 'print',
          reason: `Line ${i + 1}: Missing parentheses in call to \`print()\`.`,
          suggestion: `print(${arg})`,
          tip: 'In Python 3, wrap printed values inside parentheses.',
          ...patch,
        });
      }
    }

    // Missing colon on block header
    if (blockHeaderRe.test(trimmed) && needsColonRe.test(trimmed) && !trimmed.endsWith(':')) {
      const trimEndLen = raw.trimEnd().length;
      const absInsert = lineOffsets[i] + trimEndLen;
      const patch = replaceRange(code, absInsert, absInsert, ':');
      return makeHint(code, {
        kind: 'syntax',
        line: i + 1,
        column: trimEndLen + 1,
        token: trimmed.split(/\s+/).pop(),
        reason: `Line ${i + 1}: Missing colon \`:\` at the end of \`${trimmed.split(/\s+/)[0]}\` header.`,
        suggestion: `${raw.trim()}:`,
        tip: 'Every Python if/elif/else/for/while/def/class header must end with `:`.',
        ...patch,
      });
    }

    // Assignment '=' instead of '==' inside condition
    const condAssign = masked.trim().match(/^(?:if|elif|while)\s+[^:]*[^=!<>]=[^=][^:]*:$/);
    if (condAssign) {
      const eqIdx = masked.indexOf('=');
      if (eqIdx !== -1) {
        const absStart = lineOffsets[i] + eqIdx;
        const patch = replaceRange(code, absStart, absStart + 1, '==');
        return makeHint(code, {
          kind: 'syntax',
          line: i + 1,
          column: eqIdx + 1,
          token: '=',
          reason: `Line ${i + 1}: Single \`=\` (assignment) used inside a condition.`,
          suggestion: '==',
          tip: 'Use double equals `==` to compare values in Python.',
          ...patch,
        });
      }
    }

    // '===' is invalid in Python
    const tripleEq = masked.indexOf('===');
    if (tripleEq !== -1) {
      const absStart = lineOffsets[i] + tripleEq;
      const patch = replaceRange(code, absStart, absStart + 3, '==');
      return makeHint(code, {
        kind: 'syntax',
        line: i + 1,
        column: tripleEq + 1,
        token: '===',
        reason: `Line ${i + 1}: \`===\` is not a valid Python operator.`,
        suggestion: '==',
        tip: 'Python uses `==` to test equality.',
        ...patch,
      });
    }

    // Missing indent on line after ':' header
    if (trimmed.endsWith(':') && blockHeaderRe.test(trimmed)) {
      const headerIndent = (raw.match(/^[ \t]*/) || [''])[0].length;
      let j = i + 1;
      while (j < lines.length && (!lines[j].trim() || lines[j].trim().startsWith('#'))) j++;
      if (j < lines.length) {
        const nextIndent = (lines[j].match(/^[ \t]*/) || [''])[0].length;
        if (nextIndent <= headerIndent) {
          const pad = ' '.repeat(headerIndent + 4 - nextIndent);
          const patch = replaceRange(code, lineOffsets[j], lineOffsets[j], pad);
          return makeHint(code, {
            kind: 'indent',
            line: j + 1,
            column: 1,
            token: lines[j].trim().split(/\s+/)[0],
            reason: `Line ${j + 1}: Expected an indented block after the colon on line ${i + 1}.`,
            suggestion: `indent +4 spaces`,
            tip: 'Indent code inside Python blocks with 4 spaces.',
            ...patch,
          });
        }
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// JavaScript Analyzer
// ---------------------------------------------------------------------------

const JS_TYPOS = [
  ['consol.log', 'console.log'], ['consle.log', 'console.log'],
  ['console.lg', 'console.log'], ['console.lgo', 'console.log'],
  ['console.writeline', 'console.log'], ['funtion', 'function'],
  ['fucntion', 'function'], ['retrun', 'return'], ['documnet', 'document'],
  ['windwo', 'window'], ['cnst', 'const'], ['cnsot', 'const'],
  ['whlie', 'while'], ['alret', 'alert'], ['ture', 'true'], ['flase', 'false'],
  ['lenth', 'length'], ['lenght', 'length'], ['undfined', 'undefined'],
];

function analyzeJavaScript(code, lines, maskedLines, lineOffsets) {
  const typoHint = checkTypoList(code, lines, maskedLines, lineOffsets, JS_TYPOS, 'JavaScript');
  if (typoHint) return typoHint;

  // Assignment '=' inside if/while condition
  const condHint = checkCLikeIfAssignWithFix(code, maskedLines, lineOffsets, 'JavaScript');
  if (condHint) return condHint;

  // Real JS syntax check via Function constructor
  try {
    // eslint-disable-next-line no-new-func
    new Function(code);
  } catch (err) {
    const msg = err?.message || 'Invalid JavaScript syntax.';
    let line = 1;
    let col = 1;
    const stackMatch = (err?.stack || '').match(/<anonymous>:(\d+):(\d+)/);
    if (stackMatch) {
      line = Math.max(1, Number(stackMatch[1]) - 2);
      col = Math.max(1, Number(stackMatch[2]));
    }
    const tokenMatch = msg.match(/'([^']+)'/);
    const tok = tokenMatch ? tokenMatch[1] : (lines[line - 1]?.trim().split(/\s+/)[0] || '');
    return makeHint(code, {
      kind: 'syntax',
      line,
      column: col,
      token: tok,
      reason: `Line ${line}: ${msg}`,
      suggestion: 'check syntax',
      tip: 'Look for missing punctuation, extra commas, invalid tokens, or misspelled keywords.',
    });
  }
  return null;
}

// ---------------------------------------------------------------------------
// Shared C-like helpers (Java, C, C++)
// ---------------------------------------------------------------------------

function checkCLikeIfAssignWithFix(code, maskedLines, lineOffsets, langLabel) {
  for (let i = 0; i < maskedLines.length; i++) {
    const masked = maskedLines[i];
    if (langLabel !== 'JavaScript') {
      const tEq = masked.indexOf('===');
      if (tEq !== -1) {
        const absStart = lineOffsets[i] + tEq;
        const patch = replaceRange(code, absStart, absStart + 3, '==');
        return makeHint(code, {
          kind: 'syntax',
          line: i + 1,
          column: tEq + 1,
          token: '===',
          reason: `Line ${i + 1}: \`===\` is not valid in ${langLabel}.`,
          suggestion: '==',
          tip: 'Use double equals `==` to compare equality.',
          ...patch,
        });
      }
    }

    const ifMatch = masked.match(/\b(?:if|while)\s*\(([^)]+)\)/);
    if (ifMatch) {
      const cond = ifMatch[1];
      const relEq = cond.search(/[^=!<>]=[^=]/);
      if (relEq !== -1) {
        const eqCol = masked.indexOf('=', ifMatch.index + ifMatch[0].indexOf(cond) + relEq);
        if (eqCol !== -1) {
          const absStart = lineOffsets[i] + eqCol;
          const patch = replaceRange(code, absStart, absStart + 1, '==');
          return makeHint(code, {
            kind: 'syntax',
            line: i + 1,
            column: eqCol + 1,
            token: '=',
            reason: `Line ${i + 1}: Single \`=\` (assignment) used inside an \`if/while\` condition.`,
            suggestion: '==',
            tip: 'Use `==` to compare values instead of assigning with `=`.',
            ...patch,
          });
        }
      }
    }
  }
  return null;
}

function checkSemicolonWithFix(code, lines, maskedLines, lineOffsets, langLabel) {
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const masked = maskedLines[i];
    const trimmed = masked.trim();
    const rawTrim = raw.trim();
    if (!trimmed) continue;
    if (
      rawTrim.startsWith('#') ||
      rawTrim.startsWith('@') ||
      rawTrim.startsWith('//') ||
      rawTrim.startsWith('/*') ||
      rawTrim.startsWith('*') ||
      trimmed === '{' ||
      trimmed === '}' ||
      trimmed.endsWith('{') ||
      trimmed.endsWith('}') ||
      trimmed.endsWith(';') ||
      trimmed.endsWith(',') ||
      trimmed.endsWith(':')
    ) {
      continue;
    }
    if (/^(if|else|for|while|switch|do|public\s+class|class|private\s+class|struct|template)\b/.test(trimmed)) {
      continue;
    }
    if (langLabel === 'Java' && /\b(?:public|private|protected|static|void)\b/.test(trimmed) && trimmed.endsWith(')')) {
      continue;
    }
    if ((langLabel === 'C' || langLabel === 'C++') && /\bmain\s*\(/.test(trimmed) && trimmed.endsWith(')')) {
      continue;
    }
    const nextLine = lines.slice(i + 1).find((l) => l.trim() && !l.trim().startsWith('//'));
    if (nextLine && nextLine.trim().startsWith('{')) continue;

    const mustEndSemi =
      /^(?:return|break|continue|using\s+namespace)\b/.test(trimmed) ||
      /^(?:int|double|float|long|char|boolean|bool|String|std::string|auto)\s+[a-zA-Z_]\w*\s*=/.test(trimmed) ||
      /^(?:System\.out\.println|System\.out\.print|printf|fprintf|scanf|(?:std::)?cout|(?:std::)?cin)\b/.test(trimmed) ||
      /^[a-zA-Z_]\w*\s*(?:\+\+|--|=|\+=|-=)/.test(trimmed);

    if (mustEndSemi) {
      const trimEndLen = raw.trimEnd().length;
      const absInsert = lineOffsets[i] + trimEndLen;
      const patch = replaceRange(code, absInsert, absInsert, ';');
      return makeHint(code, {
        kind: 'semicolon',
        line: i + 1,
        column: trimEndLen + 1,
        token: rawTrim.split(/\s+/).pop(),
        reason: `Line ${i + 1}: Missing semicolon \`;\` at the end of this ${langLabel} statement.`,
        suggestion: `${rawTrim};`,
        tip: `Every statement in ${langLabel} must end with a semicolon (\`;\`).`,
        ...patch,
      });
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Java Analyzer
// ---------------------------------------------------------------------------

const JAVA_TYPOS = [
  ['pubilc', 'public'], ['statc', 'static'], ['sttaic', 'static'], ['vod', 'void'],
  ['Stirng', 'String'], ['strng', 'String'], ['retrun', 'return'], ['intger', 'int'],
  ['bollean', 'boolean'], ['Syste', 'System'], ['System.out.printn', 'System.out.println'],
  ['System.out.printl', 'System.out.println'], ['system.out', 'System.out'],
  ['whlie', 'while'], ['calss', 'class'], ['flase', 'false'], ['ture', 'true'],
  ['mian', 'main'], ['doubel', 'double'], ['flaot', 'float'],
];

function analyzeJava(code, lines, maskedLines, lineOffsets) {
  const typoHint = checkTypoList(code, lines, maskedLines, lineOffsets, JAVA_TYPOS, 'Java');
  if (typoHint) return typoHint;

  // Single-quoted String literal
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const singleStr = raw.match(/String\s+[a-zA-Z_]\w*\s*=\s*('([^']{2,})')/);
    if (singleStr) {
      const relIdx = raw.indexOf(singleStr[1]);
      const absStart = lineOffsets[i] + relIdx;
      const replacement = `"${singleStr[2]}"`;
      const patch = replaceRange(code, absStart, absStart + singleStr[1].length, replacement);
      return makeHint(code, {
        kind: 'syntax',
        line: i + 1,
        column: relIdx + 1,
        token: singleStr[1],
        reason: `Line ${i + 1}: Single quotes are only for single characters in Java.`,
        suggestion: replacement,
        tip: 'Wrap Java `String` values in double quotes (`"`).',
        ...patch,
      });
    }
  }

  const semiHint = checkSemicolonWithFix(code, lines, maskedLines, lineOffsets, 'Java');
  if (semiHint) return semiHint;

  const condHint = checkCLikeIfAssignWithFix(code, maskedLines, lineOffsets, 'Java');
  if (condHint) return condHint;

  const joinedMasked = maskedLines.join('\n');
  const clsLower = joinedMasked.match(/\bclass\s+([a-z]\w*)/);
  if (clsLower) {
    const name = clsLower[1];
    const fixed = name[0].toUpperCase() + name.slice(1);
    const absStart = clsLower.index + clsLower[0].length - name.length;
    const { line, col } = indexToLineCol(code, absStart);
    const patch = replaceRange(code, absStart, absStart + name.length, fixed);
    return makeHint(code, {
      kind: 'convention',
      line,
      column: col,
      token: name,
      reason: `Line ${line}: Java class name \`${name}\` should start with an uppercase letter.`,
      suggestion: fixed,
      tip: `Rename the class to \`${fixed}\` to match Java convention.`,
      ...patch,
    });
  }

  return null;
}

// ---------------------------------------------------------------------------
// C Analyzer
// ---------------------------------------------------------------------------

const C_TYPOS = [
  ['#inlcude', '#include'], ['#inclde', '#include'], ['#incude', '#include'],
  ['#includ', '#include'], ['<stido.h>', '<stdio.h>'], ['<stdi.h>', '<stdio.h>'],
  ['pirntf', 'printf'], ['pritnf', 'printf'], ['prinf', 'printf'], ['pintf', 'printf'], ['printff', 'printf'], ['prntf', 'printf'],
  ['scanff', 'scanf'], ['scnaf', 'scanf'], ['retrun', 'return'], ['retunr', 'return'], ['whlie', 'while'],
  ['mian', 'main'], ['voiid', 'void'], ['itn', 'int'], ['flaot', 'float'], ['doubel', 'double'],
];

function analyzeC(code, lines, maskedLines, lineOffsets) {
  const typoHint = checkTypoList(code, lines, maskedLines, lineOffsets, C_TYPOS, 'C', true);
  if (typoHint) return typoHint;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (/^\s*#include\s*</.test(raw) && !/>/.test(raw)) {
      const trimEndLen = raw.trimEnd().length;
      const absInsert = lineOffsets[i] + trimEndLen;
      const patch = replaceRange(code, absInsert, absInsert, '>');
      return makeHint(code, {
        kind: 'tag',
        line: i + 1,
        column: trimEndLen + 1,
        token: '<',
        reason: `Line ${i + 1}: Missing closing \`>\` on \`#include\` header directive.`,
        suggestion: `${raw.trim()}>`,
        tip: 'Close header names with `>`, e.g. `#include <stdio.h>`.',
        ...patch,
      });
    }
  }

  const semiHint = checkSemicolonWithFix(code, lines, maskedLines, lineOffsets, 'C');
  if (semiHint) return semiHint;

  const condHint = checkCLikeIfAssignWithFix(code, maskedLines, lineOffsets, 'C');
  if (condHint) return condHint;

  return null;
}

// ---------------------------------------------------------------------------
// C++ Analyzer
// ---------------------------------------------------------------------------

const CPP_TYPOS = [
  ['#inlcude', '#include'], ['#inclde', '#include'], ['#incude', '#include'],
  ['#includ', '#include'], ['<iostrem>', '<iostream>'], ['<iosteram>', '<iostream>'],
  ['<iostram>', '<iostream>'], ['namesapce', 'namespace'], ['namspace', 'namespace'],
  ['pirntf', 'printf'], ['pritnf', 'printf'], ['prntf', 'printf'],
  ['cuot', 'cout'], ['coot', 'cout'], ['coutt', 'cout'], ['endll', 'endl'], ['std::end1', 'std::endl'],
  ['stdd::', 'std::'], ['retrun', 'return'], ['retunr', 'return'], ['stirng', 'string'], ['whlie', 'while'],
  ['vectr', 'vector'], ['mian', 'main'], ['usign', 'using'], ['itn', 'int'],
];

function analyzeCpp(code, lines, maskedLines, lineOffsets) {
  const typoHint = checkTypoList(code, lines, maskedLines, lineOffsets, CPP_TYPOS, 'C++', true);
  if (typoHint) return typoHint;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const masked = maskedLines[i];
    if (/^\s*#include\s*</.test(raw) && !/>/.test(raw)) {
      const trimEndLen = raw.trimEnd().length;
      const absInsert = lineOffsets[i] + trimEndLen;
      const patch = replaceRange(code, absInsert, absInsert, '>');
      return makeHint(code, {
        kind: 'tag',
        line: i + 1,
        column: trimEndLen + 1,
        token: '<',
        reason: `Line ${i + 1}: Missing closing \`>\` on \`#include\` header directive.`,
        suggestion: `${raw.trim()}>`,
        tip: 'Close header names with `>`, e.g. `#include <iostream>`.',
        ...patch,
      });
    }

    const singleShiftOut = masked.match(/\b(?:std::)?cout\s*<(?![<=])/);
    if (singleShiftOut) {
      const relIdx = masked.indexOf('<', singleShiftOut.index);
      const absStart = lineOffsets[i] + relIdx;
      const patch = replaceRange(code, absStart, absStart + 1, '<<');
      return makeHint(code, {
        kind: 'syntax',
        line: i + 1,
        column: relIdx + 1,
        token: '<',
        reason: `Line ${i + 1}: Single \`<\` used with \`cout\` instead of \`<<\`.`,
        suggestion: '<<',
        tip: 'Use the stream insertion operator `<<` (e.g. `cout << "Hello";`).',
        ...patch,
      });
    }

    const singleShiftIn = masked.match(/\b(?:std::)?cin\s*>(?![>=])/);
    if (singleShiftIn) {
      const relIdx = masked.indexOf('>', singleShiftIn.index);
      const absStart = lineOffsets[i] + relIdx;
      const patch = replaceRange(code, absStart, absStart + 1, '>>');
      return makeHint(code, {
        kind: 'syntax',
        line: i + 1,
        column: relIdx + 1,
        token: '>',
        reason: `Line ${i + 1}: Single \`>\` used with \`cin\` instead of \`>>\`.`,
        suggestion: '>>',
        tip: 'Use the stream extraction operator `>>` (e.g. `cin >> x;`).',
        ...patch,
      });
    }
  }

  const semiHint = checkSemicolonWithFix(code, lines, maskedLines, lineOffsets, 'C++');
  if (semiHint) return semiHint;

  const condHint = checkCLikeIfAssignWithFix(code, maskedLines, lineOffsets, 'C++');
  if (condHint) return condHint;

  return null;
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

export function analyzeCodeInput(languageId, rawCode) {
  const code = String(rawCode ?? '').replace(/\r\n/g, '\n');
  if (!code.trim()) return null;

  const lines = code.split('\n');
  const lineOffsets = getLineOffsets(code);

  // 1. Universal hidden characters & smart quotes
  const charHint = checkUniversalChars(code, lines, lineOffsets, languageId);
  if (charHint) return charHint;

  // 2. HTML-specific live analyzer
  if (languageId === 'html') {
    const htmlHint = analyzeHtml(code);
    if (htmlHint) return htmlHint;
  } else {
    // 3. Unclosed strings, comments, brackets (with auto-fix patches)
    const bracketHint = checkStringsAndBracketsWithFix(code, languageId);
    if (bracketHint) return bracketHint;

    const masked = maskStringsAndComments(code, languageId);
    const maskedLines = masked.split('\n');

    // 4. Lookalike characters (O vs 0, l vs 1)
    const lookHint = checkLookalikes(code, lines, maskedLines, lineOffsets, languageId);
    if (lookHint) return lookHint;

    // 5. Language-specific live analyzers
    let langHint = null;
    if (languageId === 'css') langHint = analyzeCss(code, lines, maskedLines, lineOffsets);
    else if (languageId === 'python') langHint = analyzePython(code, lines, maskedLines, lineOffsets);
    else if (languageId === 'javascript') langHint = analyzeJavaScript(code, lines, maskedLines, lineOffsets);
    else if (languageId === 'java') langHint = analyzeJava(code, lines, maskedLines, lineOffsets);
    else if (languageId === 'c') langHint = analyzeC(code, lines, maskedLines, lineOffsets);
    else if (languageId === 'cpp') langHint = analyzeCpp(code, lines, maskedLines, lineOffsets);
    if (langHint) return langHint;
  }

  // 6. Safety net: fall back to strictValidator so no syntax error slips past
  const strictRes = validateCodeStrict(languageId, code);
  if (!strictRes.ok && strictRes.error && strictRes.error.kind !== 'EmptyError') {
    const e = strictRes.error;
    // Skip Java missing-class nag while user is actively typing a short snippet with no syntax errors
    if (languageId === 'java' && e.message === 'Missing Java class declaration.') {
      return null;
    }
    return makeHint(code, {
      kind: e.kind === 'TypoError' ? 'typo' : e.kind === 'LookalikeCharError' ? 'lookalike' : 'syntax',
      line: e.line,
      column: e.column,
      token: e.token,
      reason: `Line ${e.line}: ${e.message}`,
      suggestion: e.token ? `fix ${e.token}` : 'check line',
      tip: e.hint || 'Review the highlighted line and try again.',
    });
  }

  return null;
}
