// Safe client-side execution tracer & memory visualizer engine for
// C, C++, Java, Python, and JavaScript.
// Records immutable step snapshots for instant Step Back / Step Forward / Play / Scrub:
//   - Variables & labeled memory boxes (with previous values & change flags)
//   - Arrays & 2D matrices (with live index pointer markers and read/write/swap highlights)
//   - Call stack & recursion frames (params, locals, return value)
//   - Auto-detected data structures: Stacks, Queues, Linked Lists, and Binary Trees
//   - Cumulative stdout output per step

import { validateCodeStrict } from './strictValidator.js';

const MAX_STEPS = 220;
const MAX_STACK_DEPTH = 16;
const POINTER_NAMES = new Set([
  'i', 'j', 'k', 'l', 'r', 'left', 'right', 'mid', 'low', 'high',
  'idx', 'index', 'pos', 'ptr', 'top', 'front', 'rear', 'start', 'end', 'minidx', 'min_idx',
]);

function deepClone(val) {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map(deepClone);
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    out[k] = deepClone(v);
  }
  return out;
}

function inferType(val) {
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'float';
  if (typeof val === 'string') return 'str';
  if (Array.isArray(val)) {
    if (val.length > 0 && Array.isArray(val[0])) return 'matrix';
    return 'array';
  }
  if (val && val.__kind === 'node') return 'Node';
  if (val && val.__kind === 'stack') return 'Stack';
  if (val && val.__kind === 'queue') return 'Queue';
  if (val && val.__kind === 'instance') return val.className || 'object';
  return 'obj';
}

