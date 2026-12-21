// Strict client-side simulator for Python, Java, C, and C++ snippets.
// Runs validateCodeStrict() first — never auto-corrects typos or silently runs buggy code.
import { validateCodeStrict } from './strictValidator.js';

function safeEvalArithmetic(expr, vars) {
  let replaced = expr.trim();
  // Replace known variable names with numeric values (word-boundary safe)
  const keys = Object.keys(vars).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (typeof vars[key] === 'number') {
      const re = new RegExp(`\\b${key}\\b`, 'g');
      replaced = replaced.replace(re, String(vars[key]));
    }
  }
  // Only allow safe arithmetic characters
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

function unquote(str) {
  const s = str.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).replace(/\\n/g, '\n');
  }
  return null;
}

function splitTopLevelArgs(argStr, sep = ',') {
  const parts = [];
  let current = '';
  let quote = null;
  let depth = 0;
  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (quote) {
      current += ch;
      if (ch === quote && argStr[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '(') {
      depth++;
      current += ch;
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (ch === sep && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function evalPythonValue(raw, vars) {
  const s = raw.trim();
  if (s.startsWith('f"') && s.endsWith('"') || s.startsWith("f'") && s.endsWith("'")) {
    const inner = s.slice(2, -1);
    return inner.replace(/\{([^}]+)\}/g, (_, expr) => {
      const k = expr.trim();
      if (k in vars) return String(vars[k]);
      const mathVal = safeEvalArithmetic(k, vars);
      return mathVal !== null ? String(mathVal) : expr;
    });
  }
  const q = unquote(s);
  if (q !== null) return q;
  if (s in vars) return vars[s];
  const mathVal = safeEvalArithmetic(s, vars);
  if (mathVal !== null) return mathVal;
  return s;
}

function runPython(code) {
  const vars = {};
  const output = [];
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      i++;
      continue;
    }

    const forRangeMatch = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\(([^)]+)\)\s*:$/);
    if (forRangeMatch) {
      const loopVar = forRangeMatch[1];
      const args = forRangeMatch[2].split(',').map((a) => safeEvalArithmetic(a, vars) ?? Number(a.trim()));
      let start = 0;
      let end = 0;
      let step = 1;
      if (args.length === 1) end = args[0];
      else if (args.length >= 2) {
        start = args[0];
        end = args[1];
        if (args.length >= 3) step = args[2] || 1;
      }
      const body = [];
      let j = i + 1;
      while (j < lines.length && (lines[j].startsWith('  ') || lines[j].startsWith('\t') || !lines[j].trim())) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      let guard = 0;
      for (let v = start; step > 0 ? v < end : v > end; v += step) {
        if (++guard > 30) {
          output.push('... (loop output capped at 30 lines)');
          break;
        }
        vars[loopVar] = v;
        for (const bl of body) {
          const pm = bl.match(/^print\((.*)\)$/);
          if (pm) {
            const parts = splitTopLevelArgs(pm[1]).map((p) => String(evalPythonValue(p, vars)));
            output.push(parts.join(' '));
          }
        }
      }
      i = j;
      continue;
    }

    const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
    if (assignMatch && !trimmed.startsWith('print(')) {
      vars[assignMatch[1]] = evalPythonValue(assignMatch[2], vars);
      i++;
      continue;
    }

    const printMatch = trimmed.match(/^print\((.*)\)$/);
    if (printMatch) {
      const parts = splitTopLevelArgs(printMatch[1]).map((p) => String(evalPythonValue(p, vars)));
      output.push(parts.join(' '));
    }
    i++;
  }

  return output;
}

function evalJavaConcat(expr, vars) {
  const parts = splitTopLevelArgs(expr, '+');
  return parts
    .map((p) => {
      const q = unquote(p);
      if (q !== null) return q;
      if (p in vars) return String(vars[p]);
      const math = safeEvalArithmetic(p, vars);
      if (math !== null) return String(math);
      return p;
    })
    .join('');
}

function runJava(code) {
  const vars = {};
  const output = [];
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('//')) {
      i++;
      continue;
    }

    const varMatch = trimmed.match(/^(?:String|int|double|float|boolean|char)\s+([a-zA-Z_]\w*)\s*=\s*(.+?);$/);
    if (varMatch) {
      const [, name, raw] = varMatch;
      const q = unquote(raw);
      if (q !== null) vars[name] = q;
      else if (raw === 'true' || raw === 'false') vars[name] = raw;
      else {
        const num = safeEvalArithmetic(raw, vars);
        vars[name] = num !== null ? num : raw;
      }
      i++;
      continue;
    }

    const forMatch = trimmed.match(/^for\s*\(\s*int\s+([a-zA-Z_]\w*)\s*=\s*(\d+)\s*;\s*\1\s*(<=|<)\s*(\d+)\s*;\s*\1\+\+\s*\)\s*\{?$/);
    if (forMatch) {
      const [, loopVar, startStr, op, endStr] = forMatch;
      const start = Number(startStr);
      const end = Number(endStr);
      const body = [];
      let j = i + 1;
      while (j < lines.length && !lines[j].trim().startsWith('}')) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      let guard = 0;
      for (let v = start; op === '<=' ? v <= end : v < end; v++) {
        if (++guard > 30) {
          output.push('... (loop output capped at 30 lines)');
          break;
        }
        vars[loopVar] = v;
        for (const bl of body) {
          const pm = bl.match(/^System\.out\.println\((.*)\);?$/);
          if (pm) output.push(evalJavaConcat(pm[1], vars));
        }
      }
      i = j + 1;
      continue;
    }

    const printMatch = trimmed.match(/^System\.out\.println\((.*)\);?$/);
    if (printMatch) {
      output.push(evalJavaConcat(printMatch[1], vars));
    }
    i++;
  }

  return output;
}

