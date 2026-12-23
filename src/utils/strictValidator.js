// Strict syntax, lookalike character, delimiter, indentation, and typo validator
// for all 7 Playground languages: Java, Python, C, C++, JavaScript, HTML, and CSS.
// Never auto-corrects code — halts immediately with exact line, column, token, and beginner hint.

function makeError(lines, lineNum, column, token, kind, message, hint) {
  const safeLine = Math.max(1, Math.min(lineNum, lines.length));
  const codeLine = lines[safeLine - 1] ?? '';
  const safeCol = Math.max(1, Math.min(column || 1, Math.max(1, codeLine.length + 1)));
  return {
    ok: false,
    error: {
      line: safeLine,
      column: safeCol,
      token: token || '',
      codeLine,
      kind,
      message,
      hint,
    },
  };
}

function indexToLineCol(code, index) {
  const upTo = code.slice(0, index);
  const split = upTo.split('\n');
  return { line: split.length, col: split[split.length - 1].length + 1 };
}

function maskStringsAndComments(code, lang) {
  const chars = code.split('');
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i];
    const next = chars[i + 1];

    // Comments
    if (lang === 'python' && ch === '#') {
      while (i < chars.length && chars[i] !== '\n') { chars[i] = ' '; i++; }
      continue;
    }
    if ((lang === 'java' || lang === 'c' || lang === 'cpp' || lang === 'javascript') && ch === '/' && next === '/') {
      while (i < chars.length && chars[i] !== '\n') { chars[i] = ' '; i++; }
      continue;
    }
    if ((lang === 'java' || lang === 'c' || lang === 'cpp' || lang === 'javascript' || lang === 'css') && ch === '/' && next === '*') {
      chars[i] = ' '; chars[i + 1] = ' '; i += 2;
      while (i < chars.length && !(chars[i] === '*' && chars[i + 1] === '/')) {
        if (chars[i] !== '\n') chars[i] = ' ';
        i++;
      }
      if (i < chars.length) { chars[i] = ' '; chars[i + 1] = ' '; i += 2; }
      continue;
    }
    if (lang === 'html' && code.slice(i, i + 4) === '<!--') {
      while (i < chars.length && code.slice(i, i + 3) !== '-->') {
        if (chars[i] !== '\n') chars[i] = ' ';
        i++;
      }
      if (i < chars.length) { chars[i] = ' '; chars[i + 1] = ' '; chars[i + 2] = ' '; i += 3; }
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'" || (lang === 'javascript' && ch === '`')) {
      const q = ch;
      chars[i] = ' '; i++;
      while (i < chars.length) {
        if (chars[i] === '\\') {
          if (chars[i] !== '\n') chars[i] = ' ';
          i++;
          if (i < chars.length && chars[i] !== '\n') chars[i] = ' ';
          i++;
          continue;
        }
        if (chars[i] === q) {
          chars[i] = ' '; i++;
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

function checkCommonCharactersAndQuotes(lines, lang) {
  const curlyMap = { '\u201C': '"', '\u201D': '"', '\u2018': "'", '\u2019': "'" };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Stray invisible characters (NBSP, ZWSP)
    const badSpaceIdx = line.search(/[\u00A0\u200B\uFEFF]/);
    if (badSpaceIdx !== -1) {
      return makeError(
        lines,
        i + 1,
        badSpaceIdx + 1,
        line[badSpaceIdx],
        'CharacterError',
        'Invisible non-ASCII whitespace character detected.',
        'Delete the hidden character (often copied from a document or website) and retype a normal space.'
      );
    }

    // Smart/curly quotes outside comments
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
        return makeError(
          lines,
          i + 1,
          c + 1,
          ch,
          'SyntaxError',
          `Smart/curly quote (${ch}) is not valid in code.`,
          `Replace ${ch} with a straight ASCII quote (${curlyMap[ch]}).`
        );
      }
    }
  }
  return null;
}

function checkLookalikeZeroOne(lines, maskedLines, lang) {
  for (let i = 0; i < maskedLines.length; i++) {
    const masked = maskedLines[i];
    const raw = lines[i];
    if (!masked.trim()) continue;

    // Mixed digits + letter O/o (e.g., 1O, 2O0, O5, 1Opx) — exclude hex 0x...
    const mixedOMatch = masked.match(/\b(?!0[xX])[0-9]+[oO]+[0-9a-zA-Z]*\b|\b[oO]+[0-9]+[0-9a-zA-Z]*\b/);
    if (mixedOMatch) {
      const tok = mixedOMatch[0];
      // Ignore CSS/JS identifiers that naturally contain letters+digits like h1, col2, srgb
      if (/^[oO]\d+$|^\d+[oO]+(px|rem|em|%|s|ms|fr|vh|vw)?$/.test(tok)) {
        const col = mixedOMatch.index + 1;
        const fixed = tok.replace(/[oO]/g, '0');
        return makeError(
          lines,
          i + 1,
          col,
          tok,
          'LookalikeCharError',
          `Lookalike letter "O" used instead of digit "0" in "${tok}".`,
          `Did you mean the number "${fixed}"? Code parsers treat letter O and digit 0 completely differently.`
        );
      }
    }

    // Standalone letter O in strict numeric positions
    const standalonePatterns = [
      /(?:return|range\s*\()\s*([oO])\b/,
      /(?:=\s*|<\s*|>\s*|<=\s*|>=\s*|==\s*|!=\s*|\+\s*|-\s*|\*\s*|\/\s*)([oO])(?=\s*(?:[;,)\]}]|px|rem|em|%))/,
    ];
    if (lang === 'css') {
      const cssZero = masked.match(/:\s*([oO])(?:px|rem|em|%|s|ms|fr|vw|vh)?\s*[;}]/);
      if (cssZero) {
        const tok = cssZero[1];
        const col = masked.indexOf(tok, cssZero.index) + 1;
        return makeError(
          lines,
          i + 1,
          col,
          tok,
          'LookalikeCharError',
          `Used letter "${tok}" instead of zero "0" in CSS value.`,
          'Replace the letter O with the digit 0 (for example: `margin: 0;` or `padding: 10px;`).'
        );
      }
    } else {
      for (const re of standalonePatterns) {
        const m = masked.match(re);
        if (m) {
          const tok = m[1];
          const col = raw.indexOf(tok, m.index) + 1;
          return makeError(
            lines,
            i + 1,
            col,
            tok,
            'LookalikeCharError',
            `Possible typo: letter "${tok}" used where a number "0" is expected.`,
            'If you meant zero, replace the letter O with the digit 0.'
          );
        }
      }
    }

    // Lowercase l glued after a digit (e.g., 1l, 2l) — excluding valid Java/C long suffix L/l on ints in java/c/cpp
    if (lang === 'python' || lang === 'javascript' || lang === 'css') {
      const badL = masked.match(/\b(\d+l)(?:px|rem|em|%|)\b/);
      if (badL) {
        const tok = badL[1];
        return makeError(
          lines,
          i + 1,
          badL.index + 1,
          tok,
          'LookalikeCharError',
          `Letter "l" attached to digits in "${tok}".`,
          `Did you mean "${tok.replace(/l/g, '1')}"? Use the digit 1 instead of lowercase letter l.`
        );
      }
    }
  }
  return null;
}

function checkStringsAndBrackets(code, lines, lang) {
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
      i += 2; col += 2;
      let closed = false;
      while (i < code.length) {
        if (code[i] === '*' && code[i + 1] === '/') {
          i += 2; col += 2; closed = true; break;
        }
        if (code[i] === '\n') { line++; col = 1; } else col++;
        i++;
      }
      if (!closed) {
        return makeError(
          lines,
          startLine,
          startCol,
          '/*',
          'SyntaxError',
          'Unclosed multi-line comment.',
          'Add a closing `*/` to end the comment block.'
        );
      }
      continue;
    }

    // String literals
    if (ch === '"' || ch === "'" || (lang === 'javascript' && ch === '`')) {
      const q = ch;
      const startLine = line;
      const startCol = col;
      let closed = false;
      i++; col++;
      while (i < code.length) {
        if (code[i] === '\\' && i + 1 < code.length) {
          i += 2; col += 2; continue;
        }
        if (code[i] === q) {
          i++; col++; closed = true; break;
        }
        if (q !== '`' && code[i] === '\n') {
          break;
        }
        if (code[i] === '\n') { line++; col = 1; } else col++;
        i++;
      }
      if (!closed) {
        return makeError(
          lines,
          startLine,
          startCol,
          q,
          'SyntaxError',
          `Unclosed string literal starting with ${q}.`,
          `Add a matching closing ${q} at the end of the text.`
        );
      }
      continue;
    }

    // Brackets
    if (openers[ch]) {
      stack.push({ ch, line, col });
    } else if (closers[ch]) {
      if (stack.length === 0) {
        return makeError(
          lines,
          line,
          col,
          ch,
          'SyntaxError',
          `Unexpected closing "${ch}" with no matching opening "${closers[ch]}".`,
          `Remove the extra "${ch}" or add a matching "${closers[ch]}" earlier.`
        );
      }
      const top = stack.pop();
      if (openers[top.ch] !== ch) {
        return makeError(
          lines,
          line,
          col,
          ch,
          'SyntaxError',
          `Mismatched bracket: expected "${openers[top.ch]}" to close "${top.ch}" from line ${top.line}, but found "${ch}".`,
          `Replace "${ch}" with "${openers[top.ch]}" or close the inner block first.`
        );
      }
    }

    if (ch === '\n') { line++; col = 1; } else col++;
    i++;
  }

  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1];
    return makeError(
      lines,
      unclosed.line,
      unclosed.col,
      unclosed.ch,
      'SyntaxError',
      `Missing closing "${openers[unclosed.ch]}" for "${unclosed.ch}" opened on line ${unclosed.line}.`,
      `Add a matching "${openers[unclosed.ch]}" to close this expression or block.`
    );
  }
  return null;
}

