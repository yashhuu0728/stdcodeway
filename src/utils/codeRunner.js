// Strict client-side execution engine for Python, Java, C, and C++ snippets.
// Runs validateCodeStrict() first — never auto-corrects typos or silently runs buggy code.
// Features:
//   - Interactive pause-and-resume stdin support: scanf, fgets, getchar, cin >>, getline,
//     Python input(), and Java Scanner (next, nextInt, nextDouble, nextFloat, nextLong, nextLine)
//   - Zero "undefined" stdout leaks — clean warnings, runtime errors, and explicit exitCode (0/1/null)
//   - Full C/C++/Java array declarations, assignments, loops with variable bounds & external loop vars
//   - Pre-loaded stdlib support:
//       Python: math, random, datetime, json, re, statistics, collections, numpy (np)
//       C: stdio.h, stdlib.h, math.h, string.h
//       C++: iostream, cmath, string, vector, algorithm
//       Java: java.lang.Math, java.util (Arrays, ArrayList, Scanner), System.out
import { validateCodeStrict } from './strictValidator.js';

const MAX_LOOP_ITERS = 60;

class NeedInputSignal extends Error {
  constructor(request) {
    super('AWAITING_STDIN');
    this.name = 'NeedInputSignal';
    this.request = request;
  }
}

class RuntimeSimError extends Error {
  constructor(kind, message, line = 1, hint = 'Review the highlighted line and input values.') {
    super(message);
    this.name = 'RuntimeSimError';
    this.kind = kind;
    this.line = line;
    this.hint = hint;
  }
}

function createStdinReader(initialQueue = []) {
  // Expand multi-token lines only on demand for numeric/word reads; keep raw lines for nextLine/fgets
  const queue = Array.isArray(initialQueue)
    ? initialQueue.map((item) => String(item ?? ''))
    : [];
  let cursor = 0;

  return {
    consumeLine(request) {
      if (cursor >= queue.length) {
        throw new NeedInputSignal(request);
      }
      return queue[cursor++];
    },
    consumeToken(request) {
      while (cursor < queue.length) {
        const current = queue[cursor];
        const trimmed = current.trim();
        if (!trimmed) {
          cursor++;
          continue;
        }
        const parts = trimmed.split(/\s+/);
        const first = parts.shift();
        if (parts.length > 0) {
          queue[cursor] = parts.join(' ');
        } else {
          cursor++;
        }
        return first;
      }
      throw new NeedInputSignal(request);
    },
  };
}

function safeStr(val, fallback = '') {
  if (val === undefined || val === null) return fallback;
  if (typeof val === 'number' && Number.isNaN(val)) return 'NaN';
  return String(val);
}

function unquote(str) {
  const s = String(str ?? '').trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s
      .slice(1, -1)
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\\\/g, '\\');
  }
  return null;
}