function formatCPrintf(argStr, vars) {
  const args = splitTopLevelArgs(argStr, ',');
  if (!args.length) return '';
  let fmt = unquote(args[0]) ?? args[0];
  let idx = 1;
  fmt = fmt.replace(/%(\.\d+)?[dfs]/g, (token) => {
    const raw = args[idx++];
    if (raw === undefined) return token;
    const val = raw in vars ? vars[raw] : safeEvalArithmetic(raw, vars) ?? unquote(raw) ?? raw;
    if (token.endsWith('f') && typeof val === 'number') {
      const decMatch = token.match(/\.(\d+)/);
      return val.toFixed(decMatch ? Number(decMatch[1]) : 2);
    }
    return String(val);
  });
  return fmt.replace(/%%/g, '%').replace(/\n$/, '');
}

function runC(code) {
  const vars = {};
  const output = [];
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#include')) {
      i++;
      continue;
    }

    const varMatch = trimmed.match(/^(?:int|float|double|long)\s+([a-zA-Z_]\w*)\s*=\s*(.+?);$/);
    if (varMatch) {
      const [, name, raw] = varMatch;
      const num = safeEvalArithmetic(raw, vars);
      vars[name] = num !== null ? num : raw;
      i++;
      continue;
    }

    const forMatch = trimmed.match(/^for\s*\(\s*int\s+([a-zA-Z_]\w*)\s*=\s*(\d+)\s*;\s*\1\s*(<=|<)\s*(\d+)\s*;\s*\1\+\+\s*\)\s*\{?$/);
    if (forMatch) {
      const [, loopVar, startStr, op, endStr] = forMatch;
      const start = Number(startStr);
      const end = Number(endStr);
      const body = [];
      let j = i + 1;
      while (j < lines.length && !lines[j].trim().startsWith('}')) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      let guard = 0;
      for (let v = start; op === '<=' ? v <= end : v < end; v++) {
        if (++guard > 30) {
          output.push('... (loop output capped at 30 lines)');
          break;
        }
        vars[loopVar] = v;
        for (const bl of body) {
          const pm = bl.match(/^printf\((.*)\);?$/);
          if (pm) output.push(formatCPrintf(pm[1], vars));
        }
      }
      i = j + 1;
      continue;
    }

    const printMatch = trimmed.match(/^printf\((.*)\);?$/);
    if (printMatch) {
      output.push(formatCPrintf(printMatch[1], vars));
    }
    i++;
  }

  return output;
}

function evalCppStream(expr, vars) {
  // Split properly on "<<" operator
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
    const q = unquote(token);
    if (q !== null) out += q;
    else if (token in vars) out += String(vars[token]);
    else {
      const math = safeEvalArithmetic(token, vars);
      out += math !== null ? String(math) : token;
    }
  }
  return out.replace(/\n$/, '');
}

function runCpp(code) {
  const vars = {};
  const output = [];
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (
      !trimmed ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('#include') ||
      trimmed.startsWith('using namespace')
    ) {
      i++;
      continue;
    }

    const varMatch = trimmed.match(
      /^(?:std::)?(?:string|int|float|double|long|bool|char)\s+([a-zA-Z_]\w*)\s*=\s*(.+?);$/
    );
    if (varMatch) {
      const [, name, raw] = varMatch;
      const q = unquote(raw);
      if (q !== null) vars[name] = q;
      else if (raw === 'true') vars[name] = 1;
      else if (raw === 'false') vars[name] = 0;
      else {
        const num = safeEvalArithmetic(raw, vars);
        vars[name] = num !== null ? num : raw;
      }
      i++;
      continue;
    }

    const forMatch = trimmed.match(
      /^for\s*\(\s*int\s+([a-zA-Z_]\w*)\s*=\s*(\d+)\s*;\s*\1\s*(<=|<)\s*(\d+)\s*;\s*\1\+\+\s*\)\s*\{?$/
    );
    if (forMatch) {
      const [, loopVar, startStr, op, endStr] = forMatch;
      const start = Number(startStr);
      const end = Number(endStr);
      const body = [];
      let j = i + 1;
      while (j < lines.length && !lines[j].trim().startsWith('}')) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      let guard = 0;
      for (let v = start; op === '<=' ? v <= end : v < end; v++) {
        if (++guard > 30) {
          output.push('... (loop output capped at 30 lines)');
          break;
        }
        vars[loopVar] = v;
        for (const bl of body) {
          const cm = bl.match(/^(?:std::)?cout\s*<<\s*(.+?);?$/);
          if (cm) output.push(evalCppStream(cm[1], vars));
        }
      }
      i = j + 1;
      continue;
    }

    const coutMatch = trimmed.match(/^(?:std::)?cout\s*<<\s*(.+?);?$/);
    if (coutMatch) {
      output.push(evalCppStream(coutMatch[1], vars));
    }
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