const PY_TYPOS = [
  ['pritn', 'print'], ['prnt', 'print'], ['prnit', 'print'], ['pint', 'print'],
  ['Print', 'print'], ['rnage', 'range'], ['ragne', 'range'], ['whlie', 'while'],
  ['retrun', 'return'], ['improt', 'import'], ['calss', 'class'], ['Treu', 'True'],
  ['Fales', 'False'], ['Nnoe', 'None'], ['eliff', 'elif'], ['esle', 'else'],
];

function validatePython(code, lines, maskedLines) {
  let sawTabs = false;
  let sawSpaces = false;
  const blockHeaderRe = /^(for|while|if|elif|else|def|class|try|except|finally|with)\b/;
  const needsColonRe = /^(for|while|if|elif|def|class|with)\b|^else$|^try$|^except\b|^finally$/;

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
        return makeError(
          lines,
          i + 1,
          1,
          ws,
          'IndentationError',
          'Mixed tabs and spaces detected in indentation.',
          'Use 4 spaces consistently for every indentation level in Python.'
        );
      }
      // Check first non-empty line isn't unexpectedly indented
      const prevNonEmpty = lines.slice(0, i).reverse().find((l) => l.trim() && !l.trim().startsWith('#'));
      if (!prevNonEmpty) {
        return makeError(
          lines,
          i + 1,
          1,
          ws,
          'IndentationError',
          'Unexpected indentation at the start of the program.',
          'Remove the leading spaces so top-level statements start at column 1.'
        );
      }
    }

    // Check common typos on identifiers
    for (const [bad, good] of PY_TYPOS) {
      const re = new RegExp(`\\b${bad}\\b`);
      const m = masked.match(re);
      if (m) {
        return makeError(
          lines,
          i + 1,
          m.index + 1,
          bad,
          'TypoError',
          `Unknown Python name "${bad}".`,
          `Python is case-sensitive and spelling-strict — did you mean "${good}"?`
        );
      }
    }

    // Python 2 print without parentheses
    if (/^print\s+["'a-zA-Z0-9]/.test(raw.trim())) {
      const col = raw.indexOf('print') + 1;
      return makeError(
        lines,
        i + 1,
        col,
        'print',
        'SyntaxError',
        'Missing parentheses in call to print().',
        'In Python 3, wrap printed values in parentheses: `print("Hello")`.'
      );
    }

    // Missing colon on block header
    if (blockHeaderRe.test(trimmed) && needsColonRe.test(trimmed) && !trimmed.endsWith(':')) {
      const lastWord = trimmed.split(/\s+/).pop();
      return makeError(
        lines,
        i + 1,
        raw.trimEnd().length + 1,
        lastWord,
        'SyntaxError',
        `Missing colon (:) at the end of "${trimmed.split(/\s+/)[0]}" statement.`,
        'Every Python for/if/elif/else/def/while/class header must end with a colon (:).'
      );
    }

    // Assignment '=' instead of '==' inside if / elif / while
    const condAssign = masked.trim().match(/^(?:if|elif|while)\s+[^:]*[^=!<>]=[^=][^:]*:$/);
    if (condAssign) {
      const eqIdx = raw.indexOf('=');
      return makeError(
        lines,
        i + 1,
        eqIdx + 1,
        '=',
        'SyntaxError',
        'Single "=" (assignment) used inside a conditional check.',
        'Use double equals "==" to compare values (for example: `if score == 100:`).'
      );
    }

    // Check next line is indented after a colon header
    if (trimmed.endsWith(':') && blockHeaderRe.test(trimmed)) {
      const headerIndent = (raw.match(/^[ \t]*/) || [''])[0].length;
      let j = i + 1;
      while (j < lines.length && (!lines[j].trim() || lines[j].trim().startsWith('#'))) j++;
      if (j >= lines.length) {
        return makeError(
          lines,
          i + 1,
          raw.trimEnd().length,
          ':',
          'IndentationError',
          'Expected an indented block after ":".',
          'Add at least one line indented by 4 spaces beneath this header.'
        );
      }
      const nextIndent = (lines[j].match(/^[ \t]*/) || [''])[0].length;
      if (nextIndent <= headerIndent) {
        return makeError(
          lines,
          j + 1,
          1,
          lines[j].trim().split(/\s+/)[0],
          'IndentationError',
          'Expected an indented block after the colon on line ' + (i + 1) + '.',
          'Indent this line with 4 spaces so Python knows it belongs inside the block.'
        );
      }
    }

    // Invalid unindented orphan else/elif or trailing stray semicolon inside expression
    if (trimmed === '===' || /===/.test(trimmed)) {
      const col = raw.indexOf('===') + 1;
      return makeError(
        lines,
        i + 1,
        col,
        '===',
        'SyntaxError',
        '"===" is not a valid Python operator.',
        'Python uses "==" to test equality.'
      );
    }
  }
  return null;
}