function splitTopLevelArgs(argStr, sep = ',') {
  const parts = [];
  let current = '';
  let quote = null;
  let parenDepth = 0;
  let bracketDepth = 0;
  let braceDepth = 0;
  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (quote) {
      current += ch;
      if (ch === quote && argStr[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '(') {
      parenDepth++;
      current += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      current += ch;
    } else if (ch === '[') {
      bracketDepth++;
      current += ch;
    } else if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      current += ch;
    } else if (ch === '{') {
      braceDepth++;
      current += ch;
    } else if (ch === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      current += ch;
    } else if (ch === sep && parenDepth === 0 && bracketDepth === 0 && braceDepth === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function findMatchingBraceLine(lines, startIdx) {
  let depth = 0;
  let sawOpen = false;
  for (let i = startIdx; i < lines.length; i++) {
    const line = String(lines[i] ?? '').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$/g, '');
    for (const ch of line) {
      if (ch === '{') {
        depth++;
        sawOpen = true;
      } else if (ch === '}') {
        depth--;
        if (sawOpen && depth === 0) return i;
      }
    }
  }
  return lines.length - 1;
}

function extractBraceBlock(lines, headerIdx) {
  const header = lines[headerIdx] || '';
  if (header.includes('{')) {
    const openIdx = header.indexOf('{');
    const afterOpen = header.slice(openIdx + 1).trim();
    if (header.includes('}') && header.lastIndexOf('}') > openIdx) {
      const inner = header.slice(openIdx + 1, header.lastIndexOf('}')).trim();
      return {
        body: inner ? [{ raw: inner, lineNum: headerIdx + 1 }] : [],
        nextIdx: headerIdx + 1,
      };
    }
    const endIdx = findMatchingBraceLine(lines, headerIdx);
    const body = [];
    if (afterOpen) body.push({ raw: afterOpen, lineNum: headerIdx + 1 });
    for (let j = headerIdx + 1; j < endIdx; j++) {
      body.push({ raw: lines[j], lineNum: j + 1 });
    }
    return { body, nextIdx: endIdx + 1 };
  }
  // Brace on next line
  if (headerIdx + 1 < lines.length && lines[headerIdx + 1].trim().startsWith('{')) {
    const endIdx = findMatchingBraceLine(lines, headerIdx + 1);
    const body = [];
    for (let j = headerIdx + 2; j < endIdx; j++) {
      body.push({ raw: lines[j], lineNum: j + 1 });
    }
    return { body, nextIdx: endIdx + 1 };
  }
  // Single-statement body without braces
  if (headerIdx + 1 < lines.length) {
    return {
      body: [{ raw: lines[headerIdx + 1], lineNum: headerIdx + 2 }],
      nextIdx: headerIdx + 2,
    };
  }
  return { body: [], nextIdx: headerIdx + 1 };
}

function normalizeEntryObjects(linesOrObjs) {
  return linesOrObjs.map((item, idx) =>
    typeof item === 'string'
      ? { raw: item, lineNum: idx + 1 }
      : { raw: item.raw ?? '', lineNum: item.lineNum ?? idx + 1 }
  );
}

function safeEvalArithmetic(expr, vars, lineNum = 1) {
  let replaced = String(expr ?? '').trim();
  if (!replaced) return null;

  // Replace array/list indexing like arr[i] or arr[1] when arr is an array
  replaced = replaced.replace(/\b([a-zA-Z_]\w*)\[([^\]]+)\]/g, (full, name, idxExpr) => {
    const arr = vars[name];
    if (!Array.isArray(arr)) return full;
    const idxNum = safeEvalArithmetic(idxExpr, vars, lineNum);
    const resolvedIdx = idxNum !== null ? Math.floor(idxNum) : Number(vars[idxExpr.trim()] ?? idxExpr);
    if (Number.isInteger(resolvedIdx) && resolvedIdx >= 0 && resolvedIdx < arr.length) {
      const elem = arr[resolvedIdx];
      return typeof elem === 'number' && Number.isFinite(elem) ? `(${elem})` : full;
    }
    return full;
  });

  // Replace .length / .size()
  replaced = replaced.replace(/\b([a-zA-Z_]\w*)\.(?:length|size\(\))/g, (full, name) => {
    const v = vars[name];
    if (Array.isArray(v) || typeof v === 'string') return String(v.length);
    return full;
  });

  // Replace variable names (longest first for word-boundary safety)
  const keys = Object.keys(vars).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (typeof vars[key] === 'number' && Number.isFinite(vars[key])) {
      const re = new RegExp(`\\b${key}\\b`, 'g');
      replaced = replaced.replace(re, `(${vars[key]})`);
    }
  }

  // Only permit pure numeric arithmetic
  if (!/^[0-9+\-*/().%\s]+$/.test(replaced)) return null;
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${replaced});`);
    const result = fn();
    if (typeof result === 'number' && !Number.isFinite(result)) {
      throw new RuntimeSimError('ZeroDivisionError', 'Division by zero encountered.', lineNum, 'Ensure the divisor is non-zero before dividing.');
    }
    return typeof result === 'number' ? result : null;
  } catch (err) {
    if (err instanceof RuntimeSimError) throw err;
    return null;
  }
}

function evalCondition(condStr, vars, evalValueFn) {
  const s = String(condStr ?? '').trim();
  if (!s) return false;
  if (s === 'true' || s === 'True') return true;
  if (s === 'false' || s === 'False') return false;

  if (/\s+or\s+|\|\|/.test(s)) {
    return s.split(/\s+or\s+|\|\|/).some((part) => evalCondition(part, vars, evalValueFn));
  }
  if (/\s+and\s+|&&/.test(s)) {
    return s.split(/\s+and\s+|&&/).every((part) => evalCondition(part, vars, evalValueFn));
  }

  const cmp = s.match(/^(.+?)\s*(===|!==|==|!=|<=|>=|<|>)\s*(.+)$/);
  if (cmp) {
    const left = evalValueFn(cmp[1].trim(), vars);
    const right = evalValueFn(cmp[3].trim(), vars);
    const op = cmp[2];
    if (op === '==' || op === '===') {
      return String(left) === String(right) || (Number.isFinite(Number(left)) && Number.isFinite(Number(right)) && Number(left) === Number(right));
    }
    if (op === '!=' || op === '!==') return String(left) !== String(right);
    if (op === '<') return Number(left) < Number(right);
    if (op === '<=') return Number(left) <= Number(right);
    if (op === '>') return Number(left) > Number(right);
    if (op === '>=') return Number(left) >= Number(right);
  }

  const val = evalValueFn(s, vars);
  return Boolean(val && val !== '0' && val !== 'false' && val !== 'False');
}

function factorial(n) {
  const k = Math.floor(Number(n));
  if (k < 0 || k > 170) return NaN;
  let res = 1;
  for (let i = 2; i <= k; i++) res *= i;
  return res;
}

function formatPyVal(val) {
  if (val === undefined || val === null) return 'None';
  if (Array.isArray(val)) {
    return `[${val.map((x) => (typeof x === 'string' ? `'${x}'` : formatPyVal(x))).join(', ')}]`;
  }
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (val && typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

// ---------------------------------------------------------------------------
// Python 3.12 Runtime (math, random, datetime, json, re, statistics, numpy, input)
// ---------------------------------------------------------------------------

function evalPythonValue(raw, vars, ctx = null) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  if (s === 'True') return true;
  if (s === 'False') return false;
  if (s === 'None') return null;

  // f-string
  if ((s.startsWith('f"') && s.endsWith('"')) || (s.startsWith("f'") && s.endsWith("'"))) {
    const inner = s.slice(2, -1);
    return inner.replace(/\{([^}]+)\}/g, (_, expr) => {
      const k = expr.trim();
      const fmtSplit = k.split(':');
      const val = evalPythonValue(fmtSplit[0].trim(), vars, ctx);
      if (fmtSplit[1] && typeof val === 'number') {
        const dec = fmtSplit[1].match(/\.(\d+)f/);
        if (dec) return val.toFixed(Number(dec[1]));
      }
      return formatPyVal(val);
    });
  }

  const q = unquote(s);
  if (q !== null) return q;

  // List literal
  if (s.startsWith('[') && s.endsWith(']')) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevelArgs(inner).map((p) => evalPythonValue(p, vars, ctx));
  }

  // Dict literal
  if (s.startsWith('{') && s.endsWith('}')) {
    const inner = s.slice(1, -1).trim();
    const obj = {};
    if (!inner) return obj;
    for (const pair of splitTopLevelArgs(inner)) {
      const colonIdx = pair.indexOf(':');
      if (colonIdx !== -1) {
        const k = String(evalPythonValue(pair.slice(0, colonIdx), vars, ctx));
        obj[k] = evalPythonValue(pair.slice(colonIdx + 1), vars, ctx);
      }
    }
    return obj;
  }

  // Constants from standard library modules
  if (s === 'math.pi') return Math.PI;
  if (s === 'math.e') return Math.E;
  if (s === 'datetime.datetime.now().year' || s === 'datetime.now().year') return new Date().getFullYear();
  if (s === 'datetime.date.today()' || s === 'date.today()') return new Date().toISOString().slice(0, 10);

  // Method / function calls: fn(args...)
  const callMatch = s.match(/^([a-zA-Z_][\w.]*)\(([\s\S]*)\)$/);
  if (callMatch) {
    const fnName = callMatch[1];
    const argsRaw = callMatch[2].trim();

    // Live interactive input(prompt)
    if (fnName === 'input' && ctx?.stdin) {
      const promptVal = argsRaw ? String(evalPythonValue(argsRaw, vars, ctx)) : '';
      const val = ctx.stdin.consumeLine({
        kind: 'input',
        prompt: promptVal || ctx.inlineBufRef?.text || 'input(): ',
        targetVar: ctx.currentTargetVar || 'value',
        expectedType: 'string',
        line: ctx.lineNum || 1,
      });
      if (promptVal) {
        ctx.output.push((ctx.inlineBufRef?.text || '') + promptVal);
        if (ctx.inlineBufRef) ctx.inlineBufRef.text = '';
      } else if (ctx.inlineBufRef?.text) {
        ctx.output.push(ctx.inlineBufRef.text);
        ctx.inlineBufRef.text = '';
      }
      return val;
    }

    const args = argsRaw ? splitTopLevelArgs(argsRaw).map((a) => evalPythonValue(a, vars, ctx)) : [];

    // Built-ins
    if (fnName === 'len') return args[0]?.length ?? 0;
    if (fnName === 'sum') return Array.isArray(args[0]) ? args[0].reduce((a, b) => a + Number(b), 0) : 0;
    if (fnName === 'min') return Array.isArray(args[0]) ? Math.min(...args[0].map(Number)) : Math.min(...args.map(Number));
    if (fnName === 'max') return Array.isArray(args[0]) ? Math.max(...args[0].map(Number)) : Math.max(...args.map(Number));
    if (fnName === 'abs') return Math.abs(Number(args[0]));
    if (fnName === 'round') {
      const n = Number(args[0]);
      const d = args[1] !== undefined ? Number(args[1]) : 0;
      const factor = 10 ** d;
      return Math.round(n * factor) / factor;
    }
    if (fnName === 'int') {
      const parsed = Number(args[0]);
      if (args[0] === '' || !Number.isFinite(parsed)) {
        throw new RuntimeSimError(
          'ValueError',
          `invalid literal for int() with base 10: '${safeStr(args[0])}'`,
          ctx?.lineNum || 1,
          'Enter a whole number such as 10 or -3.'
        );
      }
      return Math.trunc(parsed);
    }
    if (fnName === 'float') {
      const parsed = Number(args[0]);
      if (args[0] === '' || !Number.isFinite(parsed)) {
        throw new RuntimeSimError(
          'ValueError',
          `could not convert string to float: '${safeStr(args[0])}'`,
          ctx?.lineNum || 1,
          'Enter a numeric value such as 3.14.'
        );
      }
      return parsed;
    }
    if (fnName === 'str') return formatPyVal(args[0]);
    if (fnName === 'sorted' && Array.isArray(args[0])) {
      return [...args[0]].sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))));
    }
    if (fnName === 'list' && args[0]?.length !== undefined) return Array.from(args[0]);
    if (fnName === 'range') {
      let start = 0; let end = 0; let step = 1;
      if (args.length === 1) end = Number(args[0]);
      else if (args.length >= 2) { start = Number(args[0]); end = Number(args[1]); if (args.length >= 3) step = Number(args[2]) || 1; }
      const out = [];
      for (let v = start; step > 0 ? v < end : v > end; v += step) {
        out.push(v);
        if (out.length >= 60) break;
      }
      return out;
    }

    // math module
    if (fnName === 'math.sqrt' || fnName === 'sqrt') return Math.sqrt(Number(args[0]));
    if (fnName === 'math.pow' || fnName === 'pow') return Math.pow(Number(args[0]), Number(args[1]));
    if (fnName === 'math.floor' || fnName === 'floor') return Math.floor(Number(args[0]));
    if (fnName === 'math.ceil' || fnName === 'ceil') return Math.ceil(Number(args[0]));
    if (fnName === 'math.sin') return Number(Math.sin(Number(args[0])).toFixed(6));
    if (fnName === 'math.cos') return Number(Math.cos(Number(args[0])).toFixed(6));
    if (fnName === 'math.fabs') return Math.abs(Number(args[0]));
    if (fnName === 'math.factorial') return factorial(args[0]);

    // random module
    if (fnName === 'random.randint' || fnName === 'randint') {
      const a = Math.ceil(Number(args[0]));
      const b = Math.floor(Number(args[1]));
      return Math.floor(Math.random() * (b - a + 1)) + a;
    }
    if (fnName === 'random.random') return Number(Math.random().toFixed(4));
    if (fnName === 'random.choice' && Array.isArray(args[0]) && args[0].length) {
      return args[0][Math.floor(Math.random() * args[0].length)];
    }

    // json & statistics & re
    if (fnName === 'json.dumps') return JSON.stringify(args[0]);
    if (fnName === 'json.loads') { try { return JSON.parse(String(args[0])); } catch { return args[0]; } }
    if (fnName === 'statistics.mean' && Array.isArray(args[0]) && args[0].length) {
      return args[0].reduce((a, b) => a + Number(b), 0) / args[0].length;
    }
    if (fnName === 'statistics.median' && Array.isArray(args[0]) && args[0].length) {
      const sorted = [...args[0]].map(Number).sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    }
    if (fnName === 're.findall') {
      try { return String(args[1]).match(new RegExp(String(args[0]), 'g')) || []; } catch { return []; }
    }

    // numpy (np / numpy)
    if (fnName === 'np.array' || fnName === 'numpy.array') return Array.isArray(args[0]) ? [...args[0]] : [args[0]];
    if (fnName === 'np.sum' || fnName === 'numpy.sum') return Array.isArray(args[0]) ? args[0].reduce((a, b) => a + Number(b), 0) : Number(args[0]);
    if (fnName === 'np.mean' || fnName === 'numpy.mean') {
      return Array.isArray(args[0]) && args[0].length ? args[0].reduce((a, b) => a + Number(b), 0) / args[0].length : 0;
    }
    if (fnName === 'np.max' || fnName === 'numpy.max') return Array.isArray(args[0]) ? Math.max(...args[0].map(Number)) : Number(args[0]);
    if (fnName === 'np.min' || fnName === 'numpy.min') return Array.isArray(args[0]) ? Math.min(...args[0].map(Number)) : Number(args[0]);
    if (fnName === 'np.sqrt' || fnName === 'numpy.sqrt') {
      return Array.isArray(args[0]) ? args[0].map((v) => Math.sqrt(Number(v))) : Math.sqrt(Number(args[0]));
    }
    if (fnName === 'np.std' || fnName === 'numpy.std') {
      if (!Array.isArray(args[0]) || !args[0].length) return 0;
      const nums = args[0].map(Number);
      const m = nums.reduce((a, b) => a + b, 0) / nums.length;
      return Math.sqrt(nums.reduce((a, b) => a + (b - m) ** 2, 0) / nums.length);
    }
    if (fnName === 'np.arange' || fnName === 'numpy.arange') {
      let start = 0; let end = 0; let step = 1;
      if (args.length === 1) end = Number(args[0]);
      else if (args.length >= 2) { start = Number(args[0]); end = Number(args[1]); if (args.length >= 3) step = Number(args[2]) || 1; }
      const out = [];
      for (let v = start; step > 0 ? v < end : v > end; v += step) { out.push(v); if (out.length >= 60) break; }
      return out;
    }
    if (fnName === 'np.zeros' || fnName === 'numpy.zeros') return Array(Math.min(60, Math.max(0, Number(args[0] || 0)))).fill(0);
    if (fnName === 'np.ones' || fnName === 'numpy.ones') return Array(Math.min(60, Math.max(0, Number(args[0] || 0)))).fill(1);

    // String / list methods on variable
    const dotIdx = fnName.lastIndexOf('.');
    if (dotIdx !== -1) {
      const targetName = fnName.slice(0, dotIdx);
      const method = fnName.slice(dotIdx + 1);
      const targetVal = targetName in vars ? vars[targetName] : evalPythonValue(targetName, vars, ctx);
      if (typeof targetVal === 'string') {
        if (method === 'upper') return targetVal.toUpperCase();
        if (method === 'lower') return targetVal.toLowerCase();
        if (method === 'strip') return targetVal.trim();
        if (method === 'title') return targetVal.replace(/\b\w/g, (c) => c.toUpperCase());
        if (method === 'replace' && args.length >= 2) return targetVal.split(String(args[0])).join(String(args[1]));
        if (method === 'split') return targetVal.split(args[0] !== undefined ? String(args[0]) : /\s+/);
      }
      if (Array.isArray(targetVal)) {
        if (method === 'append') { targetVal.push(args[0]); return null; }
        if (method === 'pop') return targetVal.pop();
        if (method === 'sum') return targetVal.reduce((a, b) => a + Number(b), 0);
        if (method === 'mean') return targetVal.length ? targetVal.reduce((a, b) => a + Number(b), 0) / targetVal.length : 0;
        if (method === 'max') return Math.max(...targetVal.map(Number));
        if (method === 'min') return Math.min(...targetVal.map(Number));
      }
    }
  }

  // Indexing / slicing: var[i] or var[a:b]
  const idxMatch = s.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]$/);
  if (idxMatch && idxMatch[1] in vars) {
    const container = vars[idxMatch[1]];
    const inner = idxMatch[2].trim();
    if (inner.includes(':')) {
      const [aStr, bStr] = inner.split(':');
      const a = aStr.trim() ? Number(evalPythonValue(aStr, vars, ctx)) : 0;
      const b = bStr.trim() ? Number(evalPythonValue(bStr, vars, ctx)) : container.length;
      return typeof container === 'string' || Array.isArray(container) ? container.slice(a, b) : container;
    }
    const key = evalPythonValue(inner, vars, ctx);
    if (Array.isArray(container) || typeof container === 'string') {
      const idx = Number(key);
      const resolved = idx < 0 ? container.length + idx : idx;
      if (!Number.isInteger(resolved) || resolved < 0 || resolved >= container.length) {
        throw new RuntimeSimError('IndexError', `list index out of range (${idx})`, ctx?.lineNum || 1, 'Check that your index stays between 0 and len(list) - 1.');
      }
      return container[resolved];
    }
    if (container && typeof container === 'object') {
      if (!(String(key) in container)) {
        throw new RuntimeSimError('KeyError', `Key '${safeStr(key)}' not found in dictionary.`, ctx?.lineNum || 1, 'Verify the dictionary key exists before accessing it.');
      }
      return container[String(key)];
    }
  }

  if (s in vars) return vars[s];

  // Replace ** with Math.pow before arithmetic
  const withPow = s.includes('**')
    ? s.replace(/([a-zA-Z0-9_.]+)\s*\*\*\s*([a-zA-Z0-9_.]+)/g, (_, b, e) =>
        String(Math.pow(Number(evalPythonValue(b, vars, ctx)), Number(evalPythonValue(e, vars, ctx))))
      )
    : s;
  const mathVal = safeEvalArithmetic(withPow, vars, ctx?.lineNum || 1);
  if (mathVal !== null) return mathVal;

  return s;
}

function collectIndentedBlock(lines, startIdx, parentIndent) {
  const block = [];
  let j = startIdx;
  while (j < lines.length) {
    const entry = lines[j];
    const raw = entry.raw ?? entry;
    const lineNum = entry.lineNum ?? j + 1;
    if (!String(raw).trim() || String(raw).trim().startsWith('#')) { j++; continue; }
    const ind = (String(raw).match(/^[ \t]*/) || [''])[0].length;
    if (ind <= parentIndent) break;
    block.push({ raw, lineNum });
    j++;
  }
  return { block, nextIdx: j };
}

function execPythonStatements(lines, vars, ctx) {
  let i = 0;
  while (i < lines.length) {
    const entry = lines[i];
    const raw = entry.raw ?? entry;
    ctx.lineNum = entry.lineNum ?? i + 1;
    ctx.currentTargetVar = null;
    const trimmed = String(raw).trim();
    const indent = (String(raw).match(/^[ \t]*/) || [''])[0].length;
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('import ') || trimmed.startsWith('from ')) {
      i++;
      continue;
    }

    // Compound assignment +=, -=, *=
    const augMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=)\s*(.+)$/);
    if (augMatch) {
      const [, name, op, rhs] = augMatch;
      const val = Number(evalPythonValue(rhs, vars, ctx));
      const cur = Number(vars[name] ?? 0);
      if (op === '+=') vars[name] = cur + val;
      else if (op === '-=') vars[name] = cur - val;
      else if (op === '*=') vars[name] = cur * val;
      i++;
      continue;
    }

    // if / elif / else
    const ifMatch = trimmed.match(/^if\s+(.+):$/);
    if (ifMatch) {
      const { block: ifBlock, nextIdx } = collectIndentedBlock(lines, i + 1, indent);
      let cursor = nextIdx;
      let ran = false;
      if (evalCondition(ifMatch[1], vars, (x, v) => evalPythonValue(x, v, ctx))) {
        execPythonStatements(ifBlock, vars, ctx);
        ran = true;
      }
      while (cursor < lines.length) {
        const nextRaw = lines[cursor].raw ?? lines[cursor];
        const nextTrim = String(nextRaw).trim();
        const nextInd = (String(nextRaw).match(/^[ \t]*/) || [''])[0].length;
        if (nextInd !== indent) break;
        const elifM = nextTrim.match(/^elif\s+(.+):$/);
        if (elifM) {
          const b = collectIndentedBlock(lines, cursor + 1, indent);
          if (!ran && evalCondition(elifM[1], vars, (x, v) => evalPythonValue(x, v, ctx))) {
            execPythonStatements(b.block, vars, ctx);
            ran = true;
          }
          cursor = b.nextIdx;
          continue;
        }
        if (/^else\s*:$/.test(nextTrim)) {
          const b = collectIndentedBlock(lines, cursor + 1, indent);
          if (!ran) execPythonStatements(b.block, vars, ctx);
          cursor = b.nextIdx;
          break;
        }
        break;
      }
      i = cursor;
      continue;
    }

    // for var in iterable:
    const forMatch = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+(.+):$/);
    if (forMatch) {
      const [, loopVar, iterExpr] = forMatch;
      const { block, nextIdx } = collectIndentedBlock(lines, i + 1, indent);
      const iterable = evalPythonValue(iterExpr, vars, ctx);
      if (Array.isArray(iterable) || typeof iterable === 'string') {
        let guard = 0;
        for (const item of iterable) {
          if (++guard > MAX_LOOP_ITERS) {
            ctx.warnings.push('Loop output capped at 60 iterations.');
            break;
          }
          vars[loopVar] = item;
          execPythonStatements(block, vars, ctx);
        }
      }
      i = nextIdx;
      continue;
    }

    // while cond:
    const whileMatch = trimmed.match(/^while\s+(.+):$/);
    if (whileMatch) {
      const { block, nextIdx } = collectIndentedBlock(lines, i + 1, indent);
      let guard = 0;
      while (evalCondition(whileMatch[1], vars, (x, v) => evalPythonValue(x, v, ctx))) {
        if (++guard > MAX_LOOP_ITERS) {
          ctx.warnings.push('While loop capped at 60 iterations.');
          break;
        }
        execPythonStatements(block, vars, ctx);
      }
      i = nextIdx;
      continue;
    }

    // print(...)
    const printMatch = trimmed.match(/^print\(([\s\S]*)\)$/);
    if (printMatch) {
      const argParts = splitTopLevelArgs(printMatch[1]);
      let sep = ' ';
      let end = '\n';
      const vals = [];
      for (const p of argParts) {
        const kw = p.match(/^(sep|end)\s*=\s*(.+)$/);
        if (kw) {
          const kv = String(evalPythonValue(kw[2], vars, ctx));
          if (kw[1] === 'sep') sep = kv;
          else end = kv;
        } else {
          vals.push(formatPyVal(evalPythonValue(p, vars, ctx)));
        }
      }
      const lineStr = vals.join(sep);
      if (end === '\n') {
        ctx.output.push(ctx.inlineBufRef.text + lineStr);
        ctx.inlineBufRef.text = '';
      } else {
        ctx.inlineBufRef.text += lineStr + end;
      }
      i++;
      continue;
    }

    // List element assignment arr[i] = val
    const idxAssign = trimmed.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]\s*=(?!=)\s*(.+)$/);
    if (idxAssign && Array.isArray(vars[idxAssign[1]])) {
      const idx = Math.floor(Number(evalPythonValue(idxAssign[2], vars, ctx)));
      vars[idxAssign[1]][idx] = evalPythonValue(idxAssign[3], vars, ctx);
      i++;
      continue;
    }

    // Simple mutating method call (e.g., nums.append(5))
    if (/^[a-zA-Z_]\w*\.(?:append|pop)\(/.test(trimmed)) {
      evalPythonValue(trimmed, vars, ctx);
      i++;
      continue;
    }

    // Standalone input(...) call
    if (/^input\(/.test(trimmed)) {
      evalPythonValue(trimmed, vars, ctx);
      i++;
      continue;
    }

    // Variable assignment
    const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=(?!=)\s*(.+)$/);
    if (assignMatch) {
      ctx.currentTargetVar = assignMatch[1];
      vars[assignMatch[1]] = evalPythonValue(assignMatch[2], vars, ctx);
    }
    i++;
  }
}

function runPython(code, stdin, ctx) {
  const vars = {};
  ctx.stdin = stdin;
  ctx.inlineBufRef = { text: '' };
  const lines = code.replace(/\r\n/g, '\n').split('\n').map((raw, idx) => ({ raw, lineNum: idx + 1 }));
  execPythonStatements(lines, vars, ctx);
  if (ctx.inlineBufRef.text) ctx.output.push(ctx.inlineBufRef.text);
}

// ---------------------------------------------------------------------------
// Shared C / C++ Value & Printf Helpers
// ---------------------------------------------------------------------------

function evalCValue(raw, vars, ctx = null) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  const q = unquote(s);
  if (q !== null) return q;

  // Char literal 'a'
  if (/^'.'$/.test(s)) return s[1];

  const fnMatch = s.match(/^(?:std::)?([a-zA-Z_]\w*)\((.+)\)$/);
  if (fnMatch) {
    const fn = fnMatch[1];
    const args = splitTopLevelArgs(fnMatch[2]).map((a) => evalCValue(a, vars, ctx));
    if (fn === 'sqrt') return Math.sqrt(Number(args[0]));
    if (fn === 'pow') return Math.pow(Number(args[0]), Number(args[1]));
    if (fn === 'fabs' || fn === 'abs') return Math.abs(Number(args[0]));
    if (fn === 'ceil') return Math.ceil(Number(args[0]));
    if (fn === 'floor') return Math.floor(Number(args[0]));
    if (fn === 'sin') return Math.sin(Number(args[0]));
    if (fn === 'cos') return Math.cos(Number(args[0]));
    if (fn === 'strlen') return safeStr(args[0]).length;
    if (fn === 'strcmp') return safeStr(args[0]).localeCompare(safeStr(args[1]));
    if (fn === 'atoi') return parseInt(safeStr(args[0]), 10) || 0;
    if (fn === 'max') return Math.max(Number(args[0]), Number(args[1]));
    if (fn === 'min') return Math.min(Number(args[0]), Number(args[1]));
  }

  // Vector / array indexing & .size() / .length()
  const sizeM = s.match(/^([a-zA-Z_]\w*)\.(?:size|length)\(\)$/);
  if (sizeM && sizeM[1] in vars) {
    const v = vars[sizeM[1]];
    return v?.length ?? 0;
  }
  const arrM = s.match(/^([a-zA-Z_]\w*)\[(.+)\]$/);
  if (arrM && Array.isArray(vars[arrM[1]])) {
    const idxVal = Number(evalCValue(arrM[2], vars, ctx));
    const arr = vars[arrM[1]];
    if (!Number.isInteger(idxVal) || idxVal < 0 || idxVal >= arr.length) {
      ctx?.warnings?.push(`Warning: ${arrM[1]}[${idxVal}] is out of bounds (array length ${arr.length}).`);
      return 0;
    }
    const elem = arr[idxVal];
    if (elem === undefined || elem === null) {
      ctx?.warnings?.push(`Warning: ${arrM[1]}[${idxVal}] read before initialization (defaulting to 0).`);
      return 0;
    }
    return elem;
  }

  if (s in vars) {
    if (vars[s] === undefined || vars[s] === null) {
      ctx?.warnings?.push(`Warning: variable '${s}' read before initialization (defaulting to 0).`);
      return 0;
    }
    return vars[s];
  }

  const math = safeEvalArithmetic(s, vars, ctx?.lineNum || 1);
  if (math !== null) return math;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s;
}

function formatCPrintf(argStr, vars, ctx = null) {
  const args = splitTopLevelArgs(argStr, ',');
  if (!args.length) return '';
  let fmt = unquote(args[0]) ?? args[0];
  let idx = 1;
  fmt = fmt.replace(/%(\.\d+)?(ld|lu|lld|[diufcsx])/g, (token) => {
    const raw = args[idx++];
    if (raw === undefined) return token;
    const val = evalCValue(raw, vars, ctx);
    if (token.endsWith('f')) {
      const num = Number(val);
      const decMatch = token.match(/\.(\d+)/);
      return Number.isFinite(num) ? num.toFixed(decMatch ? Number(decMatch[1]) : 2) : '0.00';
    }
    if (token.endsWith('d') || token.endsWith('i') || token.endsWith('u')) {
      const num = Number(val);
      return Number.isFinite(num) ? String(Math.trunc(num)) : safeStr(val, '0');
    }
    if (token.endsWith('x')) {
      const num = Number(val);
      return Number.isFinite(num) ? Math.floor(num).toString(16) : '0';
    }
    if (token.endsWith('c')) {
      const str = safeStr(val, ' ');
      return str.charAt(0);
    }
    return safeStr(val, '');
  });
  return fmt.replace(/%%/g, '%');
}

function flushTextToOutput(ctx, text) {
  const combined = ctx.inlineBuf + text;
  const parts = combined.split('\n');
  ctx.inlineBuf = parts.pop() ?? '';
  for (const p of parts) {
    ctx.output.push(p);
  }
}

function parseCScanfValue(rawToken, spec, targetLabel, lineNum) {
  if (spec === 'd' || spec === 'i' || spec === 'u' || spec === 'ld') {
    if (!/^-?\d+$/.test(rawToken.trim())) {
      throw new RuntimeSimError(
        'InputMismatchError',
        `scanf expected an integer (%${spec}) for '${targetLabel}', but received "${rawToken}".`,
        lineNum,
        'Enter a valid whole number (for example: 42 or -5).'
      );
    }
    return parseInt(rawToken.trim(), 10);
  }
  if (spec === 'f' || spec === 'lf') {
    const num = Number(rawToken.trim());
    if (!rawToken.trim() || !Number.isFinite(num)) {
      throw new RuntimeSimError(
        'InputMismatchError',
        `scanf expected a decimal number (%${spec}) for '${targetLabel}', but received "${rawToken}".`,
        lineNum,
        'Enter a valid number (for example: 3.14).'
      );
    }
    return num;
  }
  if (spec === 'c') {
    return rawToken.charAt(0) || ' ';
  }
  return rawToken;
}

function parseForLoopHeader(trimmed) {
  // Matches: for (int i = 0; i < n; i++)  OR  for (i = 0; i < 3; i++)
  return trimmed.match(
    /^for\s*\(\s*(?:(?:int|long|size_t)\s+)?([a-zA-Z_]\w*)\s*=\s*([^;]+);\s*\1\s*(<=|<|>=|>)\s*([^;]+);\s*(?:\1(\+\+|--|\+=\s*[^)]+|-=\s*[^)]+)|(\+\+|--)\1)\s*\)\s*\{?/
  );
}

// ---------------------------------------------------------------------------
// C Runtime (stdio.h, stdlib.h, math.h, string.h, live scanf/fgets/getchar)
// ---------------------------------------------------------------------------

function execCBlock(entries, vars, ctx) {
  const rawLines = entries.map((e) => e.raw);
  let i = 0;

  while (i < entries.length) {
    const entry = entries[i];
    ctx.lineNum = entry.lineNum;
    const trimmed = String(entry.raw ?? '').trim();
    if (
      !trimmed ||
      trimmed === '{' ||
      trimmed === '}' ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('#include') ||
      /^return\s+/.test(trimmed) ||
      /^(?:int|void)\s+main\s*\(/.test(trimmed)
    ) {
      i++;
      continue;
    }

    // for loop (supports int i = 0 AND pre-declared i = 0, plus variable bounds like n)
    const forMatch = parseForLoopHeader(trimmed);
    if (forMatch) {
      const [, loopVar, startExpr, op, endExpr, stepA, stepB] = forMatch;
      const { body, nextIdx } = extractBraceBlock(rawLines, i);
      const offsetBody = body.map((b) => ({
        raw: b.raw,
        lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum,
      }));
      const startVal = Number(evalCValue(startExpr, vars, ctx));
      const check = (v) => {
        const endVal = Number(evalCValue(endExpr, vars, ctx));
        if (op === '<=') return v <= endVal;
        if (op === '<') return v < endVal;
        if (op === '>=') return v >= endVal;
        return v > endVal;
      };
      const stepRaw = (stepA || stepB || '++').replace(/\s+/g, '');
      const stepVal =
        stepRaw === '++'
          ? 1
          : stepRaw === '--'
            ? -1
            : stepRaw.startsWith('+=')
              ? Number(evalCValue(stepRaw.slice(2), vars, ctx))
              : stepRaw.startsWith('-=')
                ? -Number(evalCValue(stepRaw.slice(2), vars, ctx))
                : 1;

      let guard = 0;
      for (let v = startVal; check(v); v += stepVal) {
        if (++guard > MAX_LOOP_ITERS) {
          ctx.warnings.push('Loop output capped at 60 iterations.');
          break;
        }
        vars[loopVar] = v;
        execCBlock(offsetBody, vars, ctx);
      }
      i = nextIdx;
      continue;
    }

    // while loop
    const whileMatch = trimmed.match(/^while\s*\((.+)\)\s*\{?$/);
    if (whileMatch) {
      const { body, nextIdx } = extractBraceBlock(rawLines, i);
      const offsetBody = body.map((b) => ({
        raw: b.raw,
        lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum,
      }));
      let guard = 0;
      while (evalCondition(whileMatch[1], vars, (x, v) => evalCValue(x, v, ctx))) {
        if (++guard > MAX_LOOP_ITERS) {
          ctx.warnings.push('While loop capped at 60 iterations.');
          break;
        }
        execCBlock(offsetBody, vars, ctx);
      }
      i = nextIdx;
      continue;
    }

    // if / else
    const ifMatch = trimmed.match(/^if\s*\((.+)\)\s*\{?$/);
    if (ifMatch) {
      const { body, nextIdx } = extractBraceBlock(rawLines, i);
      const offsetBody = body.map((b) => ({
        raw: b.raw,
        lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum,
      }));
      const condOk = evalCondition(ifMatch[1], vars, (x, v) => evalCValue(x, v, ctx));
      let afterIdx = nextIdx;
      let elseEntries = null;

      // Check inline "} else {" or next-line "else"
      const prevEnd = entries[nextIdx - 1]?.raw?.trim() || '';
      if (/^}\s*else\s*\{?$/.test(prevEnd)) {
        const eb = extractBraceBlock(rawLines, nextIdx - 1);
        elseEntries = eb.body.map((b) => ({
          raw: b.raw,
          lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum,
        }));
        afterIdx = eb.nextIdx;
      } else if (nextIdx < entries.length && /^else\b/.test(entries[nextIdx].raw.trim())) {
        const eb = extractBraceBlock(rawLines, nextIdx);
        elseEntries = eb.body.map((b) => ({
          raw: b.raw,
          lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum,
        }));
        afterIdx = eb.nextIdx;
      }

      if (condOk) {
        execCBlock(offsetBody, vars, ctx);
      } else if (elseEntries) {
        execCBlock(elseEntries, vars, ctx);
      }
      i = afterIdx;
      continue;
    }

    // Array declaration with initializer: int arr[3] = {10, 20, 30};
    const arrInit = trimmed.match(/^(?:int|float|double|long)\s+([a-zA-Z_]\w*)\s*\[\s*(\d*)\s*\]\s*=\s*\{([^}]*)\}\s*;$/);
    if (arrInit) {
      const items = arrInit[3].trim()
        ? splitTopLevelArgs(arrInit[3]).map((a) => evalCValue(a, vars, ctx))
        : [];
      const size = arrInit[2] ? Math.max(items.length, Number(arrInit[2])) : items.length;
      while (items.length < size) items.push(0);
      vars[arrInit[1]] = items;
      i++;
      continue;
    }

    // Uninitialized array declaration: int arr[5]; or char name[50];
    const arrDecl = trimmed.match(/^(?:int|float|double|long|char)\s+([a-zA-Z_]\w*)\s*\[\s*([^\]]+)\s*\]\s*;$/);
    if (arrDecl) {
      const sz = Math.min(200, Math.max(1, Number(evalCValue(arrDecl[2], vars, ctx)) || 10));
      vars[arrDecl[1]] = trimmed.startsWith('char') ? '' : Array(sz).fill(0);
      i++;
      continue;
    }

    // Multi-variable declaration: int a, b = 2, i;
    const multiDecl = trimmed.match(/^(?:int|float|double|long|char\s*\*?)\s+([^;]+);$/);
    if (multiDecl && !trimmed.includes('(')) {
      const parts = splitTopLevelArgs(multiDecl[1]);
      for (const p of parts) {
        const eqIdx = p.indexOf('=');
        if (eqIdx !== -1) {
          const name = p.slice(0, eqIdx).replace(/\[\d*\]/, '').trim();
          const rhs = p.slice(eqIdx + 1).trim();
          vars[name] = evalCValue(rhs, vars, ctx);
        } else {
          const name = p.replace(/\[\d*\]/, '').trim();
          if (/^[a-zA-Z_]\w*$/.test(name) && !(name in vars)) {
            vars[name] = 0;
          }
        }
      }
      i++;
      continue;
    }

    // Array element assignment: arr[i] = val;
    const arrAssign = trimmed.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]\s*=(?!=)\s*(.+?);$/);
    if (arrAssign && Array.isArray(vars[arrAssign[1]])) {
      const idx = Math.floor(Number(evalCValue(arrAssign[2], vars, ctx)));
      const val = evalCValue(arrAssign[3], vars, ctx);
      if (idx >= 0 && idx < vars[arrAssign[1]].length) {
        vars[arrAssign[1]][idx] = val;
      } else {
        ctx.warnings.push(`Warning: write to ${arrAssign[1]}[${idx}] is out of bounds.`);
      }
      i++;
      continue;
    }

    // Compound assignment: x += 5;
    const augM = trimmed.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|\/=)\s*(.+?);$/);
    if (augM) {
      const val = Number(evalCValue(augM[3], vars, ctx));
      const cur = Number(vars[augM[1]] ?? 0);
      if (augM[2] === '+=') vars[augM[1]] = cur + val;
      else if (augM[2] === '-=') vars[augM[1]] = cur - val;
      else if (augM[2] === '*=') vars[augM[1]] = cur * val;
      else if (augM[2] === '/=') {
        if (val === 0) throw new RuntimeSimError('ZeroDivisionError', 'Division by zero encountered.', entry.lineNum);
        vars[augM[1]] = cur / val;
      }
      i++;
      continue;
    }

    // Plain variable assignment: x = 10;
    const plainAssign = trimmed.match(/^([a-zA-Z_]\w*)\s*=(?!=)\s*(.+?);$/);
    if (plainAssign) {
      vars[plainAssign[1]] = evalCValue(plainAssign[2], vars, ctx);
      i++;
      continue;
    }

    // Increment / decrement: i++; ++i;
    const incM = trimmed.match(/^(?:([a-zA-Z_]\w*)(\+\+|--)|(\+\+|--)([a-zA-Z_]\w*));$/);
    if (incM) {
      const name = incM[1] || incM[4];
      const op = incM[2] || incM[3];
      vars[name] = Number(vars[name] ?? 0) + (op === '++' ? 1 : -1);
      i++;
      continue;
    }

    // Live interactive scanf(...)
    const scanfM = trimmed.match(/^scanf\(([\s\S]*)\);$/);
    if (scanfM) {
      const args = splitTopLevelArgs(scanfM[1], ',');
      const fmt = unquote(args[0]) ?? '';
      const specs = Array.from(fmt.matchAll(/%(ld|lf|lu|[diufcs])/g)).map((m) => m[1]);
      for (let sIdx = 0; sIdx < specs.length; sIdx++) {
        const spec = specs[sIdx];
        const rawTarget = (args[sIdx + 1] || '').trim().replace(/^&/, '');
        if (!rawTarget) continue;

        const arrTarget = rawTarget.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]$/);
        const promptHint = ctx.inlineBuf || `Enter ${spec === 's' ? 'text' : spec === 'c' ? 'char' : spec.includes('f') ? 'decimal' : 'integer'} for ${rawTarget}:`;
        const expectedType =
          spec === 's' ? 'string' : spec === 'c' ? 'char' : spec.includes('f') ? 'float' : 'int';

        const token = ctx.stdin.consumeToken({
          kind: 'scanf',
          prompt: promptHint,
          targetVar: rawTarget,
          expectedType,
          line: entry.lineNum,
        });

        // Flush any inline prompt text onto its own line once input is provided
        if (ctx.inlineBuf) {
          ctx.output.push(ctx.inlineBuf);
          ctx.inlineBuf = '';
        }

        const parsedVal = parseCScanfValue(token, spec, rawTarget, entry.lineNum);
        if (arrTarget && Array.isArray(vars[arrTarget[1]])) {
          const idx = Math.floor(Number(evalCValue(arrTarget[2], vars, ctx)));
          if (idx >= 0 && idx < vars[arrTarget[1]].length) {
            vars[arrTarget[1]][idx] = parsedVal;
          } else {
            ctx.warnings.push(`Warning: scanf wrote out of bounds at ${arrTarget[1]}[${idx}].`);
          }
        } else {
          vars[rawTarget] = parsedVal;
        }
      }
      i++;
      continue;
    }

    // fgets(buf, size, stdin);
    const fgetsM = trimmed.match(/^fgets\(\s*([a-zA-Z_]\w*)\s*,[\s\S]*stdin\s*\);$/);
    if (fgetsM) {
      const target = fgetsM[1];
      const lineVal = ctx.stdin.consumeLine({
        kind: 'fgets',
        prompt: ctx.inlineBuf || `Enter text for ${target}:`,
        targetVar: target,
        expectedType: 'string',
        line: entry.lineNum,
      });
      if (ctx.inlineBuf) {
        ctx.output.push(ctx.inlineBuf);
        ctx.inlineBuf = '';
      }
      vars[target] = lineVal;
      i++;
      continue;
    }

    // puts(...)
    const putsM = trimmed.match(/^puts\((.*)\);?$/);
    if (putsM) {
      flushTextToOutput(ctx, `${safeStr(evalCValue(putsM[1], vars, ctx))}\n`);
      i++;
      continue;
    }

    // printf(...)
    const printM = trimmed.match(/^printf\((.*)\);?$/);
    if (printM) {
      flushTextToOutput(ctx, formatCPrintf(printM[1], vars, ctx));
      i++;
      continue;
    }

    i++;
  }
}

function runC(code, stdin, ctx) {
  const vars = {};
  ctx.stdin = stdin;
  ctx.inlineBuf = '';
  const rawLines = code.replace(/\r\n/g, '\n').split('\n');
  const entries = normalizeEntryObjects(rawLines);
  execCBlock(entries, vars, ctx);
  if (ctx.inlineBuf) {
    ctx.output.push(ctx.inlineBuf);
    ctx.inlineBuf = '';
  }
}

// ---------------------------------------------------------------------------
// Java JDK Runtime (java.lang.Math, java.util.Arrays, Scanner, System.out)
// ---------------------------------------------------------------------------

function evalJavaValue(raw, vars, ctx = null) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  const q = unquote(s);
  if (q !== null) return q;
  if (s === 'true') return true;
  if (s === 'false') return false;

  // Scanner live input calls: sc.nextInt(), sc.nextDouble(), sc.nextLine(), sc.next()
  const scanM = s.match(/^([a-zA-Z_]\w*)\.(nextInt|nextDouble|nextFloat|nextLong|nextLine|next)\(\)$/);
  if (scanM && vars.__scanners?.has(scanM[1]) && ctx?.stdin) {
    const method = scanM[2];
    const promptHint = ctx.inlineBuf || `Enter input (${method}):`;
    const isLine = method === 'nextLine';
    const rawIn = isLine
      ? ctx.stdin.consumeLine({
          kind: 'scanner',
          prompt: promptHint,
          targetVar: ctx.currentTargetVar || method,
          expectedType: 'string',
          line: ctx.lineNum || 1,
        })
      : ctx.stdin.consumeToken({
          kind: 'scanner',
          prompt: promptHint,
          targetVar: ctx.currentTargetVar || method,
          expectedType: method.includes('Int') || method.includes('Long') ? 'int' : method.includes('Double') || method.includes('Float') ? 'float' : 'string',
          line: ctx.lineNum || 1,
        });

    if (ctx.inlineBuf) {
      ctx.output.push(ctx.inlineBuf);
      ctx.inlineBuf = '';
    }

    if (method === 'nextInt' || method === 'nextLong') {
      if (!/^-?\d+$/.test(rawIn.trim())) {
        throw new RuntimeSimError(
          'InputMismatchException',
          `Scanner.${method}() expected an integer, got "${rawIn}".`,
          ctx.lineNum || 1,
          'Enter a valid integer value.'
        );
      }
      return parseInt(rawIn.trim(), 10);
    }
    if (method === 'nextDouble' || method === 'nextFloat') {
      const n = Number(rawIn.trim());
      if (!Number.isFinite(n)) {
        throw new RuntimeSimError(
          'InputMismatchException',
          `Scanner.${method}() expected a decimal number, got "${rawIn}".`,
          ctx.lineNum || 1,
          'Enter a valid numeric value.'
        );
      }
      return n;
    }
    return rawIn;
  }

  // Arrays.toString(arr)
  const arrStrM = s.match(/^Arrays\.toString\(\s*([a-zA-Z_]\w*)\s*\)$/);
  if (arrStrM && Array.isArray(vars[arrStrM[1]])) {
    return `[${vars[arrStrM[1]].join(', ')}]`;
  }

  // Array access arr[i]
  const arrIdxM = s.match(/^([a-zA-Z_]\w*)\[(.+)\]$/);
  if (arrIdxM && Array.isArray(vars[arrIdxM[1]])) {
    const idx = Math.floor(Number(evalJavaValue(arrIdxM[2], vars, ctx)));
    const arr = vars[arrIdxM[1]];
    if (idx < 0 || idx >= arr.length) {
      throw new RuntimeSimError('ArrayIndexOutOfBoundsException', `Index ${idx} out of bounds for length ${arr.length}.`, ctx?.lineNum || 1);
    }
    return arr[idx] ?? 0;
  }

  // arr.length / str.length()
  const lenM = s.match(/^([a-zA-Z_]\w*)\.length(?:\(\))?$/);
  if (lenM && lenM[1] in vars) {
    return vars[lenM[1]]?.length ?? 0;
  }

  if (s in vars) return vars[s] ?? 0;

  const mathCall = s.match(/^Math\.([a-zA-Z]+)\((.+)\)$/);
  if (mathCall) {
    const fn = mathCall[1];
    const args = splitTopLevelArgs(mathCall[2]).map((a) => Number(evalJavaValue(a, vars, ctx)));
    if (fn === 'sqrt') return Math.sqrt(args[0]);
    if (fn === 'pow') return Math.pow(args[0], args[1]);
    if (fn === 'abs') return Math.abs(args[0]);
    if (fn === 'max') return Math.max(args[0], args[1]);
    if (fn === 'min') return Math.min(args[0], args[1]);
    if (fn === 'round') return Math.round(args[0]);
    if (fn === 'floor') return Math.floor(args[0]);
    if (fn === 'ceil') return Math.ceil(args[0]);
  }

  const mathVal = safeEvalArithmetic(s, vars, ctx?.lineNum || 1);
  if (mathVal !== null) return mathVal;
  return s;
}

function evalJavaConcat(expr, vars, ctx) {
  const parts = splitTopLevelArgs(expr, '+');
  if (parts.length === 1) return safeStr(evalJavaValue(parts[0], vars, ctx));
  return parts.map((p) => safeStr(evalJavaValue(p, vars, ctx))).join('');
}

function execJavaBlock(entries, vars, ctx) {
  const rawLines = entries.map((e) => e.raw);
  let i = 0;

  while (i < entries.length) {
    const entry = entries[i];
    ctx.lineNum = entry.lineNum;
    ctx.currentTargetVar = null;
    const trimmed = String(entry.raw ?? '').trim();
    if (
      !trimmed ||
      trimmed === '{' ||
      trimmed === '}' ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('import ') ||
      /^(?:public\s+)?class\s+/.test(trimmed) ||
      /^public\s+static\s+void\s+main/.test(trimmed)
    ) {
      i++;
      continue;
    }

    // Scanner declaration: Scanner sc = new Scanner(System.in);
    const scannerDecl = trimmed.match(/^Scanner\s+([a-zA-Z_]\w*)\s*=\s*new\s+Scanner\(\s*System\.in\s*\);$/);
    if (scannerDecl) {
      vars.__scanners.add(scannerDecl[1]);
      i++;
      continue;
    }

    // Enhanced for: for (int x : arr)
    const forEachM = trimmed.match(/^for\s*\(\s*(?:int|double|float|String|var)\s+([a-zA-Z_]\w*)\s*:\s*([a-zA-Z_]\w*)\s*\)\s*\{?$/);
    if (forEachM && Array.isArray(vars[forEachM[2]])) {
      const { body, nextIdx } = extractBraceBlock(rawLines, i);
      const offsetBody = body.map((b) => ({ raw: b.raw, lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum }));
      for (const item of vars[forEachM[2]]) {
        vars[forEachM[1]] = item;
        execJavaBlock(offsetBody, vars, ctx);
      }
      i = nextIdx;
      continue;
    }

    // Classic for loop
    const forMatch = parseForLoopHeader(trimmed);
    if (forMatch) {
      const [, loopVar, startExpr, op, endExpr, stepA, stepB] = forMatch;
      const { body, nextIdx } = extractBraceBlock(rawLines, i);
      const offsetBody = body.map((b) => ({ raw: b.raw, lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum }));
      const startVal = Number(evalJavaValue(startExpr, vars, ctx));
      const check = (v) => {
        const endVal = Number(evalJavaValue(endExpr, vars, ctx));
        if (op === '<=') return v <= endVal;
        if (op === '<') return v < endVal;
        if (op === '>=') return v >= endVal;
        return v > endVal;
      };
      const stepRaw = (stepA || stepB || '++').replace(/\s+/g, '');
      const stepVal =
        stepRaw === '++' ? 1 : stepRaw === '--' ? -1 : stepRaw.startsWith('+=') ? Number(evalJavaValue(stepRaw.slice(2), vars, ctx)) : 1;
      let guard = 0;
      for (let v = startVal; check(v); v += stepVal) {
        if (++guard > MAX_LOOP_ITERS) { ctx.warnings.push('Loop output capped at 60 iterations.'); break; }
        vars[loopVar] = v;
        execJavaBlock(offsetBody, vars, ctx);
      }
      i = nextIdx;
      continue;
    }

    // if / else
    const ifMatch = trimmed.match(/^if\s*\((.+)\)\s*\{?$/);
    if (ifMatch) {
      const { body, nextIdx } = extractBraceBlock(rawLines, i);
      const offsetBody = body.map((b) => ({ raw: b.raw, lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum }));
      if (evalCondition(ifMatch[1], vars, (x, v) => evalJavaValue(x, v, ctx))) {
        execJavaBlock(offsetBody, vars, ctx);
      }
      i = nextIdx;
      continue;
    }

    // Array literals & new int[n]
    const arrLit = trimmed.match(/^(?:int|double|float|String)\s*\[\s*\]\s*([a-zA-Z_]\w*)\s*=\s*\{([^}]*)\}\s*;$/);
    if (arrLit) {
      vars[arrLit[1]] = arrLit[2].trim() ? splitTopLevelArgs(arrLit[2]).map((a) => evalJavaValue(a, vars, ctx)) : [];
      i++;
      continue;
    }
    const arrNew = trimmed.match(/^(?:int|double|float|String)\s*\[\s*\]\s*([a-zA-Z_]\w*)\s*=\s*new\s+(?:int|double|float|String)\s*\[\s*([^\]]+)\s*\]\s*;$/);
    if (arrNew) {
      const sz = Math.min(200, Math.max(1, Number(evalJavaValue(arrNew[2], vars, ctx)) || 0));
      vars[arrNew[1]] = Array(sz).fill(trimmed.includes('String') ? '' : 0);
      i++;
      continue;
    }

    // Array assignment
    const arrAssign = trimmed.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]\s*=(?!=)\s*(.+?);$/);
    if (arrAssign && Array.isArray(vars[arrAssign[1]])) {
      const idx = Math.floor(Number(evalJavaValue(arrAssign[2], vars, ctx)));
      vars[arrAssign[1]][idx] = evalJavaValue(arrAssign[3], vars, ctx);
      i++;
      continue;
    }

    // Variable declaration
    const varMatch = trimmed.match(/^(?:String|int|double|float|long|boolean|char|var)\s+([a-zA-Z_]\w*)\s*=\s*(.+?);$/);
    if (varMatch) {
      ctx.currentTargetVar = varMatch[1];
      vars[varMatch[1]] = evalJavaValue(varMatch[2], vars, ctx);
      i++;
      continue;
    }

    const incMatch = trimmed.match(/^([a-zA-Z_]\w*)(\+\+|--);$/);
    if (incMatch) { vars[incMatch[1]] = Number(vars[incMatch[1]] ?? 0) + (incMatch[2] === '++' ? 1 : -1); i++; continue; }

    const augMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=)\s*(.+?);$/);
    if (augMatch) {
      const val = Number(evalJavaValue(augMatch[3], vars, ctx));
      const cur = Number(vars[augMatch[1]] ?? 0);
      vars[augMatch[1]] = augMatch[2] === '+=' ? cur + val : augMatch[2] === '-=' ? cur - val : cur * val;
      i++;
      continue;
    }

    const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=(?!=)\s*(.+?);$/);
    if (assignMatch) {
      ctx.currentTargetVar = assignMatch[1];
      vars[assignMatch[1]] = evalJavaValue(assignMatch[2], vars, ctx);
      i++;
      continue;
    }

    const printlnM = trimmed.match(/^System\.out\.println\((.*)\);?$/);
    if (printlnM) {
      flushTextToOutput(ctx, `${evalJavaConcat(printlnM[1], vars, ctx)}\n`);
      i++;
      continue;
    }

    const printM = trimmed.match(/^System\.out\.print\((.*)\);?$/);
    if (printM) {
      flushTextToOutput(ctx, evalJavaConcat(printM[1], vars, ctx));
      i++;
      continue;
    }

    const printfM = trimmed.match(/^System\.out\.printf\((.*)\);?$/);
    if (printfM) {
      flushTextToOutput(ctx, formatCPrintf(printfM[1], vars, ctx));
      i++;
      continue;
    }

    i++;
  }
}

function runJava(code, stdin, ctx) {
  const vars = { __scanners: new Set() };
  ctx.stdin = stdin;
  ctx.inlineBuf = '';
  const entries = normalizeEntryObjects(code.replace(/\r\n/g, '\n').split('\n'));
  execJavaBlock(entries, vars, ctx);
  if (ctx.inlineBuf) {
    ctx.output.push(ctx.inlineBuf);
    ctx.inlineBuf = '';
  }
}

// ---------------------------------------------------------------------------
// C++ Runtime (iostream, cmath, string, vector, algorithm, live cin/getline)
// ---------------------------------------------------------------------------

function evalCppStream(expr, vars, ctx) {
  const streamParts = [];
  let buf = '';
  let quote = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (quote) {
      buf += ch;
      if (ch === quote && expr[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
    } else if (ch === '<' && expr[i + 1] === '<') {
      if (buf.trim()) streamParts.push(buf.trim());
      buf = '';
      i++;
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) streamParts.push(buf.trim());

  let out = '';
  for (const raw of streamParts) {
    const token = raw.replace(/;\s*$/, '').trim();
    if (!token) continue;
    if (token === 'endl' || token === 'std::endl') {
      out += '\n';
      continue;
    }
    out += safeStr(evalCValue(token, vars, ctx));
  }
  return out;
}

function execCppBlock(entries, vars, ctx) {
  const rawLines = entries.map((e) => e.raw);
  let i = 0;

  while (i < entries.length) {
    const entry = entries[i];
    ctx.lineNum = entry.lineNum;
    const trimmed = String(entry.raw ?? '').trim();
    if (
      !trimmed ||
      trimmed === '{' ||
      trimmed === '}' ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('#include') ||
      trimmed.startsWith('using namespace') ||
      /^return\s+/.test(trimmed) ||
      /^int\s+main\s*\(/.test(trimmed)
    ) {
      i++;
      continue;
    }

    const rangeFor = trimmed.match(/^for\s*\(\s*(?:const\s+)?(?:auto|int|double|float|std::string|string)\s*&?\s*([a-zA-Z_]\w*)\s*:\s*([a-zA-Z_]\w*)\s*\)\s*\{?$/);
    if (rangeFor && Array.isArray(vars[rangeFor[2]])) {
      const { body, nextIdx } = extractBraceBlock(rawLines, i);
      const offsetBody = body.map((b) => ({ raw: b.raw, lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum }));
      for (const item of vars[rangeFor[2]]) {
        vars[rangeFor[1]] = item;
        execCppBlock(offsetBody, vars, ctx);
      }
      i = nextIdx;
      continue;
    }

    const forMatch = parseForLoopHeader(trimmed);
    if (forMatch) {
      const [, loopVar, startExpr, op, endExpr, stepA, stepB] = forMatch;
      const { body, nextIdx } = extractBraceBlock(rawLines, i);
      const offsetBody = body.map((b) => ({ raw: b.raw, lineNum: entries[b.lineNum - 1]?.lineNum ?? entry.lineNum }));
      const startVal = Number(evalCValue(startExpr, vars, ctx));
      const check = (v) => {
        const endVal = Number(evalCValue(endExpr, vars, ctx));
        return op === '<=' ? v <= endVal : op === '<' ? v < endVal : op === '>=' ? v >= endVal : v > endVal;
      };
      const stepRaw = (stepA || stepB || '++').replace(/\s+/g, '');
      const stepVal = stepRaw === '++' ? 1 : stepRaw === '--' ? -1 : 1;
      let guard = 0;
      for (let v = startVal; check(v); v += stepVal) {
        if (++guard > MAX_LOOP_ITERS) { ctx.warnings.push('Loop output capped at 60 iterations.'); break; }
        vars[loopVar] = v;
        execCppBlock(offsetBody, vars, ctx);
      }
      i = nextIdx;
      continue;
    }

    // cin >> x >> y;
    const cinM = trimmed.match(/^(?:std::)?cin\s*>>\s*([^;]+);$/);
    if (cinM) {
      const targets = cinM[1].split('>>').map((t) => t.trim()).filter(Boolean);
      for (const target of targets) {
        const rawTok = ctx.stdin.consumeToken({
          kind: 'cin',
          prompt: ctx.inlineBuf || `Enter value for ${target}:`,
          targetVar: target,
          expectedType: vars.__types?.[target] === 'string' ? 'string' : 'int',
          line: entry.lineNum,
        });
        if (ctx.inlineBuf) {
          ctx.output.push(ctx.inlineBuf);
          ctx.inlineBuf = '';
        }
        const tType = vars.__types?.[target];
        if (tType === 'string') vars[target] = rawTok;
        else if (/^-?\d+(\.\d+)?$/.test(rawTok.trim())) vars[target] = Number(rawTok.trim());
        else vars[target] = rawTok;
      }
      i++;
      continue;
    }

    // getline(cin, s);
    const glM = trimmed.match(/^(?:std::)?getline\(\s*(?:std::)?cin\s*,\s*([a-zA-Z_]\w*)\s*\);$/);
    if (glM) {
      const lineVal = ctx.stdin.consumeLine({
        kind: 'cin',
        prompt: ctx.inlineBuf || `Enter line for ${glM[1]}:`,
        targetVar: glM[1],
        expectedType: 'string',
        line: entry.lineNum,
      });
      if (ctx.inlineBuf) {
        ctx.output.push(ctx.inlineBuf);
        ctx.inlineBuf = '';
      }
      vars[glM[1]] = lineVal;
      i++;
      continue;
    }

    const vecInit = trimmed.match(/^(?:std::)?vector<[^>]+>\s+([a-zA-Z_]\w*)\s*=\s*\{([^}]*)\}\s*;$/);
    if (vecInit) {
      vars[vecInit[1]] = vecInit[2].trim() ? splitTopLevelArgs(vecInit[2]).map((a) => evalCValue(a, vars, ctx)) : [];
      i++;
      continue;
    }
    const pushM = trimmed.match(/^([a-zA-Z_]\w*)\.push_back\((.+)\);$/);
    if (pushM && Array.isArray(vars[pushM[1]])) {
      vars[pushM[1]].push(evalCValue(pushM[2], vars, ctx));
      i++;
      continue;
    }
    const sortM = trimmed.match(/^(?:std::)?sort\(\s*([a-zA-Z_]\w*)\.begin\(\)\s*,\s*\1\.end\(\)\s*\);$/);
    if (sortM && Array.isArray(vars[sortM[1]])) {
      vars[sortM[1]].sort((a, b) => Number(a) - Number(b));
      i++;
      continue;
    }
    const revM = trimmed.match(/^(?:std::)?reverse\(\s*([a-zA-Z_]\w*)\.begin\(\)\s*,\s*\1\.end\(\)\s*\);$/);
    if (revM && Array.isArray(vars[revM[1]])) {
      vars[revM[1]].reverse();
      i++;
      continue;
    }
    const arrInit = trimmed.match(/^(?:int|float|double|long)\s+([a-zA-Z_]\w*)\s*\[\s*(\d*)\s*\]\s*=\s*\{([^}]*)\}\s*;$/);
    if (arrInit) {
      vars[arrInit[1]] = arrInit[3].trim() ? splitTopLevelArgs(arrInit[3]).map((a) => evalCValue(a, vars, ctx)) : [];
      i++;
      continue;
    }
    const varMatch = trimmed.match(/^(?:std::)?(string|int|float|double|long|bool|char|auto)\s+([a-zA-Z_]\w*)\s*=\s*(.+?);$/);
    if (varMatch) {
      const val = evalCValue(varMatch[3], vars, ctx);
      vars.__types[varMatch[2]] = varMatch[1];
      vars[varMatch[2]] = val === 'true' ? 1 : val === 'false' ? 0 : val;
      i++;
      continue;
    }
    const uninitMatch = trimmed.match(/^(?:std::)?(string|int|float|double|long|bool|char)\s+([a-zA-Z_]\w*)\s*;$/);
    if (uninitMatch) {
      vars.__types[uninitMatch[2]] = uninitMatch[1];
      vars[uninitMatch[2]] = uninitMatch[1] === 'string' ? '' : 0;
      i++;
      continue;
    }
    const augM = trimmed.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=)\s*(.+?);$/);
    if (augM) {
      const val = Number(evalCValue(augM[3], vars, ctx));
      const cur = Number(vars[augM[1]] ?? 0);
      vars[augM[1]] = augM[2] === '+=' ? cur + val : augM[2] === '-=' ? cur - val : cur * val;
      i++;
      continue;
    }
    const assignM = trimmed.match(/^([a-zA-Z_]\w*)\s*=(?!=)\s*(.+?);$/);
    if (assignM) {
      vars[assignM[1]] = evalCValue(assignM[2], vars, ctx);
      i++;
      continue;
    }
    const coutM = trimmed.match(/^(?:std::)?cout\s*<<\s*(.+?);?$/);
    if (coutM) {
      flushTextToOutput(ctx, evalCppStream(coutM[1], vars, ctx));
      i++;
      continue;
    }
    i++;
  }
}

function runCpp(code, stdin, ctx) {
  const vars = { __types: {} };
  ctx.stdin = stdin;
  ctx.inlineBuf = '';
  const entries = normalizeEntryObjects(code.replace(/\r\n/g, '\n').split('\n'));
  execCppBlock(entries, vars, ctx);
  if (ctx.inlineBuf) {
    ctx.output.push(ctx.inlineBuf);
    ctx.inlineBuf = '';
  }
}

// ---------------------------------------------------------------------------
// Public Execution Entry Point
// ---------------------------------------------------------------------------

export function simulateCode(languageId, code, options = {}) {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const elapsed = () => Math.max(1, Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start));

  const validation = validateCodeStrict(languageId, code);
  if (!validation.ok) {
    const err = validation.error;
    return {
      ok: false,
      exitCode: 1,
      elapsedMs: elapsed(),
      output: '',
      stderr: `${err.kind} (Line ${err.line}, Col ${err.column}): ${err.message}`,
      warnings: [],
      awaitingInput: false,
      inputRequest: null,
      error: err,
    };
  }

  const stdin = createStdinReader(options.stdinQueue || []);
  const ctx = {
    output: [],
    warnings: [],
    inlineBuf: '',
    inlineBufRef: { text: '' },
    lineNum: 1,
    currentTargetVar: null,
    stdin,
  };

  try {
    if (languageId === 'python') runPython(code, stdin, ctx);
    else if (languageId === 'java') runJava(code, stdin, ctx);
    else if (languageId === 'c') runC(code, stdin, ctx);
    else if (languageId === 'cpp') runCpp(code, stdin, ctx);
  } catch (err) {
    if (err instanceof NeedInputSignal) {
      const partialParts = [...ctx.output];
      const pendingInline = ctx.inlineBuf || ctx.inlineBufRef?.text || '';
      if (pendingInline) partialParts.push(pendingInline);
      return {
        ok: true,
        exitCode: null,
        elapsedMs: elapsed(),
        output: partialParts.join('\n'),
        stderr: '',
        warnings: ctx.warnings,
        awaitingInput: true,
        inputRequest: err.request,
        error: null,
      };
    }

    if (err instanceof RuntimeSimError) {
      const codeLines = String(code ?? '').replace(/\r\n/g, '\n').split('\n');
      const safeLine = Math.max(1, Math.min(err.line || 1, codeLines.length));
      return {
        ok: false,
        exitCode: 1,
        elapsedMs: elapsed(),
        output: ctx.output.join('\n'),
        stderr: `${err.kind} (Line ${safeLine}): ${err.message}`,
        warnings: ctx.warnings,
        awaitingInput: false,
        inputRequest: null,
        error: {
          line: safeLine,
          column: 1,
          token: '',
          codeLine: codeLines[safeLine - 1] || '',
          kind: err.kind,
          message: err.message,
          hint: err.hint,
        },
      };
    }

    return {
      ok: false,
      exitCode: 1,
      elapsedMs: elapsed(),
      output: ctx.output.join('\n'),
      stderr: `RuntimeError: ${err?.message || 'Unexpected execution failure.'}`,
      warnings: ctx.warnings,
      awaitingInput: false,
      inputRequest: null,
      error: {
        line: 1,
        column: 1,
        token: '',
        codeLine: '',
        kind: 'RuntimeError',
        message: err?.message || 'Unexpected execution failure.',
        hint: 'Check your syntax, variable names, and array bounds.',
      },
    };
  }

  const lines = ctx.output.map((l) => (l === undefined || l === null ? '' : String(l)));
  if (lines.length === 0) {
    return {
      ok: true,
      exitCode: 0,
      elapsedMs: elapsed(),
      output: '(Program finished with exit code 0 — no printable output.)',
      stderr: '',
      warnings: ctx.warnings,
      awaitingInput: false,
      inputRequest: null,
      error: null,
    };
  }

  return {
    ok: true,
    exitCode: 0,
    elapsedMs: elapsed(),
    output: lines.join('\n'),
    stderr: '',
    warnings: ctx.warnings,
    awaitingInput: false,
    inputRequest: null,
    error: null,
  };
}
