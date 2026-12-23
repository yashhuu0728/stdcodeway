// Strict client-side execution engine for Python, Java, C, and C++ snippets.
// Runs validateCodeStrict() first — never auto-corrects typos or silently runs buggy code.
// Includes pre-loaded standard library support:
//   - Python: math, random, datetime, json, re, statistics, collections, numpy (np)
//   - C: stdio.h, stdlib.h, math.h, string.h
//   - C++: iostream, cmath, string, vector, algorithm (STL basics)
//   - Java: java.lang.Math, java.util (Arrays, ArrayList), System.out print/println/printf
import { validateCodeStrict } from './strictValidator.js';

const MAX_LOOP_ITERS = 60;

function unquote(str) {
  const s = String(str ?? '').trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\'/g, "'");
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

function safeEvalArithmetic(expr, vars) {
  let replaced = String(expr ?? '').trim();
  if (!replaced) return null;

  // Replace array/list indexing like arr[1] when arr is an array
  replaced = replaced.replace(/\b([a-zA-Z_]\w*)\[(\d+)\]/g, (_, name, idx) => {
    const arr = vars[name];
    if (Array.isArray(arr) && arr[Number(idx)] !== undefined) {
      return typeof arr[Number(idx)] === 'number' ? String(arr[Number(idx)]) : _;
    }
    return _;
  });

  // Replace variable names (longest first for word-boundary safety)
  const keys = Object.keys(vars).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (typeof vars[key] === 'number' && Number.isFinite(vars[key])) {
      const re = new RegExp(`\\b${key}\\b`, 'g');
      replaced = replaced.replace(re, `(${vars[key]})`);
    }
  }
  // Support ** exponentiation safely (Python)
  if (!/^[0-9+\-*/().%\s]+$/.test(replaced)) return null;
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${replaced});`);
    const result = fn();
    return typeof result === 'number' && Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

function evalCondition(condStr, vars, evalValueFn) {
  const s = String(condStr ?? '').trim();
  if (!s) return false;
  if (s === 'true' || s === 'True') return true;
  if (s === 'false' || s === 'False') return false;

  // Logical OR / AND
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
    if (op === '==' || op === '===') return String(left) === String(right) || Number(left) === Number(right);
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
  if (Array.isArray(val)) {
    return `[${val.map((x) => (typeof x === 'string' ? `'${x}'` : String(x))).join(', ')}]`;
  }
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (val && typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

// ---------------------------------------------------------------------------
// Python 3.12 Runtime (math, random, datetime, json, re, statistics, numpy)
// ---------------------------------------------------------------------------

function evalPythonValue(raw, vars) {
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
      const val = evalPythonValue(fmtSplit[0].trim(), vars);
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
    return splitTopLevelArgs(inner).map((p) => evalPythonValue(p, vars));
  }

  // Dict literal
  if (s.startsWith('{') && s.endsWith('}')) {
    const inner = s.slice(1, -1).trim();
    const obj = {};
    if (!inner) return obj;
    for (const pair of splitTopLevelArgs(inner)) {
      const colonIdx = pair.indexOf(':');
      if (colonIdx !== -1) {
        const k = String(evalPythonValue(pair.slice(0, colonIdx), vars));
        obj[k] = evalPythonValue(pair.slice(colonIdx + 1), vars);
      }
    }
    return obj;
  }

  // Constants from standard library modules
  if (s === 'math.pi') return Math.PI;
  if (s === 'math.e') return Math.E;
  if (s === 'datetime.datetime.now().year' || s === 'datetime.now().year') return new Date().getFullYear();
  if (s === 'datetime.date.today()' || s === 'date.today()') return new Date().toISOString().slice(0, 10);

  // Method / module calls: fn(args...)
  const callMatch = s.match(/^([a-zA-Z_][\w.]*)\(([\s\S]*)\)$/);
  if (callMatch) {
    const fnName = callMatch[1];
    const argsRaw = callMatch[2].trim();
    const args = argsRaw ? splitTopLevelArgs(argsRaw).map((a) => evalPythonValue(a, vars)) : [];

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
    if (fnName === 'int') return parseInt(args[0], 10);
    if (fnName === 'float') return parseFloat(args[0]);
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
        if (out.length >= 50) break;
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
      for (let v = start; step > 0 ? v < end : v > end; v += step) { out.push(v); if (out.length >= 50) break; }
      return out;
    }
    if (fnName === 'np.zeros' || fnName === 'numpy.zeros') return Array(Math.min(50, Math.max(0, Number(args[0] || 0)))).fill(0);
    if (fnName === 'np.ones' || fnName === 'numpy.ones') return Array(Math.min(50, Math.max(0, Number(args[0] || 0)))).fill(1);

    // String / list methods on variable
    const dotIdx = fnName.lastIndexOf('.');
    if (dotIdx !== -1) {
      const targetName = fnName.slice(0, dotIdx);
      const method = fnName.slice(dotIdx + 1);
      const targetVal = targetName in vars ? vars[targetName] : evalPythonValue(targetName, vars);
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
      const a = aStr.trim() ? Number(evalPythonValue(aStr, vars)) : 0;
      const b = bStr.trim() ? Number(evalPythonValue(bStr, vars)) : container.length;
      return typeof container === 'string' || Array.isArray(container) ? container.slice(a, b) : container;
    }
    const key = evalPythonValue(inner, vars);
    if (Array.isArray(container) || typeof container === 'string') {
      const idx = Number(key);
      return idx < 0 ? container[container.length + idx] : container[idx];
    }
    if (container && typeof container === 'object') return container[String(key)];
  }

  if (s in vars) return vars[s];

  // Replace ** with Math.pow before arithmetic
  const withPow = s.includes('**')
    ? s.replace(/([a-zA-Z0-9_.]+)\s*\*\*\s*([a-zA-Z0-9_.]+)/g, (_, b, e) => String(Math.pow(Number(evalPythonValue(b, vars)), Number(evalPythonValue(e, vars)))))
    : s;
  const mathVal = safeEvalArithmetic(withPow, vars);
  if (mathVal !== null) return mathVal;

  return s;
}

function collectIndentedBlock(lines, startIdx, parentIndent) {
  const block = [];
  let j = startIdx;
  while (j < lines.length) {
    const raw = lines[j];
    if (!raw.trim() || raw.trim().startsWith('#')) { j++; continue; }
    const ind = (raw.match(/^[ \t]*/) || [''])[0].length;
    if (ind <= parentIndent) break;
    block.push({ raw, trimmed: raw.trim(), indent: ind });
    j++;
  }
  return { block, nextIdx: j };
}

function execPythonStatements(lines, vars, output, inlineBufRef) {
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i].raw ?? lines[i];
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
      const val = Number(evalPythonValue(rhs, vars));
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
      const { block: ifBlock, nextIdx } = collectIndentedBlock(lines.map((l) => l.raw ?? l), i + 1, indent);
      let cursor = nextIdx;
      let ran = false;
      if (evalCondition(ifMatch[1], vars, evalPythonValue)) {
        execPythonStatements(ifBlock, vars, output, inlineBufRef);
        ran = true;
      }
      while (cursor < lines.length) {
        const nextRaw = lines[cursor].raw ?? lines[cursor];
        const nextTrim = String(nextRaw).trim();
        const nextInd = (String(nextRaw).match(/^[ \t]*/) || [''])[0].length;
        if (nextInd !== indent) break;
        const elifM = nextTrim.match(/^elif\s+(.+):$/);
        if (elifM) {
          const b = collectIndentedBlock(lines.map((l) => l.raw ?? l), cursor + 1, indent);
          if (!ran && evalCondition(elifM[1], vars, evalPythonValue)) {
            execPythonStatements(b.block, vars, output, inlineBufRef);
            ran = true;
          }
          cursor = b.nextIdx;
          continue;
        }
        if (/^else\s*:$/.test(nextTrim)) {
          const b = collectIndentedBlock(lines.map((l) => l.raw ?? l), cursor + 1, indent);
          if (!ran) execPythonStatements(b.block, vars, output, inlineBufRef);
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
      const { block, nextIdx } = collectIndentedBlock(lines.map((l) => l.raw ?? l), i + 1, indent);
      const iterable = evalPythonValue(iterExpr, vars);
      if (Array.isArray(iterable) || typeof iterable === 'string') {
        let guard = 0;
        for (const item of iterable) {
          if (++guard > MAX_LOOP_ITERS) {
            output.push('... (loop output capped at 60 iterations)');
            break;
          }
          vars[loopVar] = item;
          execPythonStatements(block, vars, output, inlineBufRef);
        }
      }
      i = nextIdx;
      continue;
    }

    // while cond:
    const whileMatch = trimmed.match(/^while\s+(.+):$/);
    if (whileMatch) {
      const { block, nextIdx } = collectIndentedBlock(lines.map((l) => l.raw ?? l), i + 1, indent);
      let guard = 0;
      while (evalCondition(whileMatch[1], vars, evalPythonValue)) {
        if (++guard > MAX_LOOP_ITERS) {
          output.push('... (while loop capped at 60 iterations)');
          break;
        }
        execPythonStatements(block, vars, output, inlineBufRef);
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
          const kv = String(evalPythonValue(kw[2], vars));
          if (kw[1] === 'sep') sep = kv;
          else end = kv;
        } else {
          vals.push(formatPyVal(evalPythonValue(p, vars)));
        }
      }
      const lineStr = vals.join(sep);
      if (end === '\n') {
        output.push(inlineBufRef.text + lineStr);
        inlineBufRef.text = '';
      } else {
        inlineBufRef.text += lineStr + end;
      }
      i++;
      continue;
    }

    // Simple mutating method call (e.g., nums.append(5))
    if (/^[a-zA-Z_]\w*\.(?:append|pop)\(/.test(trimmed)) {
      evalPythonValue(trimmed, vars);
      i++;
      continue;
    }

    // Variable assignment
    const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=(?!=)\s*(.+)$/);
    if (assignMatch) {
      vars[assignMatch[1]] = evalPythonValue(assignMatch[2], vars);
    }
    i++;
  }
}

function runPython(code) {
  const vars = {};
  const output = [];
  const inlineBufRef = { text: '' };
  const lines = code.replace(/\r\n/g, '\n').split('\n').map((raw) => ({ raw }));
  execPythonStatements(lines, vars, output, inlineBufRef);
  if (inlineBufRef.text) output.push(inlineBufRef.text);
  return output;
}

// ---------------------------------------------------------------------------
// Java JDK Runtime (java.lang.Math, java.util.Arrays, System.out)
// ---------------------------------------------------------------------------

function evalJavaValue(raw, vars) {
  const s = String(raw ?? '').trim();
  const q = unquote(s);
  if (q !== null) return q;
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s in vars) return vars[s];

  const mathCall = s.match(/^Math\.([a-zA-Z]+)\((.+)\)$/);
  if (mathCall) {
    const fn = mathCall[1];
    const args = splitTopLevelArgs(mathCall[2]).map((a) => Number(evalJavaValue(a, vars)));
    if (fn === 'sqrt') return Math.sqrt(args[0]);
    if (fn === 'pow') return Math.pow(args[0], args[1]);
    if (fn === 'abs') return Math.abs(args[0]);
    if (fn === 'max') return Math.max(args[0], args[1]);
    if (fn === 'min') return Math.min(args[0], args[1]);
    if (fn === 'round') return Math.round(args[0]);
    if (fn === 'floor') return Math.floor(args[0]);
    if (fn === 'ceil') return Math.ceil(args[0]);
  }

  const mathVal = safeEvalArithmetic(s, vars);
  if (mathVal !== null) return mathVal;
  return s;
}

function evalJavaConcat(expr, vars) {
  const parts = splitTopLevelArgs(expr, '+');
  if (parts.length === 1) return String(evalJavaValue(parts[0], vars));
  return parts.map((p) => String(evalJavaValue(p, vars))).join('');
}

function runJava(code) {
  const vars = {};
  const output = [];
  let inlineBuf = '';
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  const execLine = (trimmed) => {
    const varMatch = trimmed.match(/^(?:String|int|double|float|long|boolean|char)\s+([a-zA-Z_]\w*)\s*=\s*(.+?);$/);
    if (varMatch) { vars[varMatch[1]] = evalJavaValue(varMatch[2], vars); return; }

    const incMatch = trimmed.match(/^([a-zA-Z_]\w*)(\+\+|--);$/);
    if (incMatch) { vars[incMatch[1]] = Number(vars[incMatch[1]] ?? 0) + (incMatch[2] === '++' ? 1 : -1); return; }

    const augMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=)\s*(.+?);$/);
    if (augMatch) {
      const val = Number(evalJavaValue(augMatch[3], vars));
      const cur = Number(vars[augMatch[1]] ?? 0);
      vars[augMatch[1]] = augMatch[2] === '+=' ? cur + val : augMatch[2] === '-=' ? cur - val : cur * val;
      return;
    }

    const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=(?!=)\s*(.+?);$/);
    if (assignMatch) { vars[assignMatch[1]] = evalJavaValue(assignMatch[2], vars); return; }

    const printlnM = trimmed.match(/^System\.out\.println\((.*)\);?$/);
    if (printlnM) { output.push(inlineBuf + evalJavaConcat(printlnM[1], vars)); inlineBuf = ''; return; }

    const printM = trimmed.match(/^System\.out\.print\((.*)\);?$/);
    if (printM) { inlineBuf += evalJavaConcat(printM[1], vars); return; }

    const printfM = trimmed.match(/^System\.out\.printf\((.*)\);?$/);
    if (printfM) { inlineBuf += formatCPrintf(printfM[1], vars, false); if (printfM[1].includes('\\n')) { output.push(inlineBuf.replace(/\n$/, '')); inlineBuf = ''; } }
  };

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('import ')) { i++; continue; }

    const forMatch = trimmed.match(/^for\s*\(\s*int\s+([a-zA-Z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=|<|>=|>)\s*(-?\d+)\s*;\s*\1(\+\+|--|\+=\d+)\s*\)\s*\{?$/);
    if (forMatch) {
      const [, loopVar, startStr, op, endStr, stepStr] = forMatch;
      const start = Number(startStr);
      const end = Number(endStr);
      const step = stepStr === '++' ? 1 : stepStr === '--' ? -1 : Number(stepStr.slice(2));
      const body = [];
      let j = i + 1;
      while (j < lines.length && !lines[j].trim().startsWith('}')) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      let guard = 0;
      const check = (v) => (op === '<=' ? v <= end : op === '<' ? v < end : op === '>=' ? v >= end : v > end);
      for (let v = start; check(v); v += step) {
        if (++guard > MAX_LOOP_ITERS) { output.push('... (loop output capped at 60 lines)'); break; }
        vars[loopVar] = v;
        for (const bl of body) execLine(bl);
      }
      i = j + 1;
      continue;
    }

    const ifMatch = trimmed.match(/^if\s*\(([^)]+)\)\s*\{?$/);
    if (ifMatch) {
      const body = [];
      let j = i + 1;
      while (j < lines.length && !lines[j].trim().startsWith('}')) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      if (evalCondition(ifMatch[1], vars, evalJavaValue)) {
        for (const bl of body) execLine(bl);
      }
      i = j + 1;
      continue;
    }

    execLine(trimmed);
    i++;
  }
  if (inlineBuf) output.push(inlineBuf);
  return output;
}

// ---------------------------------------------------------------------------
// C Runtime (stdio.h, stdlib.h, math.h, string.h)
// ---------------------------------------------------------------------------

function evalCValue(raw, vars) {
  const s = String(raw ?? '').trim();
  const q = unquote(s);
  if (q !== null) return q;

  const fnMatch = s.match(/^(?:std::)?([a-zA-Z_]\w*)\((.+)\)$/);
  if (fnMatch) {
    const fn = fnMatch[1];
    const args = splitTopLevelArgs(fnMatch[2]).map((a) => evalCValue(a, vars));
    if (fn === 'sqrt') return Math.sqrt(Number(args[0]));
    if (fn === 'pow') return Math.pow(Number(args[0]), Number(args[1]));
    if (fn === 'fabs' || fn === 'abs') return Math.abs(Number(args[0]));
    if (fn === 'ceil') return Math.ceil(Number(args[0]));
    if (fn === 'floor') return Math.floor(Number(args[0]));
    if (fn === 'sin') return Math.sin(Number(args[0]));
    if (fn === 'cos') return Math.cos(Number(args[0]));
    if (fn === 'strlen') return String(args[0]).length;
    if (fn === 'strcmp') return String(args[0]).localeCompare(String(args[1]));
    if (fn === 'atoi') return parseInt(String(args[0]), 10) || 0;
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
    return vars[arrM[1]][Number(evalCValue(arrM[2], vars))];
  }

  if (s in vars) return vars[s];
  const math = safeEvalArithmetic(s, vars);
  if (math !== null) return math;
  return s;
}

function formatCPrintf(argStr, vars, stripTrailingNl = true) {
  const args = splitTopLevelArgs(argStr, ',');
  if (!args.length) return '';
  let fmt = unquote(args[0]) ?? args[0];
  let idx = 1;
  fmt = fmt.replace(/%(\.\d+)?(ld|lu|[diufcsx])/g, (token) => {
    const raw = args[idx++];
    if (raw === undefined) return token;
    const val = evalCValue(raw, vars);
    if (token.endsWith('f') && typeof val === 'number') {
      const decMatch = token.match(/\.(\d+)/);
      return val.toFixed(decMatch ? Number(decMatch[1]) : 2);
    }
    if (token.endsWith('x') && typeof val === 'number') {
      return Math.floor(val).toString(16);
    }
    return String(val);
  });
  const unescaped = fmt.replace(/%%/g, '%');
  return stripTrailingNl ? unescaped.replace(/\n$/, '') : unescaped;
}

function runC(code) {
  const vars = {};
  const output = [];
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  const execLine = (trimmed) => {
    const arrInit = trimmed.match(/^(?:int|float|double|long)\s+([a-zA-Z_]\w*)\s*\[\s*\d*\s*\]\s*=\s*\{([^}]+)\}\s*;$/);
    if (arrInit) {
      vars[arrInit[1]] = splitTopLevelArgs(arrInit[2]).map((a) => evalCValue(a, vars));
      return;
    }
    const varMatch = trimmed.match(/^(?:int|float|double|long|char\s*\*?)\s+([a-zA-Z_]\w*)\s*=\s*(.+?);$/);
    if (varMatch) { vars[varMatch[1]] = evalCValue(varMatch[2], vars); return; }

    const incM = trimmed.match(/^([a-zA-Z_]\w*)(\+\+|--);$/);
    if (incM) { vars[incM[1]] = Number(vars[incM[1]] ?? 0) + (incM[2] === '++' ? 1 : -1); return; }

    const augM = trimmed.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=)\s*(.+?);$/);
    if (augM) {
      const val = Number(evalCValue(augM[3], vars));
      const cur = Number(vars[augM[1]] ?? 0);
      vars[augM[1]] = augM[2] === '+=' ? cur + val : augM[2] === '-=' ? cur - val : cur * val;
      return;
    }

    const putsM = trimmed.match(/^puts\((.*)\);?$/);
    if (putsM) { output.push(String(evalCValue(putsM[1], vars))); return; }

    const printM = trimmed.match(/^printf\((.*)\);?$/);
    if (printM) output.push(formatCPrintf(printM[1], vars));
  };

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#include')) { i++; continue; }

    const forMatch = trimmed.match(/^for\s*\(\s*int\s+([a-zA-Z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=|<|>=|>)\s*(-?\d+)\s*;\s*\1(\+\+|--)\s*\)\s*\{?$/);
    if (forMatch) {
      const [, loopVar, startStr, op, endStr, stepStr] = forMatch;
      const start = Number(startStr);
      const end = Number(endStr);
      const step = stepStr === '++' ? 1 : -1;
      const body = [];
      let j = i + 1;
      while (j < lines.length && !lines[j].trim().startsWith('}')) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      let guard = 0;
      const check = (v) => (op === '<=' ? v <= end : op === '<' ? v < end : op === '>=' ? v >= end : v > end);
      for (let v = start; check(v); v += step) {
        if (++guard > MAX_LOOP_ITERS) { output.push('... (loop output capped at 60 lines)'); break; }
        vars[loopVar] = v;
        for (const bl of body) execLine(bl);
      }
      i = j + 1;
      continue;
    }

    execLine(trimmed);
    i++;
  }
  return output;
}

// ---------------------------------------------------------------------------
// C++ Runtime (iostream, cmath, string, vector, algorithm)
// ---------------------------------------------------------------------------

function evalCppStream(expr, vars) {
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
    if (!token || token === 'endl' || token === 'std::endl') continue;
    out += String(evalCValue(token, vars));
  }
  return out.replace(/\n$/, '');
}

function runCpp(code) {
  const vars = {};
  const output = [];
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  const execLine = (trimmed) => {
    const vecInit = trimmed.match(/^(?:std::)?vector<[^>]+>\s+([a-zA-Z_]\w*)\s*=\s*\{([^}]*)\}\s*;$/);
    if (vecInit) {
      vars[vecInit[1]] = vecInit[2].trim() ? splitTopLevelArgs(vecInit[2]).map((a) => evalCValue(a, vars)) : [];
      return;
    }
    const pushM = trimmed.match(/^([a-zA-Z_]\w*)\.push_back\((.+)\);$/);
    if (pushM && Array.isArray(vars[pushM[1]])) {
      vars[pushM[1]].push(evalCValue(pushM[2], vars));
      return;
    }
    const sortM = trimmed.match(/^(?:std::)?sort\(\s*([a-zA-Z_]\w*)\.begin\(\)\s*,\s*\1\.end\(\)\s*\);$/);
    if (sortM && Array.isArray(vars[sortM[1]])) {
      vars[sortM[1]].sort((a, b) => Number(a) - Number(b));
      return;
    }
    const revM = trimmed.match(/^(?:std::)?reverse\(\s*([a-zA-Z_]\w*)\.begin\(\)\s*,\s*\1\.end\(\)\s*\);$/);
    if (revM && Array.isArray(vars[revM[1]])) {
      vars[revM[1]].reverse();
      return;
    }
    const varMatch = trimmed.match(/^(?:std::)?(?:string|int|float|double|long|bool|char|auto)\s+([a-zA-Z_]\w*)\s*=\s*(.+?);$/);
    if (varMatch) {
      const val = evalCValue(varMatch[2], vars);
      vars[varMatch[1]] = val === 'true' ? 1 : val === 'false' ? 0 : val;
      return;
    }
    const augM = trimmed.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=)\s*(.+?);$/);
    if (augM) {
      const val = Number(evalCValue(augM[3], vars));
      const cur = Number(vars[augM[1]] ?? 0);
      vars[augM[1]] = augM[2] === '+=' ? cur + val : augM[2] === '-=' ? cur - val : cur * val;
      return;
    }
    const coutM = trimmed.match(/^(?:std::)?cout\s*<<\s*(.+?);?$/);
    if (coutM) output.push(evalCppStream(coutM[1], vars));
  };

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#include') || trimmed.startsWith('using namespace')) {
      i++;
      continue;
    }

    const rangeFor = trimmed.match(/^for\s*\(\s*(?:const\s+)?(?:auto|int|double|float|std::string|string)\s*&?\s*([a-zA-Z_]\w*)\s*:\s*([a-zA-Z_]\w*)\s*\)\s*\{?$/);
    if (rangeFor && Array.isArray(vars[rangeFor[2]])) {
      const [, itemVar, vecName] = rangeFor;
      const body = [];
      let j = i + 1;
      while (j < lines.length && !lines[j].trim().startsWith('}')) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      for (const item of vars[vecName]) {
        vars[itemVar] = item;
        for (const bl of body) execLine(bl);
      }
      i = j + 1;
      continue;
    }

    const forMatch = trimmed.match(/^for\s*\(\s*int\s+([a-zA-Z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=|<|>=|>)\s*(-?\d+)\s*;\s*\1(\+\+|--)\s*\)\s*\{?$/);
    if (forMatch) {
      const [, loopVar, startStr, op, endStr, stepStr] = forMatch;
      const start = Number(startStr);
      const end = Number(endStr);
      const step = stepStr === '++' ? 1 : -1;
      const body = [];
      let j = i + 1;
      while (j < lines.length && !lines[j].trim().startsWith('}')) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      let guard = 0;
      const check = (v) => (op === '<=' ? v <= end : op === '<' ? v < end : op === '>=' ? v >= end : v > end);
      for (let v = start; check(v); v += step) {
        if (++guard > MAX_LOOP_ITERS) { output.push('... (loop output capped at 60 lines)'); break; }
        vars[loopVar] = v;
        for (const bl of body) execLine(bl);
      }
      i = j + 1;
      continue;
    }

    execLine(trimmed);
    i++;
  }
  return output;
}

export function simulateCode(languageId, code) {
  const start = performance.now();
  const validation = validateCodeStrict(languageId, code);
  if (!validation.ok) {
    const elapsedMs = Math.max(1, Math.round(performance.now() - start));
    return {
      ok: false,
      elapsedMs,
      output: '',
      error: validation.error,
    };
  }

  let lines = [];
  if (languageId === 'python') lines = runPython(code);
  else if (languageId === 'java') lines = runJava(code);
  else if (languageId === 'c') lines = runC(code);
  else if (languageId === 'cpp') lines = runCpp(code);
  const elapsedMs = Math.max(1, Math.round(performance.now() - start));

  if (lines.length === 0) {
    return {
      ok: true,
      elapsedMs,
      error: null,
      output: '(No printable output detected — try using print(), System.out.println(), printf(), or cout <<.)',
    };
  }

  return {
    ok: true,
    elapsedMs,
    error: null,
    output: lines.join('\n'),
  };
}