const JAVA_TYPOS = [
  ['pubilc', 'public'], ['statc', 'static'], ['sttaic', 'static'], ['vod', 'void'],
  ['Stirng', 'String'], ['strng', 'String'], ['retrun', 'return'], ['intger', 'int'],
  ['bollean', 'boolean'], ['Syste', 'System'], ['System.out.printn', 'System.out.println'],
  ['System.out.printl', 'System.out.println'], ['system.out', 'System.out'],
  ['whlie', 'while'], ['calss', 'class'], ['flase', 'false'], ['ture', 'true'],
];

function checkSemicolonCLike(lines, maskedLines, lang) {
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
    // Skip control headers that legitimately continue on next line
    if (/^(if|else|for|while|switch|do|public\s+class|class|private\s+class|struct|template)\b/.test(trimmed)) {
      continue;
    }
    // Method declarations without opening brace on same line
    if (lang === 'java' && /\b(?:public|private|protected|static|void)\b/.test(trimmed) && trimmed.endsWith(')')) {
      continue;
    }
    if ((lang === 'c' || lang === 'cpp') && /\bmain\s*\(/.test(trimmed) && trimmed.endsWith(')')) {
      continue;
    }
    // If next non-empty line is '{', treat this as a block header
    const nextLine = lines.slice(i + 1).find((l) => l.trim() && !l.trim().startsWith('//'));
    if (nextLine && nextLine.trim().startsWith('{')) continue;

    // Statements that MUST end with semicolon
    const mustEndSemi =
      /^(?:return|break|continue|using\s+namespace)\b/.test(trimmed) ||
      /^(?:int|double|float|long|char|boolean|bool|String|std::string|auto)\s+[a-zA-Z_]\w*\s*=/.test(trimmed) ||
      /^(?:System\.out\.println|System\.out\.print|printf|fprintf|scanf|(?:std::)?cout)\b/.test(trimmed) ||
      /^[a-zA-Z_]\w*\s*(?:\+\+|--|=|\+=|-=)/.test(trimmed);

    if (mustEndSemi) {
      const lastTok = rawTrim.split(/\s+/).pop();
      return makeError(
        lines,
        i + 1,
        raw.trimEnd().length + 1,
        lastTok,
        'SyntaxError',
        `Missing semicolon (;) at the end of line ${i + 1}.`,
        `Every statement in ${lang.toUpperCase()} must end with a semicolon (;). Add ";" at the end of this line.`
      );
    }
  }
  return null;
}