function formatVal(val) {
  if (val === undefined) return 'undefined';
  if (val === null) return 'null';
  if (typeof val === 'string') return `"${val}"`;
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (Array.isArray(val)) return `[${val.map(formatVal).join(', ')}]`;
  if (val && val.__kind === 'node') {
    return `Node(${val.val ?? val.data ?? '?'})`;
  }
  if (val && (val.__kind === 'stack' || val.__kind === 'queue')) {
    return `[${val.items.map(formatVal).join(', ')}]`;
  }
  if (val && val.__kind === 'instance') {
    return `${val.className}(${(val.args || []).map(formatVal).join(', ')})`;
  }
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

function splitTopLevel(str, sep = ',') {
  const parts = [];
  let cur = '';
  let quote = null;
  let dParen = 0;
  let dBrack = 0;
  let dBrace = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      cur += ch;
      if (ch === quote && str[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      cur += ch;
    } else if (ch === '(') {
      dParen++;
      cur += ch;
    } else if (ch === ')') {
      dParen = Math.max(0, dParen - 1);
      cur += ch;
    } else if (ch === '[') {
      dBrack++;
      cur += ch;
    } else if (ch === ']') {
      dBrack = Math.max(0, dBrack - 1);
      cur += ch;
    } else if (ch === '{') {
      dBrace++;
      cur += ch;
    } else if (ch === '}') {
      dBrace = Math.max(0, dBrace - 1);
      cur += ch;
    } else if (
      str.slice(i, i + sep.length) === sep &&
      dParen === 0 &&
      dBrack === 0 &&
      dBrace === 0
    ) {
      parts.push(cur.trim());
      cur = '';
      i += sep.length - 1;
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function stripOuterParens(expr) {
  let s = expr.trim();
  while (s.startsWith('(') && s.endsWith(')')) {
    let depth = 0;
    let quote = null;
    let wrapsAll = true;
    for (let i = 0; i < s.length - 1; i++) {
      const ch = s[i];
      if (quote) {
        if (ch === quote && s[i - 1] !== '\\') quote = null;
      } else if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
      } else if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0) {
          wrapsAll = false;
          break;
        }
      }
    }
    if (!wrapsAll) break;
    s = s.slice(1, -1).trim();
  }
  return s;
}

function unquoteString(str) {
  const s = str.trim();
  if (s.length >= 2 && ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")))) {
    // Ensure it's a single quoted literal, not `"a" + "b"`
    const q = s[0];
    for (let i = 1; i < s.length - 1; i++) {
      if (s[i] === '\\') { i++; continue; }
      if (s[i] === q) return null;
    }
    return s.slice(1, -1).replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\'/g, "'");
  }
  return null;
}

// Parse top-level binary operator from right to left (respects quotes/brackets)
function findTopLevelOp(expr, ops) {
  let quote = null;
  let dParen = 0;
  let dBrack = 0;
  let dBrace = 0;
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (quote) {
      if (ch === quote && expr[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === ')') dParen++;
    else if (ch === '(') dParen = Math.max(0, dParen - 1);
    else if (ch === ']') dBrack++;
    else if (ch === '[') dBrack = Math.max(0, dBrack - 1);
    else if (ch === '}') dBrace++;
    else if (ch === '{') dBrace = Math.max(0, dBrace - 1);
    else if (dParen === 0 && dBrack === 0 && dBrace === 0) {
      for (const op of ops) {
        if (i - op.length + 1 >= 0 && expr.slice(i - op.length + 1, i + 1) === op) {
          const idx = i - op.length + 1;
          // Word operators (and / or) need boundaries
          if (/^[a-z]+$/.test(op)) {
            const before = expr[idx - 1] || ' ';
            const after = expr[idx + op.length] || ' ';
            if (/\w/.test(before) || /\w/.test(after)) continue;
          }
          // Skip unary +/-
          if ((op === '+' || op === '-') && idx === 0) continue;
          if ((op === '+' || op === '-')) {
            const prev = expr.slice(0, idx).trim();
            if (!prev || /[+\-*/%(,=<>!&|]/.test(prev[prev.length - 1])) continue;
          }
          // Avoid matching '=' inside '==', '!=', '<=', '>='
          if (op === '<' && (expr[idx + 1] === '=' || expr[idx + 1] === '<')) continue;
          if (op === '>' && (expr[idx + 1] === '=' || expr[idx + 1] === '>')) continue;
          if (op === '==' && (expr[idx - 1] === '=' || expr[idx + 2] === '=' || expr[idx - 1] === '!')) continue;
          if (op === '!=' && expr[idx + 2] === '=') continue;
          return { op, idx };
        }
      }
    }
  }
  return null;
}

function createTracer(lang, code) {
  const normalized = code.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const steps = [];
  const output = [];
  const nodesMap = new Map(); // id -> { id, val, next, left, right }
  let nextNodeId = 1;

  // Global environment + call stack frames
  const globals = {};
  const declaredTypes = {};
  const functions = {}; // name -> { params, bodyLines, startLine, isPython }
  const callStack = [
    {
      fn: lang === 'c' || lang === 'cpp' || lang === 'java' ? 'main()' : '<global>',
      args: {},
      locals: {},
      returnValue: undefined,
      isRoot: true,
    },
  ];
  let prevSnapshotVars = {};
  let prevSnapshotArrays = {};
  let prevStackLen = 1;
  let arrayEvent = null; // { name, indices, op }
  let dsEvent = null; // { name, op }
  let hitLimit = false;
  let hasRecursion = false;

  const currentFrame = () => callStack[callStack.length - 1];

  const getScopeMap = () => {
    const merged = { ...globals };
    for (const fr of callStack) {
      Object.assign(merged, fr.args, fr.locals);
    }
    return merged;
  };

  const getVar = (name) => {
    const fr = currentFrame();
    if (name in fr.locals) return fr.locals[name];
    if (name in fr.args) return fr.args[name];
    if (name in globals) return globals[name];
    return undefined;
  };

  const setVar = (name, val, explicitType = null, forceLocal = false) => {
    const fr = currentFrame();
    if (explicitType) declaredTypes[name] = explicitType;
    if (forceLocal || !fr.isRoot || name in fr.locals || name in fr.args) {
      if (name in fr.args && !forceLocal) fr.args[name] = val;
      else fr.locals[name] = val;
    } else {
      globals[name] = val;
    }
  };

  const detectLinkedList = (scopeVars) => {
    const lists = [];
    const seenRoots = new Set();
    // 1. Detect Node objects linked via .next
    const candidateKeys = Object.keys(scopeVars).filter(
      (k) => scopeVars[k] && scopeVars[k].__kind === 'node' && scopeVars[k].next !== undefined
    );
    // Prefer root/head named pointers first
    const ordered = [
      ...candidateKeys.filter((k) => /^(head|root|list|start|curr|node1|n1)/i.test(k)),
      ...candidateKeys.filter((k) => !/^(head|root|list|start|curr|node1|n1)/i.test(k)),
    ];
    for (const key of ordered) {
      const startNode = scopeVars[key];
      if (!startNode || startNode.__kind !== 'node') continue;
      if (seenRoots.has(startNode.id)) continue;
      // Only treat as linked list if it doesn't have left/right tree pointers
      if (startNode.left !== undefined || startNode.right !== undefined) continue;
      const chain = [];
      const visited = new Set();
      let cur = startNode;
      while (cur && !visited.has(cur.id) && chain.length < 10) {
        visited.add(cur.id);
        seenRoots.add(cur.id);
        chain.push({ id: cur.id, val: cur.val });
        cur = cur.next ? nodesMap.get(cur.next) || null : null;
      }
      if (chain.length > 0) {
        lists.push({
          kind: 'linkedlist',
          name: key,
          nodes: chain,
          op: dsEvent?.name === key ? dsEvent.op : null,
        });
      }
    }
    return lists;
  };

  const detectTrees = (scopeVars) => {
    const trees = [];
    const seen = new Set();
    for (const [key, val] of Object.entries(scopeVars)) {
      if (!val || val.__kind !== 'node') continue;
      if (val.left === undefined && val.right === undefined) continue;
      if (seen.has(val.id)) continue;
      // Only pick top-level root nodes
      const isChild = Array.from(nodesMap.values()).some(
        (n) => n.left === val.id || n.right === val.id
      );
      if (isChild && !/^root$/i.test(key)) continue;
      const build = (node, depth = 0) => {
        if (!node || depth > 4 || seen.has(node.id)) return null;
        seen.add(node.id);
        return {
          id: node.id,
          val: node.val,
          left: node.left ? build(nodesMap.get(node.left), depth + 1) : null,
          right: node.right ? build(nodesMap.get(node.right), depth + 1) : null,
        };
      };
      const root = build(val);
      if (root) {
        trees.push({
          kind: 'tree',
          name: key,
          root,
          op: dsEvent?.name === key ? dsEvent.op : null,
        });
      }
    }
    return trees;
  };

  const recordStep = (line, action, kind = 'assign', event = null) => {
    if (steps.length >= MAX_STEPS) {
      hitLimit = true;
      return;
    }

    const scopeVars = getScopeMap();
    const varsSnap = {};
    const arraysSnap = [];
    const dsSnap = [];
    const mutatedVars = [];

    // Gather live integer pointer values for array markers
    const pointerValues = {};
    for (const [k, v] of Object.entries(scopeVars)) {
      if (typeof v === 'number' && Number.isInteger(v) && POINTER_NAMES.has(k.toLowerCase())) {
        pointerValues[k] = v;
      }
    }

    for (const [name, val] of Object.entries(scopeVars)) {
      if (val && val.__kind === 'stack') {
        dsSnap.push({
          kind: 'stack',
          name,
          items: val.items.map((x) => deepClone(x)),
          op: dsEvent?.name === name ? dsEvent.op : null,
        });
        continue;
      }
      if (val && val.__kind === 'queue') {
        dsSnap.push({
          kind: 'queue',
          name,
          items: val.items.map((x) => deepClone(x)),
          op: dsEvent?.name === name ? dsEvent.op : null,
        });
        continue;
      }
      if (val && val.__kind === 'node') {
        continue; // visualized in linkedlist/tree section
      }
      if (Array.isArray(val)) {
        const lower = name.toLowerCase();
        // Auto-detect stack or queue naming convention on arrays/lists
        if (/^(stack|stk|st\d*)$/.test(lower)) {
          dsSnap.push({
            kind: 'stack',
            name,
            items: val.map((x) => deepClone(x)),
            op: dsEvent?.name === name ? dsEvent.op : null,
          });
        } else if (/^(queue|que|q\d*)$/.test(lower)) {
          dsSnap.push({
            kind: 'queue',
            name,
            items: val.map((x) => deepClone(x)),
            op: dsEvent?.name === name ? dsEvent.op : null,
          });
        }
        const isMatrix = val.length > 0 && Array.isArray(val[0]);
        const ptrs = {};
        if (isMatrix) {
          if ('i' in pointerValues) ptrs.i = pointerValues.i;
          if ('j' in pointerValues) ptrs.j = pointerValues.j;
          if ('r' in pointerValues) ptrs.r = pointerValues.r;
          if ('c' in pointerValues) ptrs.c = pointerValues.c;
        } else {
          for (const [pk, pv] of Object.entries(pointerValues)) {
            if (pv >= 0 && pv < Math.max(val.length, 1)) ptrs[pk] = pv;
          }
        }
        const prevArr = prevSnapshotArrays[name];
        const changedCells = {};
        const isNewArray = prevArr === undefined;
        if (Array.isArray(prevArr)) {
          if (isMatrix) {
            val.forEach((row, rIdx) => {
              row.forEach((cell, cIdx) => {
                const oldCell = prevArr[rIdx]?.[cIdx];
                if (oldCell !== undefined && formatVal(oldCell) !== formatVal(cell)) {
                  changedCells[`${rIdx},${cIdx}`] = formatVal(oldCell);
                }
              });
            });
          } else {
            val.forEach((cell, idx) => {
              const oldCell = prevArr[idx];
              if (oldCell !== undefined && formatVal(oldCell) !== formatVal(cell)) {
                changedCells[idx] = formatVal(oldCell);
              }
            });
          }
        }
        arraysSnap.push({
          name,
          values: deepClone(val),
          isMatrix,
          isNew: isNewArray,
          changedCells,
          pointers: ptrs,
          activeIndices: arrayEvent?.name === name ? arrayEvent.indices : [],
          op: arrayEvent?.name === name ? arrayEvent.op : (isNewArray ? 'init' : null),
        });
        continue;
      }

      const prev = prevSnapshotVars[name];
      const formatted = formatVal(val);
      const isNew = prev === undefined;
      const changed = !isNew && prev !== formatted;
      if (isNew || changed) mutatedVars.push(name);
      varsSnap[name] = {
        name,
        value: formatted,
        prevValue: changed ? prev : null,
        type: declaredTypes[name] || inferType(val),
        isNew,
        changed,
        scope: currentFrame().isRoot ? 'global' : currentFrame().fn,
      };
    }

    // Linked lists & binary trees
    dsSnap.push(...detectLinkedList(scopeVars));
    dsSnap.push(...detectTrees(scopeVars));

    const newPrevVars = {};
    for (const [k, v] of Object.entries(varsSnap)) newPrevVars[k] = v.value;
    prevSnapshotVars = newPrevVars;

    const newPrevArrays = {};
    for (const arr of arraysSnap) newPrevArrays[arr.name] = deepClone(arr.values);
    prevSnapshotArrays = newPrevArrays;

    const stackAction =
      event === 'PUSH FRAME' || callStack.length > prevStackLen
        ? 'push'
        : event === 'POP FRAME'
          ? 'pop'
          : null;
    prevStackLen = callStack.length;

    const stackSnap = callStack.map((fr, idx) => ({
      fn: fr.fn,
      args: Object.fromEntries(Object.entries(fr.args).map(([k, v]) => [k, formatVal(v)])),
      locals: Object.fromEntries(
        Object.entries(fr.locals)
          .filter(([, v]) => !Array.isArray(v) && !(v && v.__kind))
          .map(([k, v]) => [k, formatVal(v)])
      ),
      returnValue: fr.returnValue !== undefined ? formatVal(fr.returnValue) : null,
      active: idx === callStack.length - 1,
    }));

    steps.push({
      step: steps.length,
      line: Math.max(1, Math.min(line, lines.length)),
      action,
      kind,
      event,
      mutatedVars,
      stackAction,
      vars: varsSnap,
      arrays: arraysSnap,
      stack: stackSnap,
      dataStructures: dsSnap,
      output: [...output],
    });

    arrayEvent = null;
    dsEvent = null;
  };

  // Safe recursive-descent expression evaluator
  const evalExpr = (rawExpr, lineNum) => {
    if (rawExpr === undefined || rawExpr === null) return undefined;
    let s = stripOuterParens(String(rawExpr).trim());
    if (!s) return undefined;

    // Literals
    if (s === 'true' || s === 'True') return true;
    if (s === 'false' || s === 'False') return false;
    if (s === 'null' || s === 'None' || s === 'nullptr' || s === 'NULL') return null;
    if (s === 'undefined') return undefined;
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);

    // Python f-string
    if (lang === 'python' && ((s.startsWith('f"') && s.endsWith('"')) || (s.startsWith("f'") && s.endsWith("'")))) {
      return s.slice(2, -1).replace(/\{([^}]+)\}/g, (_, inner) => {
        const v = evalExpr(inner, lineNum);
        return v === undefined || v === null ? '' : String(v);
      });
    }
    // JS template literal
    if (lang === 'javascript' && s.startsWith('`') && s.endsWith('`')) {
      return s.slice(1, -1).replace(/\$\{([^}]+)\}/g, (_, inner) => {
        const v = evalExpr(inner, lineNum);
        return v === undefined || v === null ? '' : String(v);
      });
    }

    const q = unquoteString(s);
    if (q !== null) return q;

    // Array / list literal `[1, 2, 3]` or `{1, 2, 3}` (for C/C++/Java init)
    if ((s.startsWith('[') && s.endsWith(']')) || (s.startsWith('{') && s.endsWith('}') && lang !== 'javascript')) {
      const inner = s.slice(1, -1).trim();
      if (!inner) return [];
      return splitTopLevel(inner, ',').map((item) => evalExpr(item, lineNum));
    }

    // Constructor calls: new Node(val), new TreeNode(val), Node(val), new Stack(), new Queue()
    const nodeCtor = s.match(/^(?:new\s+)?(?:List)?(?:Tree)?Node\s*\((.*)\)$/);
    if (nodeCtor) {
      const args = nodeCtor[1].trim() ? splitTopLevel(nodeCtor[1], ',').map((a) => evalExpr(a, lineNum)) : [];
      const isTree = /TreeNode/.test(s);
      const node = {
        __kind: 'node',
        id: nextNodeId++,
        val: args[0] ?? 0,
        ...(isTree ? { left: null, right: null } : { next: null }),
      };
      if (isTree && args.length >= 2 && args[1]?.__kind === 'node') node.left = args[1].id;
      if (isTree && args.length >= 3 && args[2]?.__kind === 'node') node.right = args[2].id;
      nodesMap.set(node.id, node);
      return node;
    }

    if (/^(?:new\s+)?Stack\s*(?:<[^>]*>)?\s*\(\s*\)$/.test(s)) {
      return { __kind: 'stack', items: [] };
    }
    if (/^(?:new\s+)?(?:Queue|LinkedList|ArrayDeque)\s*(?:<[^>]*>)?\s*\(\s*\)$/.test(s)) {
      return { __kind: 'queue', items: [] };
    }
    if (/^(?:new\s+)?(?:ArrayList|Vector|vector)\s*(?:<[^>]*>)?\s*\(\s*\)$/.test(s)) {
      return [];
    }
    const genericCtor = s.match(/^new\s+([A-Z]\w*)(?:<[^>]*>)?\s*\((.*)\)$/);
    if (genericCtor) {
      const className = genericCtor[1];
      const args = genericCtor[2].trim()
        ? splitTopLevel(genericCtor[2], ',').map((a) => evalExpr(a, lineNum))
        : [];
      return { __kind: 'instance', className, args };
    }

    // Logical OR
    const orOp = findTopLevelOp(s, ['||', 'or']);
    if (orOp) {
      return Boolean(evalExpr(s.slice(0, orOp.idx), lineNum)) || Boolean(evalExpr(s.slice(orOp.idx + orOp.op.length), lineNum));
    }
    // Logical AND
    const andOp = findTopLevelOp(s, ['&&', 'and']);
    if (andOp) {
      return Boolean(evalExpr(s.slice(0, andOp.idx), lineNum)) && Boolean(evalExpr(s.slice(andOp.idx + andOp.op.length), lineNum));
    }
    // Equality & relational
    const cmpOp = findTopLevelOp(s, ['===', '!==', '==', '!=', '<=', '>=', '<', '>']);
    if (cmpOp) {
      const l = evalExpr(s.slice(0, cmpOp.idx), lineNum);
      const r = evalExpr(s.slice(cmpOp.idx + cmpOp.op.length), lineNum);
      if (cmpOp.op === '===' || cmpOp.op === '==') return l === r || (typeof l === 'number' && typeof r === 'number' && l === r);
      if (cmpOp.op === '!==' || cmpOp.op === '!=') return l !== r;
      if (cmpOp.op === '<') return l < r;
      if (cmpOp.op === '<=') return l <= r;
      if (cmpOp.op === '>') return l > r;
      if (cmpOp.op === '>=') return l >= r;
    }
    // Additive
    const addOp = findTopLevelOp(s, ['+', '-']);
    if (addOp) {
      const l = evalExpr(s.slice(0, addOp.idx), lineNum);
      const r = evalExpr(s.slice(0, addOp.idx + addOp.op.length).length ? s.slice(addOp.idx + addOp.op.length) : '', lineNum);
      if (addOp.op === '+') {
        if (typeof l === 'string' || typeof r === 'string') return `${l ?? ''}${r ?? ''}`;
        return Number(l) + Number(r);
      }
      return Number(l) - Number(r);
    }
    // Multiplicative
    const mulOp = findTopLevelOp(s, ['//', '*', '/', '%']);
    if (mulOp) {
      const l = Number(evalExpr(s.slice(0, mulOp.idx), lineNum));
      const r = Number(evalExpr(s.slice(mulOp.idx + mulOp.op.length), lineNum));
      if (mulOp.op === '*') return l * r;
      if (mulOp.op === '//') return r !== 0 ? Math.floor(l / r) : 0;
      if (mulOp.op === '/') {
        if (r === 0) return 0;
        return lang === 'c' || lang === 'cpp' || lang === 'java'
          ? (Number.isInteger(l) && Number.isInteger(r) ? Math.trunc(l / r) : Number((l / r).toFixed(2)))
          : Number((l / r).toFixed(4));
      }
      if (mulOp.op === '%') return r !== 0 ? l % r : 0;
    }

    // Unary operators
    if (s.startsWith('!') && !s.startsWith('!=')) return !evalExpr(s.slice(1), lineNum);
    if (s.startsWith('not ')) return !evalExpr(s.slice(4), lineNum);
    if (s.startsWith('-') && s.length > 1) {
      const val = evalExpr(s.slice(1), lineNum);
      return typeof val === 'number' ? -val : NaN;
    }

    // Member length / size / peek / pop / top / front
    const lenCall = s.match(/^len\((.+)\)$/);
    if (lenCall) {
      const target = evalExpr(lenCall[1], lineNum);
      if (Array.isArray(target) || typeof target === 'string') return target.length;
      if (target?.items) return target.items.length;
      return 0;
    }
    const propLen = s.match(/^([a-zA-Z_]\w*)\.(?:length|size\(\))$/);
    if (propLen) {
      const target = getVar(propLen[1]);
      if (Array.isArray(target) || typeof target === 'string') return target.length;
      if (target?.items) return target.items.length;
      return 0;
    }
    const topMatch = s.match(/^([a-zA-Z_]\w*)\.(?:top|peek)\(\)$/);
    if (topMatch) {
      const target = getVar(topMatch[1]);
      const items = target?.items || (Array.isArray(target) ? target : []);
      return items.length ? items[items.length - 1] : null;
    }
    const frontMatch = s.match(/^([a-zA-Z_]\w*)\.front\(\)$/);
    if (frontMatch) {
      const target = getVar(frontMatch[1]);
      const items = target?.items || (Array.isArray(target) ? target : []);
      return items.length ? items[0] : null;
    }
    const popExpr = s.match(/^([a-zA-Z_]\w*)\.(pop|shift|dequeue|poll|popleft)\(\)$/);
    if (popExpr) {
      const [, varName, method] = popExpr;
      const target = getVar(varName);
      if (target?.__kind === 'stack' && target.items.length) {
        const v = target.items.pop();
        dsEvent = { name: varName, op: `pop → ${formatVal(v)}` };
        return v;
      }
      if (target?.__kind === 'queue' && target.items.length) {
        const v = target.items.shift();
        dsEvent = { name: varName, op: `dequeue → ${formatVal(v)}` };
        return v;
      }
      if (Array.isArray(target) && target.length) {
        const v = method === 'pop' ? target.pop() : target.shift();
        dsEvent = { name: varName, op: `${method} → ${formatVal(v)}` };
        arrayEvent = { name: varName, indices: [target.length], op: 'write' };
        return v;
      }
      return null;
    }

    // Math helpers
    const mathFn = s.match(/^(?:Math\.)?(floor|ceil|abs|max|min)\((.+)\)$/);
    if (mathFn) {
      const fnName = mathFn[1];
      const args = splitTopLevel(mathFn[2], ',').map((a) => Number(evalExpr(a, lineNum)));
      return Math[fnName](...args);
    }

    // 2D matrix indexing `mat[i][j]`
    const matMatch = s.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]\[([^\]]+)\]$/);
    if (matMatch) {
      const arr = getVar(matMatch[1]);
      const r = Number(evalExpr(matMatch[2], lineNum));
      const c = Number(evalExpr(matMatch[3], lineNum));
      if (Array.isArray(arr) && Array.isArray(arr[r])) {
        arrayEvent = { name: matMatch[1], indices: [`${r},${c}`], op: 'read' };
        return arr[r][c];
      }
      return undefined;
    }

    // 1D array indexing `arr[i]`
    const arrMatch = s.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]$/);
    if (arrMatch) {
      const arr = getVar(arrMatch[1]);
      const idx = Number(evalExpr(arrMatch[2], lineNum));
      if (Array.isArray(arr) || typeof arr === 'string') {
        if (Array.isArray(arr)) {
          arrayEvent = { name: arrMatch[1], indices: [idx], op: 'read' };
        }
        return arr[idx];
      }
      return undefined;
    }

    // Member access `node.val`, `node.next`, `node->val`, `node->left`, etc.
    const memMatch = s.match(/^([a-zA-Z_]\w*)(?:\.|->)([a-zA-Z_]\w*)$/);
    if (memMatch) {
      const obj = getVar(memMatch[1]);
      const field = memMatch[2];
      if (obj && obj.__kind === 'node') {
        if (field === 'val' || field === 'data' || field === 'value') return obj.val;
        if (field === 'next') return obj.next ? nodesMap.get(obj.next) || null : null;
        if (field === 'left') return obj.left ? nodesMap.get(obj.left) || null : null;
        if (field === 'right') return obj.right ? nodesMap.get(obj.right) || null : null;
      }
      if (obj && typeof obj === 'object') return obj[field];
    }

    // Function call `fn(arg1, arg2)`
    const callMatch = s.match(/^([a-zA-Z_]\w*)\((.*)\)$/);
    if (callMatch && functions[callMatch[1]]) {
      const fnName = callMatch[1];
      const args = callMatch[2].trim()
        ? splitTopLevel(callMatch[2], ',').map((a) => evalExpr(a, lineNum))
        : [];
      return invokeFunction(fnName, args, lineNum);
    }

    // Plain variable
    if (/^[a-zA-Z_]\w*$/.test(s)) {
      const val = getVar(s);
      if (val !== undefined) return val;
    }

    return s;
  };

  const invokeFunction = (fnName, args, callLine) => {
    const def = functions[fnName];
    if (!def || callStack.length >= MAX_STACK_DEPTH || steps.length >= MAX_STEPS) {
      if (callStack.length >= MAX_STACK_DEPTH) hitLimit = true;
      return 0;
    }
    if (callStack.some((f) => f.fn.startsWith(`${fnName}(`))) {
      hasRecursion = true;
    }
    const argMap = {};
    def.params.forEach((p, idx) => {
      argMap[p] = args[idx];
    });
    const label = `${fnName}(${args.map(formatVal).join(', ')})`;
    callStack.push({
      fn: label,
      args: argMap,
      locals: {},
      returnValue: undefined,
      isRoot: false,
    });
    recordStep(callLine, `Call ${label}`, 'call', 'PUSH FRAME');
    const res = def.isPython
      ? execPythonBlock(def.startIdx, def.endIdx, def.bodyIndent)
      : execBraceBlock(def.bodyLines);
    const frame = callStack[callStack.length - 1];
    frame.returnValue = res.returned ? res.value : undefined;
    recordStep(
      callLine,
      res.returned ? `Return ${formatVal(res.value)} from ${fnName}()` : `Exit ${fnName}()`,
      'return',
      'POP FRAME'
    );
    callStack.pop();
    return res.value;
  };

  // Pre-collect functions so recursion & forward calls work cleanly
  const findBraceEnd = (startIdx) => {
    let depth = 0;
    let started = false;
    for (let i = startIdx; i < lines.length; i++) {
      const line = lines[i];
      for (const ch of line) {
        if (ch === '{') {
          depth++;
          started = true;
        } else if (ch === '}') {
          depth--;
          if (started && depth === 0) return i;
        }
      }
    }
    return lines.length - 1;
  };

  const makeLineEntries = (startIdx, endIdx) => {
    const out = [];
    for (let i = startIdx; i <= endIdx; i++) {
      out.push({ lineNum: i + 1, text: lines[i] });
    }
    return out;
  };

  // Find matching closing brace for a block inside a list of {lineNum, text} entries
  const findEntryBraceEnd = (entries, startPos) => {
    let depth = 0;
    let started = false;
    for (let i = startPos; i < entries.length; i++) {
      for (const ch of entries[i].text) {
        if (ch === '{') { depth++; started = true; }
        else if (ch === '}') {
          depth--;
          if (started && depth === 0) return i;
        }
      }
    }
    return entries.length - 1;
  };

  const printValues = (lineNum, text) => {
    output.push(text);
    recordStep(lineNum, `Output: ${text}`, 'print', 'STDOUT');
  };

  // Handle single statement execution (shared logic for JS/Java/C/C++ + Python)
  const execStatement = (rawLine, lineNum) => {
    if (steps.length >= MAX_STEPS) {
      hitLimit = true;
      return { returned: false, value: undefined };
    }
    const trimmed = rawLine.trim();
    if (
      !trimmed ||
      trimmed === '{' ||
      trimmed === '}' ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*') ||
      trimmed.startsWith('using ') ||
      trimmed.startsWith('import ') ||
      trimmed.startsWith('package ')
    ) {
      return { returned: false, value: undefined };
    }

    // Split multiple semicolon-separated statements on the same line (e.g. `int a = 1; int b = 2;`)
    const multiStmts = splitTopLevel(trimmed, ';').map((p) => p.trim()).filter(Boolean);
    if (multiStmts.length > 1) {
      for (const stmt of multiStmts) {
        const res = execStatement(stmt, lineNum);
        if (res.returned) return res;
      }
      return { returned: false, value: undefined };
    }

    const noSemi = trimmed.replace(/;$/, '').trim();

    // Return statement — ALWAYS record a granular step on the return line
    const retMatch = noSemi.match(/^return\b(?:\s+(.+))?$/);
    if (retMatch) {
      const val = retMatch[1] ? evalExpr(retMatch[1], lineNum) : undefined;
      recordStep(
        lineNum,
        retMatch[1] ? `Return ${formatVal(val)} (${retMatch[1]})` : 'Return (void)',
        'return',
        'RETURN'
      );
      return { returned: true, value: val };
    }

    // Output statements
    if (lang === 'python') {
      const pm = noSemi.match(/^print\((.*)\)$/);
      if (pm) {
        const txt = pm[1].trim()
          ? splitTopLevel(pm[1], ',').map((p) => {
              const v = evalExpr(p, lineNum);
              return v === null ? 'None' : String(v);
            }).join(' ')
          : '';
        printValues(lineNum, txt);
        return { returned: false };
      }
    } else if (lang === 'javascript') {
      const cm = noSemi.match(/^console\.log\((.*)\)$/);
      if (cm) {
        const txt = cm[1].trim()
          ? splitTopLevel(cm[1], ',').map((p) => {
              const v = evalExpr(p, lineNum);
              return typeof v === 'string' ? v : formatVal(v);
            }).join(' ')
          : '';
        printValues(lineNum, txt);
        return { returned: false };
      }
    } else if (lang === 'java') {
      const jm = noSemi.match(/^System\.out\.println\((.*)\)$/);
      if (jm) {
        const txt = jm[1].trim() ? String(evalExpr(jm[1], lineNum) ?? '') : '';
        printValues(lineNum, txt);
        return { returned: false };
      }
    } else if (lang === 'c') {
      const cm = noSemi.match(/^printf\((.*)\)$/);
      if (cm) {
        const args = splitTopLevel(cm[1], ',');
        let fmt = unquoteString(args[0]) ?? args[0];
        let aIdx = 1;
        fmt = fmt.replace(/%(\.\d+)?[dfs]/g, (tok) => {
          const val = args[aIdx] !== undefined ? evalExpr(args[aIdx++], lineNum) : tok;
          if (tok.endsWith('f') && typeof val === 'number') {
            const dec = tok.match(/\.(\d+)/);
            return val.toFixed(dec ? Number(dec[1]) : 2);
          }
          return String(val);
        });
        printValues(lineNum, fmt.replace(/%%/g, '%').replace(/\n$/, ''));
        return { returned: false };
      }
    } else if (lang === 'cpp') {
      const cppM = noSemi.match(/^(?:std::)?cout\s*<<\s*(.+)$/);
      if (cppM) {
        const parts = splitTopLevel(cppM[1], '<<').filter((p) => p !== 'endl' && p !== 'std::endl');
        const txt = parts.map((p) => {
          const v = evalExpr(p, lineNum);
          return typeof v === 'string' ? v : String(v ?? '');
        }).join('');
        printValues(lineNum, txt);
        return { returned: false };
      }
    }

    // Stack / Queue / Vector / List methods: s.push(5), vec.push_back(3), q.enqueue(3), arr.append(5)
    const dsPushMatch = noSemi.match(/^([a-zA-Z_]\w*)\.(push|push_back|emplace_back|append|enqueue|offer|add|insert|unshift)\((.+)\)$/);
    if (dsPushMatch) {
      const [, varName, method, argRaw] = dsPushMatch;
      let target = getVar(varName);
      const val = evalExpr(argRaw, lineNum);
      if (!target) {
        target = /queue|que|^q\d*$/i.test(varName)
          ? { __kind: 'queue', items: [] }
          : { __kind: 'stack', items: [] };
        setVar(varName, target);
      }
      if (target.__kind === 'stack' || target.__kind === 'queue') {
        target.items.push(val);
        dsEvent = { name: varName, op: `${method}(${formatVal(val)})` };
        recordStep(lineNum, `${varName}.${method}(${formatVal(val)})`, 'ds', method.toUpperCase());
        return { returned: false };
      }
      if (Array.isArray(target)) {
        if (method === 'unshift') target.unshift(val);
        else target.push(val);
        const hiIdx = method === 'unshift' ? 0 : target.length - 1;
        arrayEvent = { name: varName, indices: [hiIdx], op: 'write' };
        dsEvent = { name: varName, op: `${method}(${formatVal(val)})` };
        recordStep(lineNum, `${varName}.${method}(${formatVal(val)})`, 'array', method === 'unshift' ? 'UNSHIFT' : 'PUSH');
        return { returned: false };
      }
    }

    const dsPopMatch = noSemi.match(/^([a-zA-Z_]\w*)\.(pop|pop_back|shift|dequeue|poll|popleft|remove)\(\)$/);
    if (dsPopMatch) {
      const [, varName, method] = dsPopMatch;
      const target = getVar(varName);
      let v = null;
      if (target?.__kind === 'stack' && target.items.length) {
        v = target.items.pop();
        dsEvent = { name: varName, op: `${method} → ${formatVal(v)}` };
      } else if (target?.__kind === 'queue' && target.items.length) {
        v = target.items.shift();
        dsEvent = { name: varName, op: `${method} → ${formatVal(v)}` };
      } else if (Array.isArray(target) && target.length) {
        v = method === 'shift' || method === 'popleft' || method === 'poll' ? target.shift() : target.pop();
        arrayEvent = { name: varName, indices: [Math.max(0, target.length - 1)], op: 'write' };
        dsEvent = { name: varName, op: `${method} → ${formatVal(v)}` };
      }
      recordStep(lineNum, `${varName}.${method}() → ${formatVal(v)}`, 'ds', 'POP');
      return { returned: false };
    }

    // In-place array/collection methods: arr.sort(), arr.reverse(), arr.clear()
    const colMethod = noSemi.match(/^([a-zA-Z_]\w*)\.(sort|reverse|clear)\(\)$/);
    if (colMethod) {
      const [, varName, method] = colMethod;
      const target = getVar(varName);
      if (Array.isArray(target)) {
        if (method === 'sort') target.sort((a, b) => (a > b ? 1 : a < b ? -1 : 0));
        else if (method === 'reverse') target.reverse();
        else if (method === 'clear') target.length = 0;
        arrayEvent = { name: varName, indices: target.map((_, idx) => idx), op: 'write' };
        recordStep(lineNum, `${varName}.${method}() → ${formatVal(target)}`, 'array', method.toUpperCase());
        return { returned: false };
      }
      if (target?.items && method === 'clear') {
        target.items = [];
        dsEvent = { name: varName, op: 'cleared' };
        recordStep(lineNum, `${varName}.clear()`, 'ds', 'CLEAR');
        return { returned: false };
      }
    }

    // Destructuring / tuple swap: [a, b] = [b, a] or arr[i], arr[j] = arr[j], arr[i]
    const pySwap = noSemi.match(/^([a-zA-Z_]\w*(?:\[[^\]]+\])?)\s*,\s*([a-zA-Z_]\w*(?:\[[^\]]+\])?)\s*=\s*([^,]+),\s*(.+)$/);
    if (lang === 'python' && pySwap) {
      const [, lhs1, lhs2, rhs1, rhs2] = pySwap;
      const v1 = evalExpr(rhs1, lineNum);
      const v2 = evalExpr(rhs2, lineNum);
      assignLhs(lhs1, v1, lineNum);
      assignLhs(lhs2, v2, lineNum);
      const arrSwap = lhs1.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]$/);
      const arrSwap2 = lhs2.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]$/);
      if (arrSwap && arrSwap2 && arrSwap[1] === arrSwap2[1]) {
        const i1 = Number(evalExpr(arrSwap[2], lineNum));
        const i2 = Number(evalExpr(arrSwap2[2], lineNum));
        arrayEvent = { name: arrSwap[1], indices: [i1, i2], op: 'swap' };
      }
      recordStep(lineNum, `Swap ${lhs1} ↔ ${lhs2}`, 'array', 'SWAP');
      return { returned: false };
    }

    const jsSwap = noSemi.match(/^\[([^,]+),\s*([^\]]+)\]\s*=\s*\[([^,]+),\s*([^\]]+)\]$/);
    if (lang === 'javascript' && jsSwap) {
      const [, lhs1, lhs2, rhs1, rhs2] = jsSwap;
      const v1 = evalExpr(rhs1, lineNum);
      const v2 = evalExpr(rhs2, lineNum);
      assignLhs(lhs1.trim(), v1, lineNum);
      assignLhs(lhs2.trim(), v2, lineNum);
      const a1 = lhs1.trim().match(/^([a-zA-Z_]\w*)\[([^\]]+)\]$/);
      const a2 = lhs2.trim().match(/^([a-zA-Z_]\w*)\[([^\]]+)\]$/);
      if (a1 && a2 && a1[1] === a2[1]) {
        arrayEvent = {
          name: a1[1],
          indices: [Number(evalExpr(a1[2], lineNum)), Number(evalExpr(a2[2], lineNum))],
          op: 'swap',
        };
      }
      recordStep(lineNum, `Swap ${lhs1.trim()} ↔ ${lhs2.trim()}`, 'array', 'SWAP');
      return { returned: false };
    }

    // Linked list / Tree pointer mutation: head.next = n2, root->left = child, node.val = 10
    const memAssign = noSemi.match(/^([a-zA-Z_]\w*)(?:\.|->)(next|left|right|val|data|value)\s*=\s*(.+)$/);
    if (memAssign) {
      const [, varName, field, rhsRaw] = memAssign;
      let node = getVar(varName);
      if (!node || node.__kind !== 'node') {
        node = { __kind: 'node', id: nextNodeId++, val: varName, next: null };
        nodesMap.set(node.id, node);
        setVar(varName, node);
      }
      const val = evalExpr(rhsRaw, lineNum);
      if (field === 'next' || field === 'left' || field === 'right') {
        node[field] = val && val.__kind === 'node' ? val.id : null;
        if (field === 'left' || field === 'right') {
          if (node.left === undefined) node.left = null;
          if (node.right === undefined) node.right = null;
          delete node.next;
        }
        dsEvent = { name: varName, op: `${field} link` };
        recordStep(lineNum, `Link ${varName}.${field} → ${val ? formatVal(val) : 'null'}`, 'ds', 'LINK');
      } else {
        node.val = val;
        recordStep(lineNum, `Set ${varName}.${field} = ${formatVal(val)}`, 'ds', 'UPDATE');
      }
      return { returned: false };
    }

    // Increment / Decrement `i++`, `++i`, `i--`, `--i`
    const incDec = noSemi.match(/^(?:(\+\+|--)([a-zA-Z_]\w*)|([a-zA-Z_]\w*)(\+\+|--))$/);
    if (incDec) {
      const op = incDec[1] || incDec[4];
      const name = incDec[2] || incDec[3];
      const oldV = Number(getVar(name) ?? 0);
      const newV = op === '++' ? oldV + 1 : oldV - 1;
      setVar(name, newV);
      recordStep(lineNum, `${name}${op} (${oldV} → ${newV})`, 'assign', op === '++' ? 'INC' : 'DEC');
      return { returned: false };
    }

    // Compound assignment: x += 5, arr[i] += 1
    const compMatch = noSemi.match(/^([a-zA-Z_]\w*(?:\[[^\]]+\])*)\s*(\+=|-=|\*=|\/=|%=)\s*(.+)$/);
    if (compMatch) {
      const [, lhs, op, rhs] = compMatch;
      const oldV = Number(evalExpr(lhs, lineNum) ?? 0);
      const rV = Number(evalExpr(rhs, lineNum) ?? 0);
      let newV = oldV;
      if (op === '+=') newV = oldV + rV;
      else if (op === '-=') newV = oldV - rV;
      else if (op === '*=') newV = oldV * rV;
      else if (op === '/=') newV = rV !== 0 ? Number((oldV / rV).toFixed(2)) : 0;
      else if (op === '%=') newV = rV !== 0 ? oldV % rV : 0;
      assignLhs(lhs, newV, lineNum);
      recordStep(lineNum, `${lhs} ${op} ${rV} (${oldV} → ${newV})`, 'assign', 'UPDATE');
      return { returned: false };
    }

    // C / C++ / Java / JS declarations for Stack / Queue without `=`
    const dsDecl = noSemi.match(/^(?:std::)?(stack|queue|Stack|Queue)\s*(?:<[^>]*>)?\s+([a-zA-Z_]\w*)$/);
    if (dsDecl) {
      const kind = dsDecl[1].toLowerCase() === 'queue' ? 'queue' : 'stack';
      const name = dsDecl[2];
      setVar(name, { __kind: kind, items: [] }, kind === 'queue' ? 'Queue' : 'Stack');
      dsEvent = { name, op: 'created' };
      recordStep(lineNum, `Create empty ${kind} \`${name}\``, 'ds', kind.toUpperCase());
      return { returned: false };
    }

    // Typed variable / array / generic object declarations (C, C++, Java, JS)
    // Handles:
    //  - `int a = 5, b = 10;` (comma-separated multi-declarations!)
    //  - `int x;` (uninitialized declaration -> creates labeled memory box!)
    //  - `Stack<Integer> s = new Stack<>();` (generic object instantiation!)
    //  - `Person p = new Person("Ada");` (class instantiation!)
    const declHeader = noSemi.match(
      /^(?:final\s+|const\s+|static\s+)*((?:let|const|var|auto|int|long|short|byte|double|float|char|bool|boolean|std::string|std::vector<[^>]+>|std::stack<[^>]+>|std::queue<[^>]+>|[A-Z]\w*(?:<[^>]+>)?)(?:\s*\[\s*\])*)\s+(.+)$/
    );
    if (declHeader && !noSemi.startsWith('return ') && !noSemi.startsWith('new ')) {
      const rawType = declHeader[1].replace(/\s+/g, '');
      const restDecls = declHeader[2].trim();
      const declParts = splitTopLevel(restDecls, ',').map((p) => p.trim()).filter(Boolean);
      const isJsKw = rawType === 'let' || rawType === 'const' || rawType === 'var';
      if (declParts.length > 0 && declParts.every((p) => /^[a-zA-Z_]\w*(?:\s*\[[^\]]*\])*(?:\s*=\s*.+)?$/.test(p))) {
        for (const part of declParts) {
          const eqMatch = part.match(/^([a-zA-Z_]\w*)(?:\s*\[[^\]]*\])*\s*=\s*(.+)$/);
          if (eqMatch) {
            const [, name, rhsRaw] = eqMatch;
            const val = evalExpr(rhsRaw, lineNum);
            const effType = isJsKw ? inferType(val) : rawType;
            setVar(name, val, effType, !currentFrame().isRoot);
            if (Array.isArray(val)) {
              arrayEvent = { name, indices: [], op: 'write' };
              recordStep(lineNum, `Declare ${name} = ${formatVal(val)}`, 'array', 'ARRAY INIT');
            } else if (val?.__kind === 'node') {
              dsEvent = { name, op: 'created' };
              recordStep(lineNum, `Create node ${name} (${val.val})`, 'ds', 'NEW NODE');
            } else if (val?.__kind === 'stack' || val?.__kind === 'queue') {
              dsEvent = { name, op: 'created' };
              recordStep(lineNum, `Instantiate ${val.__kind} \`${name}\``, 'ds', `NEW ${val.__kind.toUpperCase()}`);
            } else if (val?.__kind === 'instance') {
              recordStep(lineNum, `Instantiate ${name} = new ${formatVal(val)}`, 'declare', 'NEW OBJECT');
            } else {
              recordStep(lineNum, `Declare ${name} = ${formatVal(val)}`, 'declare', 'DECLARE');
            }
          } else {
            const nameMatch = part.match(/^([a-zA-Z_]\w*)/);
            if (nameMatch) {
              const name = nameMatch[1];
              const initVal = isJsKw ? undefined : null;
              setVar(name, initVal, isJsKw ? 'var' : rawType, !currentFrame().isRoot);
              recordStep(lineNum, `Declare ${name} (${isJsKw ? 'undefined' : 'uninitialized'})`, 'declare', 'DECLARE');
            }
          }
        }
        return { returned: false };
      }
    }

    // Array element assignment: arr[i] = val or mat[i][j] = val
    const matAssign = noSemi.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]\[([^\]]+)\]\s*=\s*(.+)$/);
    if (matAssign) {
      const [, name, rExpr, cExpr, rhs] = matAssign;
      const arr = getVar(name);
      const r = Number(evalExpr(rExpr, lineNum));
      const c = Number(evalExpr(cExpr, lineNum));
      const val = evalExpr(rhs, lineNum);
      if (Array.isArray(arr) && Array.isArray(arr[r])) {
        const prev = arr[r][c];
        arr[r][c] = val;
        arrayEvent = { name, indices: [`${r},${c}`], op: 'write' };
        recordStep(
          lineNum,
          `Write ${name}[${r}][${c}] = ${formatVal(val)}${prev !== undefined ? ` (was ${formatVal(prev)})` : ''}`,
          'array',
          'WRITE'
        );
      }
      return { returned: false };
    }

    const arrAssign = noSemi.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]\s*=\s*(.+)$/);
    if (arrAssign) {
      const [, name, idxExpr, rhs] = arrAssign;
      const arr = getVar(name);
      const idx = Number(evalExpr(idxExpr, lineNum));
      const val = evalExpr(rhs, lineNum);
      if (Array.isArray(arr)) {
        const prev = arr[idx];
        arr[idx] = val;
        arrayEvent = { name, indices: [idx], op: 'write' };
        recordStep(
          lineNum,
          `Write ${name}[${idx}] = ${formatVal(val)}${prev !== undefined ? ` (was ${formatVal(prev)})` : ''}`,
          'array',
          'WRITE'
        );
      }
      return { returned: false };
    }

    // Standard variable assignment: x = expr (Python / JS / C / C++ / Java)
    const assignMatch = noSemi.match(/^([a-zA-Z_]\w*)\s*=\s*([^=].*)$/);
    if (assignMatch && !noSemi.startsWith('if ') && !noSemi.startsWith('while ')) {
      const [, name, rhs] = assignMatch;
      const existed = getVar(name) !== undefined;
      const oldV = getVar(name);
      const val = evalExpr(rhs, lineNum);
      setVar(name, val);
      if (Array.isArray(val)) {
        arrayEvent = { name, indices: [], op: 'write' };
        recordStep(lineNum, `${existed ? 'Update' : 'Create'} array ${name} = ${formatVal(val)}`, 'array', existed ? 'UPDATE' : 'ARRAY INIT');
      } else if (val?.__kind === 'node') {
        dsEvent = { name, op: existed ? 'moved' : 'created' };
        recordStep(lineNum, `${existed ? 'Move pointer' : 'Create node'} ${name} → ${formatVal(val)}`, 'ds', existed ? 'POINTER' : 'NODE');
      } else if (val?.__kind === 'stack' || val?.__kind === 'queue') {
        dsEvent = { name, op: 'created' };
        recordStep(lineNum, `Instantiate ${val.__kind} \`${name}\``, 'ds', `NEW ${val.__kind.toUpperCase()}`);
      } else if (val?.__kind === 'instance') {
        recordStep(lineNum, `${existed ? 'Update' : 'Instantiate'} ${name} = new ${formatVal(val)}`, 'declare', 'NEW OBJECT');
      } else {
        recordStep(
          lineNum,
          existed ? `Assign ${name} = ${formatVal(val)} (${formatVal(oldV)} → ${formatVal(val)})` : `Create ${name} = ${formatVal(val)}`,
          existed ? 'assign' : 'declare',
          existed ? 'UPDATE' : 'DECLARE'
        );
      }
      return { returned: false };
    }

    // Standalone function call: foo(a, b)
    const callOnly = noSemi.match(/^([a-zA-Z_]\w*)\((.*)\)$/);
    if (callOnly) {
      if (functions[callOnly[1]]) {
        evalExpr(noSemi, lineNum);
      } else {
        recordStep(lineNum, `Call ${noSemi}`, 'call', 'CALL');
      }
      return { returned: false };
    }

    // Any other method call: obj.method(args)
    const methodOnly = noSemi.match(/^([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+)\((.*)\)$/);
    if (methodOnly) {
      recordStep(lineNum, `Call method ${noSemi}`, 'call', 'METHOD');
      return { returned: false };
    }

    // Fallback: record granular step so no executable statement is ever silently skipped
    if (!/^(?:break|continue|pass)$/.test(noSemi)) {
      recordStep(lineNum, `Execute: ${noSemi}`, 'assign', 'STEP');
    } else {
      recordStep(lineNum, `Control: ${noSemi}`, 'cond', noSemi.toUpperCase());
    }

    return { returned: false };
  };

  const assignLhs = (lhs, val, lineNum) => {
    const arrM = lhs.match(/^([a-zA-Z_]\w*)\[([^\]]+)\]$/);
    if (arrM) {
      const arr = getVar(arrM[1]);
      const idx = Number(evalExpr(arrM[2], lineNum));
      if (Array.isArray(arr)) arr[idx] = val;
      return;
    }
    setVar(lhs, val);
  };

  // Python block executor
  const execPythonBlock = (startIdx, endIdx, baseIndent) => {
    let i = startIdx;
    while (i <= endIdx && steps.length < MAX_STEPS) {
      const raw = lines[i];
      const trimmed = raw.trim();
      if (!trimmed || trimmed.startsWith('#')) { i++; continue; }
      const indent = (raw.match(/^[ \t]*/) || [''])[0].length;
      if (indent < baseIndent) break;

      // Skip function definitions during normal flow (already registered)
      if (trimmed.startsWith('def ')) {
        let j = i + 1;
        while (j <= endIdx && (!lines[j].trim() || (lines[j].match(/^[ \t]*/) || [''])[0].length > indent)) j++;
        i = j;
        continue;
      }

      // Python `for x in range(...)` or `for x in arr`
      const forRange = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\(([^)]+)\)\s*:$/);
      const forIn = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+([a-zA-Z_]\w*|\[[^\]]*\])\s*:$/);
      if (forRange || forIn) {
        const bodyStart = i + 1;
        let bodyEnd = bodyStart;
        while (bodyEnd <= endIdx) {
          const lt = lines[bodyEnd].trim();
          if (!lt || lt.startsWith('#')) { bodyEnd++; continue; }
          const li = (lines[bodyEnd].match(/^[ \t]*/) || [''])[0].length;
          if (li <= indent) break;
          bodyEnd++;
        }
        const firstBodyLine = lines.slice(bodyStart, bodyEnd).find((l) => l.trim() && !l.trim().startsWith('#'));
        const bodyIndent = firstBodyLine ? (firstBodyLine.match(/^[ \t]*/) || [''])[0].length : indent + 4;

        if (forRange) {
          const loopVar = forRange[1];
          const args = splitTopLevel(forRange[2], ',').map((a) => Number(evalExpr(a, i + 1)));
          let start = 0; let end = 0; let step = 1;
          if (args.length === 1) end = args[0];
          else if (args.length === 2) { start = args[0]; end = args[1]; }
          else if (args.length >= 3) { start = args[0]; end = args[1]; step = args[2] || 1; }
          let guard = 0;
          for (let v = start; step > 0 ? v < end : v > end; v += step) {
            if (++guard > 25 || steps.length >= MAX_STEPS) { hitLimit = true; break; }
            setVar(loopVar, v, 'int');
            recordStep(i + 1, `Loop iteration: ${loopVar} = ${v}`, 'loop', 'LOOP');
            const res = execPythonBlock(bodyStart, bodyEnd - 1, bodyIndent);
            if (res.returned) return res;
          }
        } else {
          const loopVar = forIn[1];
          const seq = evalExpr(forIn[2], i + 1);
          if (Array.isArray(seq)) {
            let guard = 0;
            for (let idx = 0; idx < seq.length; idx++) {
              if (++guard > 25 || steps.length >= MAX_STEPS) { hitLimit = true; break; }
              setVar(loopVar, seq[idx]);
              arrayEvent = { name: forIn[2], indices: [idx], op: 'read' };
              recordStep(i + 1, `Loop item: ${loopVar} = ${formatVal(seq[idx])}`, 'loop', 'LOOP');
              const res = execPythonBlock(bodyStart, bodyEnd - 1, bodyIndent);
              if (res.returned) return res;
            }
          }
        }
        i = bodyEnd;
        continue;
      }

      // Python `while cond:`
      const whileM = trimmed.match(/^while\s+(.+)\s*:$/);
      if (whileM) {
        const bodyStart = i + 1;
        let bodyEnd = bodyStart;
        while (bodyEnd <= endIdx) {
          const lt = lines[bodyEnd].trim();
          if (!lt || lt.startsWith('#')) { bodyEnd++; continue; }
          if ((lines[bodyEnd].match(/^[ \t]*/) || [''])[0].length <= indent) break;
          bodyEnd++;
        }
        const firstBodyLine = lines.slice(bodyStart, bodyEnd).find((l) => l.trim() && !l.trim().startsWith('#'));
        const bodyIndent = firstBodyLine ? (firstBodyLine.match(/^[ \t]*/) || [''])[0].length : indent + 4;
        let guard = 0;
        while (evalExpr(whileM[1], i + 1)) {
          if (++guard > 25 || steps.length >= MAX_STEPS) { hitLimit = true; break; }
          recordStep(i + 1, `while (${whileM[1]}) → true`, 'loop', 'LOOP');
          const res = execPythonBlock(bodyStart, bodyEnd - 1, bodyIndent);
          if (res.returned) return res;
        }
        i = bodyEnd;
        continue;
      }

      // Python `if / elif / else`
      if (/^if\s+.+\s*:$/.test(trimmed)) {
        const branches = [];
        let cursor = i;
        while (cursor <= endIdx) {
          const bt = lines[cursor].trim();
          const bi = (lines[cursor].match(/^[ \t]*/) || [''])[0].length;
          if (bi !== indent) break;
          const mIf = bt.match(/^if\s+(.+)\s*:$/);
          const mElif = bt.match(/^elif\s+(.+)\s*:$/);
          const mElse = bt === 'else:';
          if ((cursor === i && mIf) || (cursor > i && (mElif || mElse))) {
            const bStart = cursor + 1;
            let bEnd = bStart;
            while (bEnd <= endIdx) {
              const lt = lines[bEnd].trim();
              if (!lt || lt.startsWith('#')) { bEnd++; continue; }
              if ((lines[bEnd].match(/^[ \t]*/) || [''])[0].length <= indent) break;
              bEnd++;
            }
            const firstL = lines.slice(bStart, bEnd).find((l) => l.trim() && !l.trim().startsWith('#'));
            const bIndent = firstL ? (firstL.match(/^[ \t]*/) || [''])[0].length : indent + 4;
            branches.push({
              lineNum: cursor + 1,
              cond: mIf ? mIf[1] : mElif ? mElif[1] : null,
              start: bStart,
              end: bEnd - 1,
              indent: bIndent,
            });
            cursor = bEnd;
            if (mElse) break;
          } else {
            break;
          }
        }
        for (const br of branches) {
          const pass = br.cond === null ? true : Boolean(evalExpr(br.cond, br.lineNum));
          recordStep(
            br.lineNum,
            br.cond === null ? 'Enter else branch' : `Check (${br.cond}) → ${pass}`,
            'cond',
            pass ? 'TRUE' : 'FALSE'
          );
          if (pass) {
            const res = execPythonBlock(br.start, br.end, br.indent);
            if (res.returned) return res;
            break;
          }
        }
        i = cursor;
        continue;
      }

      // Python single-line `if cond: stmt` (e.g. `if n <= 1: return 1`)
      const pySingleIf = trimmed.match(/^if\s+([^:]+):\s*(.+)$/);
      if (pySingleIf) {
        const pass = Boolean(evalExpr(pySingleIf[1], i + 1));
        recordStep(i + 1, `Check (${pySingleIf[1]}) → ${pass}`, 'cond', pass ? 'TRUE' : 'FALSE');
        if (pass) {
          const res = execStatement(pySingleIf[2], i + 1);
          if (res.returned) return res;
        }
        i++;
        continue;
      }

      const res = execStatement(raw, i + 1);
      if (res.returned) return res;
      i++;
    }
    return { returned: false, value: undefined };
  };

  // Brace-language block executor (JS, Java, C, C++)
  const execBraceBlock = (entries) => {
    let i = 0;
    while (i < entries.length && steps.length < MAX_STEPS) {
      const { lineNum, text } = entries[i];
      const trimmed = text.trim();
      if (!trimmed || trimmed === '{' || trimmed === '}' || trimmed.startsWith('//')) {
        i++;
        continue;
      }

      // Skip function declarations already registered
      if (/^(?:function\s+[a-zA-Z_]\w*|public\s+static\s+\w+\s+[a-zA-Z_]\w*\s*\(|(?:int|void|double|float|bool|char|String)\s+(?!main\b)[a-zA-Z_]\w*\s*\([^)]*\)\s*\{?$)/.test(trimmed)) {
        if (trimmed.includes('{')) {
          i = findEntryBraceEnd(entries, i) + 1;
          continue;
        }
        if (i + 1 < entries.length && entries[i + 1].text.includes('{')) {
          i = findEntryBraceEnd(entries, i + 1) + 1;
          continue;
        }
      }

      // Single-line `if (cond) stmt;` without braces
      const singleIf = trimmed.match(/^if\s*\(([^)]+)\)\s*([^{;]+;)$/);
      if (singleIf) {
        const pass = Boolean(evalExpr(singleIf[1], lineNum));
        recordStep(lineNum, `Check (${singleIf[1]}) → ${pass}`, 'cond', pass ? 'TRUE' : 'FALSE');
        if (pass) {
          const res = execStatement(singleIf[2], lineNum);
          if (res.returned) return res;
        }
        i++;
        continue;
      }

      // `for (init; cond; step) { ... }`
      const forM = trimmed.match(/^for\s*\(([^;]*);([^;]*);([^)]*)\)\s*\{?$/);
      if (forM) {
        const [, initPart, condPart, stepPart] = forM;
        const braceStart = trimmed.includes('{') ? i : i + 1;
        const braceEnd = findEntryBraceEnd(entries, braceStart);
        const body = entries.slice(braceStart + 1, braceEnd);
        if (initPart.trim()) execStatement(initPart.trim(), lineNum);
        let guard = 0;
        let exitedFalse = false;
        while (!condPart.trim() || evalExpr(condPart.trim(), lineNum)) {
          if (++guard > 25 || steps.length >= MAX_STEPS) { hitLimit = true; break; }
          recordStep(lineNum, `Loop (${condPart.trim()}) → true`, 'loop', 'LOOP');
          const res = execBraceBlock(body);
          if (res.returned) return res;
          if (stepPart.trim()) execStatement(stepPart.trim(), lineNum);
          if (condPart.trim() && !evalExpr(condPart.trim(), lineNum)) {
            exitedFalse = true;
            break;
          }
        }
        if (exitedFalse || (guard === 0 && condPart.trim())) {
          recordStep(lineNum, `Loop (${condPart.trim()}) → false (exit loop)`, 'cond', 'EXIT LOOP');
        }
        i = braceEnd + 1;
        continue;
      }

      // `while (cond) { ... }`
      const whileM = trimmed.match(/^while\s*\((.+)\)\s*\{?$/);
      if (whileM) {
        const braceStart = trimmed.includes('{') ? i : i + 1;
        const braceEnd = findEntryBraceEnd(entries, braceStart);
        const body = entries.slice(braceStart + 1, braceEnd);
        let guard = 0;
        let exitedFalse = false;
        while (evalExpr(whileM[1], lineNum)) {
          if (++guard > 25 || steps.length >= MAX_STEPS) { hitLimit = true; break; }
          recordStep(lineNum, `while (${whileM[1]}) → true`, 'loop', 'LOOP');
          const res = execBraceBlock(body);
          if (res.returned) return res;
          if (!evalExpr(whileM[1], lineNum)) {
            exitedFalse = true;
            break;
          }
        }
        if (exitedFalse || guard === 0) {
          recordStep(lineNum, `while (${whileM[1]}) → false (exit loop)`, 'cond', 'EXIT LOOP');
        }
        i = braceEnd + 1;
        continue;
      }

      // `if (cond) { ... } else if (...) { ... } else { ... }`
      const ifM = trimmed.match(/^if\s*\((.+)\)\s*\{?$/);
      if (ifM) {
        const branches = [];
        let cur = i;
        while (cur < entries.length) {
          const ct = entries[cur].text.trim();
          const mIf = cur === i ? ct.match(/^if\s*\((.+)\)\s*\{?$/) : null;
          const mElseIf = cur > i ? ct.match(/^(?:\}\s*)?else\s+if\s*\((.+)\)\s*\{?$/) : null;
          const mElse = cur > i ? ct.match(/^(?:\}\s*)?else\s*\{?$/) : null;
          if (mIf || mElseIf || mElse) {
            const bStart = ct.includes('{') ? cur : cur + 1;
            const bEnd = findEntryBraceEnd(entries, bStart);
            branches.push({
              lineNum: entries[cur].lineNum,
              cond: mIf ? mIf[1] : mElseIf ? mElseIf[1] : null,
              body: entries.slice(bStart + 1, bEnd),
            });
            cur = bEnd;
            // Check if next line starts `else` or same closing line has `else`
            const closeLine = entries[bEnd]?.text.trim() || '';
            if (/\}\s*else/.test(closeLine)) {
              continue;
            }
            const nextText = entries[bEnd + 1]?.text.trim() || '';
            if (!mElse && nextText.startsWith('else')) {
              cur = bEnd + 1;
              continue;
            }
            cur = bEnd + 1;
            break;
          }
          break;
        }
        for (const br of branches) {
          const pass = br.cond === null ? true : Boolean(evalExpr(br.cond, br.lineNum));
          recordStep(
            br.lineNum,
            br.cond === null ? 'Enter else branch' : `Check (${br.cond}) → ${pass}`,
            'cond',
            pass ? 'TRUE' : 'FALSE'
          );
          if (pass) {
            const res = execBraceBlock(br.body);
            if (res.returned) return res;
            break;
          }
        }
        i = cur;
        continue;
      }

      const res = execStatement(text, lineNum);
      if (res.returned) return res;
      i++;
    }
    return { returned: false, value: undefined };
  };

  // Register functions & determine entry body
  if (lang === 'python') {
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^(\s*)def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:$/);
      if (m) {
        const defIndent = m[1].length;
        const name = m[2];
        const params = m[3].trim() ? m[3].split(',').map((p) => p.trim().split('=')[0].trim()) : [];
        let end = i + 1;
        while (end < lines.length && (!lines[end].trim() || (lines[end].match(/^[ \t]*/) || [''])[0].length > defIndent)) end++;
        const firstL = lines.slice(i + 1, end).find((l) => l.trim() && !l.trim().startsWith('#'));
        const bodyIndent = firstL ? (firstL.match(/^[ \t]*/) || [''])[0].length : defIndent + 4;
        functions[name] = {
          params,
          isPython: true,
          startIdx: i + 1,
          endIdx: end - 1,
          bodyIndent,
          startLine: i + 1,
        };
      }
    }
    recordStep(1, 'Program started', 'start', 'START');
    execPythonBlock(0, lines.length - 1, 0);
  } else {
    // Register JS/Java/C/C++ functions
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].trim();
      const jsFn = t.match(/^function\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*\{?$/);
      const cFn = t.match(/^(?:public\s+|private\s+|static\s+)*(?:int|void|double|float|long|bool|boolean|char|String|std::string)\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*\{?$/);
      const m = lang === 'javascript' ? jsFn : cFn;
      if (m && m[1] !== 'main') {
        const name = m[1];
        const params = m[2].trim()
          ? m[2].split(',').map((p) => p.trim().split(/\s+/).pop().replace(/[*[\]]/g, ''))
          : [];
        const bStart = t.includes('{') ? i : i + 1;
        const bEnd = findBraceEnd(bStart);
        functions[name] = {
          params,
          isPython: false,
          bodyLines: makeLineEntries(bStart + 1, bEnd - 1),
          startLine: i + 1,
        };
        i = bEnd;
      }
    }

    // Find main() for C/C++/Java
    let entryEntries = makeLineEntries(0, lines.length - 1);
    if (lang === 'c' || lang === 'cpp' || lang === 'java') {
      const mainIdx = lines.findIndex((l) => /\bmain\s*\(/.test(l));
      if (mainIdx !== -1) {
        const bStart = lines[mainIdx].includes('{') ? mainIdx : mainIdx + 1;
        const bEnd = findBraceEnd(bStart);
        entryEntries = makeLineEntries(bStart + 1, Math.max(bStart + 1, bEnd - 1));
        recordStep(mainIdx + 1, 'Enter main()', 'start', 'START');
      } else {
        recordStep(1, 'Program started', 'start', 'START');
      }
    } else {
      recordStep(1, 'Program started', 'start', 'START');
    }

    execBraceBlock(entryEntries);
  }

  // Record final summary step
  const lastLine = steps.length ? steps[steps.length - 1].line : 1;
  recordStep(
    lastLine,
    hitLimit ? `Trace paused at ${MAX_STEPS} steps (safety limit)` : 'Execution finished',
    'end',
    hitLimit ? 'LIMIT' : 'DONE'
  );

  const summary = {
    totalSteps: steps.length,
    hasLoops: steps.some((s) => s.kind === 'loop'),
    hasRecursion,
    hasArrays: steps.some((s) => s.arrays.length > 0),
    hasDataStructures: steps.some((s) => s.dataStructures.length > 0),
  };

  return { ok: true, steps, summary };
}

export function traceCodeExecution(languageId, code) {
  const normalized = String(code ?? '').replace(/\r\n/g, '\n');
  if (!normalized.trim()) {
    return {
      ok: false,
      error: {
        line: 1,
        column: 1,
        token: '',
        codeLine: '',
        kind: 'EmptyError',
        message: 'The editor is blank.',
        hint: `Write some ${languageId.toUpperCase()} code from scratch before visualizing.`,
      },
    };
  }

  const validation = validateCodeStrict(languageId, normalized);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  try {
    return createTracer(languageId, normalized);
  } catch (err) {
    return {
      ok: false,
      error: {
        line: 1,
        column: 1,
        token: '',
        codeLine: normalized.split('\n')[0] || '',
        kind: 'TraceError',
        message: err?.message || 'Could not trace this snippet.',
        hint: 'Simplify expressions or check variable declarations.',
      },
    };
  }
}