function checkCLikeIfAssign(lines, maskedLines, lang) {
  for (let i = 0; i < maskedLines.length; i++) {
    const masked = maskedLines[i];
    if (masked.includes('===')) {
      return makeError(
        lines,
        i + 1,
        masked.indexOf('===') + 1,
        '===',
        'SyntaxError',
        `"===" is not valid in ${lang.toUpperCase()}.`,
        'Use double equals "==" to compare equality.'
      );
    }
    const ifMatch = masked.match(/\b(?:if|while)\s*\(([^)]+)\)/);
    if (ifMatch) {
      const cond = ifMatch[1];
      if (/[^=!<>]=[^=]/.test(cond)) {
        const eqCol = masked.indexOf('=', ifMatch.index) + 1;
        return makeError(
          lines,
          i + 1,
          eqCol,
          '=',
          'LogicError',
          'Single "=" (assignment) used inside an if/while condition.',
          'Use "==" to compare values instead of "=" (which assigns instead of comparing).'
        );
      }
    }
  }
  return null;
}

function validateJava(code, lines, maskedLines) {
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const masked = maskedLines[i];
    for (const [bad, good] of JAVA_TYPOS) {
      const escaped = bad.replace(/\./g, '\\.');
      const re = new RegExp(`\\b${escaped}\\b`);
      const m = masked.match(re);
      if (m) {
        return makeError(
          lines,
          i + 1,
          m.index + 1,
          bad,
          'TypoError',
          `Unknown Java token "${bad}".`,
          `Check your spelling and capitalization — did you mean "${good}"?`
        );
      }
    }
    // Single-quoted String literal in Java
    const singleStr = raw.match(/String\s+[a-zA-Z_]\w*\s*=\s*('[^']{2,}')/);
    if (singleStr) {
      return makeError(
        lines,
        i + 1,
        raw.indexOf(singleStr[1]) + 1,
        singleStr[1],
        'TypeError',
        'Single quotes are only for single char literals in Java.',
        'Wrap Strings in double quotes (e.g. `String name = "Maya";`).'
      );
    }
  }
  const semiErr = checkSemicolonCLike(lines, maskedLines, 'java');
  if (semiErr) return semiErr;
  const ifErr = checkCLikeIfAssign(lines, maskedLines, 'java');
  if (ifErr) return ifErr;

  if (!/\bclass\s+[A-Z]\w*/.test(maskedLines.join('\n'))) {
    const clsLower = maskedLines.join('\n').match(/\bclass\s+([a-z]\w*)/);
    if (clsLower) {
      const { line, col } = indexToLineCol(code, clsLower.index + 6);
      return makeError(
        lines,
        line,
        col,
        clsLower[1],
        'ConventionError',
        `Java class name "${clsLower[1]}" should start with an uppercase letter.`,
        `Rename the class to "${clsLower[1][0].toUpperCase() + clsLower[1].slice(1)}".`
      );
    }
    return makeError(
      lines,
      1,
      1,
      lines[0]?.trim().split(/\s+/)[0] || '',
      'SyntaxError',
      'Missing Java class declaration.',
      'Java code must live inside a class, e.g. `public class Main { ... }`.'
    );
  }
  return null;
}

const C_TYPOS = [
  ['#inlcude', '#include'], ['#inclde', '#include'], ['#incude', '#include'],
  ['pirntf', 'printf'], ['pritnf', 'printf'], ['prntf', 'printf'],
  ['prinf', 'printf'], ['pintf', 'printf'], ['printff', 'printf'], ['scanff', 'scanf'],
  ['retrun', 'return'], ['whlie', 'while'], ['mian', 'main'], ['voiid', 'void'],
];

function validateC(code, lines, maskedLines) {
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const masked = maskedLines[i];
    for (const [bad, good] of C_TYPOS) {
      const escaped = bad.replace(/#/g, '#');
      const re = bad.startsWith('#') ? new RegExp(escaped) : new RegExp(`\\b${escaped}\\b`);
      const m = raw.match(re);
      if (m && (bad.startsWith('#') || masked.includes(bad))) {
        return makeError(
          lines,
          i + 1,
          m.index + 1,
          bad,
          'TypoError',
          `Unknown C directive or function "${bad}".`,
          `Did you mean "${good}"?`
        );
      }
    }
    // Check unclosed #include <stdio.h
    if (/^\s*#include\s*</.test(raw) && !/>/.test(raw)) {
      return makeError(
        lines,
        i + 1,
        raw.trimEnd().length + 1,
        '<',
        'SyntaxError',
        'Missing closing ">" on #include header directive.',
        'Close the header name with ">", e.g. `#include <stdio.h>`.'
      );
    }
    // printf format specifier mismatch check
    const pf = raw.match(/\bprintf\s*\(\s*"((?:\\.|[^"\\])*)"(.*)\)/);
    if (pf) {
      const fmt = pf[1];
      const specCount = (fmt.replace(/%%/g, '').match(/%[-+ #0]*\d*(?:\.\d+)?(?:hh|h|ll|l|z|j|t)?[diuoxXfFeEgGcsp]/g) || []).length;
      const rest = pf[2].trim();
      const args = rest.startsWith(',') ? rest.slice(1).split(',').filter((a) => a.trim()) : [];
      if (specCount !== args.length) {
        return makeError(
          lines,
          i + 1,
          raw.indexOf('printf') + 1,
          'printf',
          'FormatError',
          `printf format expects ${specCount} value(s) but received ${args.length}.`,
          'Make sure every %d, %f, %c, or %s specifier matches one comma-separated argument.'
        );
      }
    }
  }
  const semiErr = checkSemicolonCLike(lines, maskedLines, 'c');
  if (semiErr) return semiErr;
  const ifErr = checkCLikeIfAssign(lines, maskedLines, 'c');
  if (ifErr) return ifErr;
  return null;
}

const CPP_TYPOS = [
  ['#inlcude', '#include'], ['#inclde', '#include'], ['namesapce', 'namespace'],
  ['cuot', 'cout'], ['coot', 'cout'], ['endll', 'endl'], ['std::end1', 'std::endl'],
  ['stdd::', 'std::'], ['retrun', 'return'], ['stirng', 'string'], ['whlie', 'while'],
  ['vectr', 'vector'], ['mian', 'main'],
];

function validateCpp(code, lines, maskedLines) {
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const masked = maskedLines[i];
    for (const [bad, good] of CPP_TYPOS) {
      const m = raw.match(new RegExp(bad.replace(/[:#]/g, (ch) => ch)));
      if (m && (bad.startsWith('#') || masked.includes(bad))) {
        return makeError(
          lines,
          i + 1,
          m.index + 1,
          bad,
          'TypoError',
          `Unknown C++ keyword or symbol "${bad}".`,
          `Did you mean "${good}"?`
        );
      }
    }
    if (/^\s*#include\s*</.test(raw) && !/>/.test(raw)) {
      return makeError(
        lines,
        i + 1,
        raw.trimEnd().length + 1,
        '<',
        'SyntaxError',
        'Missing closing ">" on #include header directive.',
        'Close the header name with ">", e.g. `#include <iostream>`.'
      );
    }
    // Single '<' instead of '<<' on cout
    const singleShift = masked.match(/\b(?:std::)?cout\s*<[^<]/);
    if (singleShift) {
      return makeError(
        lines,
        i + 1,
        masked.indexOf('<', singleShift.index) + 1,
        '<',
        'SyntaxError',
        'Single "<" used with cout instead of stream insertion operator "<<".',
        'Use double less-than signs: `cout << "Hello" << endl;`.'
      );
    }
  }
  const semiErr = checkSemicolonCLike(lines, maskedLines, 'cpp');
  if (semiErr) return semiErr;
  const ifErr = checkCLikeIfAssign(lines, maskedLines, 'cpp');
  if (ifErr) return ifErr;
  return null;
}

const JS_TYPOS = [
  ['consol.log', 'console.log'], ['consle.log', 'console.log'],
  ['console.lg', 'console.log'], ['console.lgo', 'console.log'],
  ['console.writeline', 'console.log'], ['funtion', 'function'],
  ['fucntion', 'function'], ['retrun', 'return'], ['documnet', 'document'],
  ['windwo', 'window'], ['cnst', 'const'], ['whlie', 'while'],
];

function validateJavaScript(code, lines, maskedLines) {
  for (let i = 0; i < maskedLines.length; i++) {
    const masked = maskedLines[i];
    for (const [bad, good] of JS_TYPOS) {
      const escaped = bad.replace(/\./g, '\\.');
      const m = masked.match(new RegExp(`\\b${escaped}\\b`));
      if (m) {
        return makeError(
          lines,
          i + 1,
          m.index + 1,
          bad,
          'TypoError',
          `Possible JavaScript typo: "${bad}".`,
          `Did you mean "${good}"?`
        );
      }
    }
  }

  // Real JavaScript syntax parse check using Function constructor
  try {
    // eslint-disable-next-line no-new-func
    new Function(code);
  } catch (err) {
    const msg = err?.message || 'Invalid JavaScript syntax.';
    let line = 1;
    let col = 1;
    const stackLineMatch = (err?.stack || '').match(/<anonymous>:(\d+):(\d+)/);
    if (stackLineMatch) {
      // new Function adds a 2-line wrapper header in V8
      line = Math.max(1, Number(stackLineMatch[1]) - 2);
      col = Math.max(1, Number(stackLineMatch[2]));
    }
    const tokenMatch = msg.match(/'([^']+)'/);
    const tok = tokenMatch ? tokenMatch[1] : (lines[line - 1]?.trim().split(/\s+/)[0] || '');
    return makeError(
      lines,
      line,
      col,
      tok,
      err?.name || 'SyntaxError',
      msg,
      'Check for missing punctuation, extra commas, invalid tokens, or misspelled keywords on this line.'
    );
  }
  return null;
}

const VOID_HTML_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

const HTML_TAG_TYPOS = {
  dvi: 'div', buton: 'button', buttn: 'button', spna: 'span', sectoin: 'section',
  artilce: 'article', heder: 'header', foter: 'footer', inpt: 'input', im: 'img',
  h11: 'h1', par: 'p', nva: 'nav', lable: 'label', fomr: 'form',
};

function validateHtml(code, lines) {
  const stack = [];
  let i = 0;

  while (i < code.length) {
    if (code.slice(i, i + 4) === '<!--') {
      const end = code.indexOf('-->', i + 4);
      if (end === -1) {
        const { line, col } = indexToLineCol(code, i);
        return makeError(lines, line, col, '<!--', 'SyntaxError', 'Unclosed HTML comment.', 'Add closing `-->` to end the comment.');
      }
      i = end + 3;
      continue;
    }

    if (code[i] === '<') {
      const { line, col } = indexToLineCol(code, i);
      const closeIdx = code.indexOf('>', i + 1);
      if (closeIdx === -1) {
        const snippet = code.slice(i, i + 20).split('\n')[0];
        return makeError(lines, line, col, snippet, 'SyntaxError', 'Unclosed HTML tag — missing closing ">".', 'Every HTML tag starting with "<" must close with ">".');
      }
      const rawTag = code.slice(i + 1, closeIdx);
      if (rawTag.includes('<')) {
        const nextOpen = i + 1 + rawTag.indexOf('<');
        const p = indexToLineCol(code, nextOpen);
        return makeError(lines, p.line, p.col, rawTag.split('<')[0], 'SyntaxError', 'Missing ">" before the next HTML tag begins.', 'Close the previous tag with ">" before opening a new "<tag>".');
      }

      // Skip DOCTYPE or processing declarations
      if (rawTag.startsWith('!') || rawTag.startsWith('?')) {
        i = closeIdx + 1;
        continue;
      }

      // Check attribute quote balance inside tag
      const dq = (rawTag.match(/"/g) || []).length;
      if (dq % 2 !== 0) {
        return makeError(lines, line, col, `<${rawTag.slice(0, 18)}`, 'SyntaxError', 'Unclosed double quote inside HTML tag attribute.', 'Pair every opening attribute quote (") with a closing quote.');
      }

      // Check missing "=" before quoted attribute like class"card" (mask valid ="..." values first)
      const tagNoValidValues = rawTag.replace(/=\s*"[^"]*"/g, '=""').replace(/=\s*'[^']*'/g, "=''");
      const missingEq = tagNoValidValues.match(/\s([a-zA-Z-]+)"/);
      if (missingEq) {
        const attrCol = col + 1 + rawTag.indexOf(`${missingEq[1]}"`) + 1;
        return makeError(lines, line, attrCol, `${missingEq[1]}"`, 'SyntaxError', `Missing "=" between attribute "${missingEq[1]}" and its quoted value.`, `Write \`${missingEq[1]}="..."\` with an equals sign.`);
      }

      const isClosing = rawTag.trim().startsWith('/');
      const isSelfClosing = rawTag.trim().endsWith('/');
      const nameMatch = rawTag.trim().replace(/^\//, '').match(/^([a-zA-Z][a-zA-Z0-9-]*)/);
      if (!nameMatch) {
        return makeError(lines, line, col, `<${rawTag}>`, 'SyntaxError', 'Invalid or empty HTML tag name.', 'Tag names must start with a letter, like `<div>` or `<h1>`.');
      }
      const tagName = nameMatch[1].toLowerCase();

      if (HTML_TAG_TYPOS[tagName]) {
        return makeError(
          lines,
          line,
          col + (isClosing ? 2 : 1),
          tagName,
          'TypoError',
          `Unknown HTML tag "<${tagName}>".`,
          `Did you mean "<${HTML_TAG_TYPOS[tagName]}>"?`
        );
      }

      if (isClosing) {
        if (VOID_HTML_TAGS.has(tagName)) {
          return makeError(lines, line, col, `</${tagName}>`, 'SyntaxError', `Void element <${tagName}> should not have a closing tag.`, `Remove \`</${tagName}>\`.`);
        }
        if (stack.length === 0) {
          return makeError(lines, line, col, `</${tagName}>`, 'SyntaxError', `Unexpected closing tag "</${tagName}>" with no matching opening tag.`, `Add an opening \`<${tagName}>\` earlier or remove this extra closing tag.`);
        }
        const top = stack.pop();
        if (top.tag !== tagName) {
          return makeError(
            lines,
            line,
            col,
            `</${tagName}>`,
            'SyntaxError',
            `Mismatched closing tag: expected "</${top.tag}>" (opened on line ${top.line}), found "</${tagName}>".`,
            `Change "</${tagName}>" to "</${top.tag}>" or close "<${top.tag}>" first.`
          );
        }
      } else if (!isSelfClosing && !VOID_HTML_TAGS.has(tagName)) {
        if (tagName === 'style' || tagName === 'script') {
          const closeRe = new RegExp(`<\\/${tagName}\\s*>`, 'i');
          const closeMatch = code.slice(closeIdx + 1).match(closeRe);
          if (closeMatch) {
            i = closeIdx + 1 + closeMatch.index + closeMatch[0].length;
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
    return makeError(
      lines,
      unclosed.line,
      unclosed.col,
      `<${unclosed.tag}>`,
      'SyntaxError',
      `Unclosed HTML tag "<${unclosed.tag}>" opened on line ${unclosed.line}.`,
      `Add a matching closing \`</${unclosed.tag}>\` tag.`
    );
  }
  return null;
}

const CSS_PROP_TYPOS = {
  colr: 'color', cloor: 'color', backround: 'background', backgroud: 'background', backgroung: 'background', bckground: 'background',
  'background-colr': 'background-color', 'backgroung-color': 'background-color', 'backgroud-color': 'background-color',
  pading: 'padding', paddng: 'padding',
  margn: 'margin', mrgin: 'margin', dispaly: 'display', disply: 'display',
  'font-siz': 'font-size', 'font-wieght': 'font-weight', boder: 'border',
  widht: 'width', heigth: 'height', positoin: 'position', 'align-item': 'align-items',
  'justify-contnet': 'justify-content', 'border-raduis': 'border-radius',
};

function validateCss(code, lines, maskedLines) {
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
          return makeError(
            lines,
            i + 1,
            raw.indexOf('}') + 1,
            '}',
            'SyntaxError',
            'Missing semicolon (;) before closing brace "}".',
            'Add a semicolon (;) at the end of the CSS declaration above.'
          );
        }
        continue;
      }

      if (depth > 0 && !trimmed.includes('{') && !trimmed.includes('}')) {
        // Inside a declaration block
        const hasColon = trimmed.includes(':');
        if (!hasColon) {
          return makeError(
            lines,
            i + 1,
            raw.search(/\S/) + 1,
            trimmed.split(/\s+/)[0],
            'SyntaxError',
            `Missing colon (:) in CSS declaration "${raw.trim()}".`,
            'CSS declarations must follow `property: value;` format (e.g. `color: blue;`).'
          );
        }
        const [propPart, ...valParts] = raw.split(':');
        const prop = propPart.trim().toLowerCase();
        const val = valParts.join(':').trim().replace(/;$/, '').trim();

        if (!prop) {
          return makeError(lines, i + 1, raw.indexOf(':') + 1, ':', 'SyntaxError', 'Missing CSS property name before ":".', 'Add a property name like `color` or `padding` before the colon.');
        }

        // Allow multi-line CSS declarations (e.g. grid-template-areas: \n "a b" \n "c d";)
        if (!val && raw.trimEnd().endsWith(':')) {
          const nextRaw = lines.slice(i + 1).find((l) => l.trim());
          if (nextRaw && !nextRaw.trim().includes(':') && !nextRaw.trim().startsWith('}')) {
            inMultiLineDecl = true;
            continue;
          }
          return makeError(lines, i + 1, raw.indexOf(':') + 1, `${prop}:`, 'SyntaxError', `Empty value for CSS property "${prop}".`, `Provide a value after ":" (e.g. \`${prop}: 12px;\`).`);
        }

        if (!val) {
          return makeError(lines, i + 1, raw.indexOf(':') + 1, `${prop}:`, 'SyntaxError', `Empty value for CSS property "${prop}".`, `Provide a value after ":" (e.g. \`${prop}: 12px;\`).`);
        }
        if (CSS_PROP_TYPOS[prop]) {
          return makeError(lines, i + 1, raw.indexOf(propPart.trim()) + 1, prop, 'TypoError', `Unknown CSS property "${prop}".`, `Did you mean "${CSS_PROP_TYPOS[prop]}"?`);
        }
        // Invalid unit typos (e.g. 12pxx, 1.5rme, 10emx)
        const badUnit = val.match(/\b(\d+(?:\.\d+)?(?:pxx|rme|emx|pzx|vhh|vww))\b/i);
        if (badUnit) {
          return makeError(lines, i + 1, raw.indexOf(badUnit[1]) + 1, badUnit[1], 'TypoError', `Invalid CSS unit in "${badUnit[1]}".`, 'Use valid CSS units like `px`, `rem`, `em`, `%`, `vh`, `vw`, or `fr`.');
        }
        // Missing semicolon
        if (!trimmed.endsWith(';')) {
          // Allow value continuation only when next line clearly continues the value (e.g. comma/string)
          if (val.endsWith(',')) {
            inMultiLineDecl = true;
            continue;
          }
          return makeError(
            lines,
            i + 1,
            raw.trimEnd().length + 1,
            val.split(/\s+/).pop(),
            'SyntaxError',
            `Missing semicolon (;) at the end of CSS declaration "${prop}".`,
            'End every CSS property declaration with a semicolon (;) for strict validity.'
          );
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

export function validateCodeStrict(languageId, code) {
  const normalized = String(code ?? '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');

  if (!normalized.trim()) {
    return makeError(lines, 1, 1, '', 'EmptyError', 'The editor is empty.', 'Type or reset a starter template before running.');
  }

  // 1. Universal invisible char & curly quote check
  const charErr = checkCommonCharactersAndQuotes(lines, languageId);
  if (charErr) return charErr;

  // 2. Brackets & strings balance (except HTML which uses tag checker)
  if (languageId !== 'html') {
    const bracketErr = checkStringsAndBrackets(normalized, lines, languageId);
    if (bracketErr) return bracketErr;
  }

  // 3. Mask strings & comments for clean token scanning
  const masked = maskStringsAndComments(normalized, languageId);
  const maskedLines = masked.split('\n');

  // 4. Lookalike char check (letter O instead of 0, l instead of 1)
  if (languageId !== 'html') {
    const lookErr = checkLookalikeZeroOne(lines, maskedLines, languageId);
    if (lookErr) return lookErr;
  }

  // 5. Language-specific strict syntax validation
  let langErr = null;
  if (languageId === 'python') langErr = validatePython(normalized, lines, maskedLines);
  else if (languageId === 'java') langErr = validateJava(normalized, lines, maskedLines);
  else if (languageId === 'c') langErr = validateC(normalized, lines, maskedLines);
  else if (languageId === 'cpp') langErr = validateCpp(normalized, lines, maskedLines);
  else if (languageId === 'javascript') langErr = validateJavaScript(normalized, lines, maskedLines);
  else if (languageId === 'html') langErr = validateHtml(normalized, lines);
  else if (languageId === 'css') langErr = validateCss(normalized, lines, maskedLines);

  if (langErr) return langErr;
  return { ok: true, error: null };
}
