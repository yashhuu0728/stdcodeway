// Live DOM Tree & CSS Box Model / Specificity analyzer for HTML & CSS editors.
// Parses HTML tags with exact source line numbers so clicking or hovering any DOM node
// highlights the matching tag inside the Terminal editor.

const DEFAULT_TAG_BOX = {
  body: { margin: [8, 8, 8, 8], padding: [0, 0, 0, 0], border: [0, 0, 0, 0], display: 'block', height: 'auto' },
  h1: { margin: [21, 0, 21, 0], padding: [0, 0, 0, 0], border: [0, 0, 0, 0], display: 'block', height: 38 },
  h2: { margin: [19, 0, 19, 0], padding: [0, 0, 0, 0], border: [0, 0, 0, 0], display: 'block', height: 29 },
  h3: { margin: [18, 0, 18, 0], padding: [0, 0, 0, 0], border: [0, 0, 0, 0], display: 'block', height: 22 },
  p: { margin: [16, 0, 16, 0], padding: [0, 0, 0, 0], border: [0, 0, 0, 0], display: 'block', height: 24 },
  button: { margin: [0, 0, 0, 0], padding: [6, 14, 6, 14], border: [1, 1, 1, 1], display: 'inline-block', height: 32 },
  input: { margin: [0, 0, 0, 0], padding: [4, 8, 4, 8], border: [1, 1, 1, 1], display: 'inline-block', height: 28 },
  ul: { margin: [16, 0, 16, 0], padding: [0, 0, 0, 40], border: [0, 0, 0, 0], display: 'block', height: 'auto' },
  ol: { margin: [16, 0, 16, 0], padding: [0, 0, 0, 40], border: [0, 0, 0, 0], display: 'block', height: 'auto' },
  div: { margin: [0, 0, 0, 0], padding: [0, 0, 0, 0], border: [0, 0, 0, 0], display: 'block', height: 'auto' },
  section: { margin: [0, 0, 0, 0], padding: [0, 0, 0, 0], border: [0, 0, 0, 0], display: 'block', height: 'auto' },
  span: { margin: [0, 0, 0, 0], padding: [0, 0, 0, 0], border: [0, 0, 0, 0], display: 'inline', height: 'auto' },
  a: { margin: [0, 0, 0, 0], padding: [0, 0, 0, 0], border: [0, 0, 0, 0], display: 'inline', height: 'auto' },
};

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr',
]);

function indexToLine(code, idx) {
  let line = 1;
  for (let i = 0; i < idx && i < code.length; i++) {
    if (code[i] === '\n') line++;
  }
  return line;
}

function parseAttributes(attrStr) {
  const attrs = {};
  const re = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(attrStr)) !== null) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return attrs;
}

export function extractInlineStyles(htmlCode) {
  const styles = [];
  const re = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = re.exec(htmlCode || '')) !== null) {
    styles.push(m[1]);
  }
  return styles.join('\n');
}

export function parseDomTree(rawHtml) {
  const code = String(rawHtml ?? '').replace(/\r\n/g, '\n');
  const root = {
    id: 'dom-root',
    tag: 'document',
    attrs: {},
    classes: [],
    idAttr: '',
    text: '',
    startLine: 1,
    endLine: Math.max(1, code.split('\n').length),
    children: [],
    parent: null,
  };

  const stack = [root];
  let nodeCounter = 1;
  let i = 0;

  while (i < code.length) {
    if (code.slice(i, i + 4) === '<!--') {
      const end = code.indexOf('-->', i + 4);
      i = end === -1 ? code.length : end + 3;
      continue;
    }

    if (code[i] === '<') {
      const closeIdx = code.indexOf('>', i + 1);
      if (closeIdx === -1) break;
      const rawTag = code.slice(i + 1, closeIdx);
      const trimmed = rawTag.trim();
      const line = indexToLine(code, i);

      if (trimmed.startsWith('!') || trimmed.startsWith('?')) {
        i = closeIdx + 1;
        continue;
      }

      if (trimmed.startsWith('/')) {
        const tagName = trimmed.slice(1).trim().toLowerCase().split(/\s+/)[0];
        // Pop matching open tag
        for (let s = stack.length - 1; s > 0; s--) {
          if (stack[s].tag === tagName) {
            stack[s].endLine = line;
            stack.length = s;
            break;
          }
        }
        i = closeIdx + 1;
        continue;
      }

      const selfClosing = trimmed.endsWith('/');
      const cleanInner = selfClosing ? trimmed.slice(0, -1).trim() : trimmed;
      const nameMatch = cleanInner.match(/^([a-zA-Z][a-zA-Z0-9-]*)/);
      if (!nameMatch) {
        i = closeIdx + 1;
        continue;
      }
      const tag = nameMatch[1].toLowerCase();
      const attrPart = cleanInner.slice(nameMatch[0].length);
      const attrs = parseAttributes(attrPart);
      const classes = (attrs.class || '')
        .split(/\s+/)
        .map((c) => c.trim())
        .filter(Boolean);

      const node = {
        id: `dom-node-${nodeCounter++}`,
        tag,
        attrs,
        classes,
        idAttr: attrs.id || '',
        text: '',
        startLine: line,
        endLine: line,
        children: [],
        parent: stack[stack.length - 1],
      };

      // Skip inner raw content of <style> or <script> from DOM tree clutter
      stack[stack.length - 1].children.push(node);
      if (tag === 'style' || tag === 'script') {
        const closeRe = new RegExp(`</${tag}\\s*>`, 'i');
        const rest = code.slice(closeIdx + 1);
        const match = rest.match(closeRe);
        if (match) {
          node.endLine = indexToLine(code, closeIdx + 1 + match.index);
          i = closeIdx + 1 + match.index + match[0].length;
          continue;
        }
      }

      if (!selfClosing && !VOID_TAGS.has(tag)) {
        stack.push(node);
      }

      i = closeIdx + 1;
      continue;
    }

    // Plain text node content attached briefly to current element
    const nextLt = code.indexOf('<', i);
    const textChunk = code.slice(i, nextLt === -1 ? code.length : nextLt).replace(/\s+/g, ' ').trim();
    if (textChunk && stack.length > 1) {
      const top = stack[stack.length - 1];
      top.text = top.text ? `${top.text} ${textChunk}` : textChunk;
      if (top.text.length > 36) top.text = `${top.text.slice(0, 35)}…`;
    }
    i = nextLt === -1 ? code.length : nextLt;
  }

  // Strip circular `parent` links when exporting? Keep `ancestors` path instead for clean selector matching
  const stripParent = (n, path = []) => {
    const clean = {
      id: n.id,
      tag: n.tag,
      attrs: n.attrs,
      classes: n.classes,
      idAttr: n.idAttr,
      text: n.text,
      startLine: n.startLine,
      endLine: n.endLine,
      path,
      children: [],
    };
    const nextPath = n.tag === 'document' ? [] : [...path, clean];
    clean.children = n.children.map((c) => stripParent(c, nextPath));
    return clean;
  };

  const tree = stripParent(root, []);
  const flat = [];
  const collect = (n, depth = 0) => {
    if (n.tag !== 'document') flat.push({ node: n, depth });
    n.children.forEach((c) => collect(c, n.tag === 'document' ? 0 : depth + 1));
  };
  collect(tree, 0);

  return { tree, flat };
}

// ---------------------------------------------------------------------------
// CSS Rule Parser & Specificity Engine
// ---------------------------------------------------------------------------

export function parseCssRules(cssCode) {
  const cleaned = String(cssCode ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [];
  let i = 0;
  let order = 0;

  while (i < cleaned.length) {
    const open = cleaned.indexOf('{', i);
    if (open === -1) break;
    const selectorRaw = cleaned.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < cleaned.length && depth > 0) {
      if (cleaned[j] === '{') depth++;
      else if (cleaned[j] === '}') depth--;
      j++;
    }
    const body = cleaned.slice(open + 1, j - 1).trim();
    i = j;

    if (!selectorRaw || selectorRaw.startsWith('@media') || selectorRaw.startsWith('@keyframes')) {
      // Recurse into @media blocks
      if (selectorRaw.startsWith('@media')) {
        rules.push(...parseCssRules(body));
      }
      continue;
    }

    const declarations = {};
    for (const part of body.split(';')) {
      const colon = part.indexOf(':');
      if (colon === -1) continue;
      const prop = part.slice(0, colon).trim().toLowerCase();
      const val = part.slice(colon + 1).trim();
      if (prop && val) declarations[prop] = val;
    }

    if (Object.keys(declarations).length === 0) continue;

    for (const sel of selectorRaw.split(',')) {
      const selector = sel.trim();
      if (!selector) continue;
      rules.push({
        selector,
        specificity: computeSpecificity(selector),
        order: order++,
        declarations,
      });
    }
  }
  return rules;
}

export function computeSpecificity(selector) {
  const s = selector.replace(/::[a-zA-Z-]+/g, ' __pe__ ').replace(/:not\(([^)]+)\)/g, ' $1 ');
  const ids = (s.match(/#[a-zA-Z_][\w-]*/g) || []).length;
  const classes =
    (s.match(/\.[a-zA-Z_][\w-]*/g) || []).length +
    (s.match(/\[[^\]]+\]/g) || []).length +
    (s.match(/:[a-zA-Z-]+/g) || []).length;
  const stripped = s
    .replace(/#[a-zA-Z_][\w-]*/g, ' ')
    .replace(/\.[a-zA-Z_][\w-]*/g, ' ')
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/:[a-zA-Z-]+(\([^)]*\))?/g, ' ')
    .replace(/__pe__/g, ' ')
    .replace(/[>+~*]/g, ' ');
  const tags = stripped
    .split(/\s+/)
    .filter((tok) => /^[a-zA-Z][a-zA-Z0-9-]*$/.test(tok)).length;
  return [ids, classes, tags];
}

function compareSpecificity(a, b) {
  if (a.specificity[0] !== b.specificity[0]) return a.specificity[0] - b.specificity[0];
  if (a.specificity[1] !== b.specificity[1]) return a.specificity[1] - b.specificity[1];
  if (a.specificity[2] !== b.specificity[2]) return a.specificity[2] - b.specificity[2];
  return a.order - b.order;
}

function matchesSimpleSelector(node, simple) {
  if (!simple || !node) return false;
  let clean = simple.replace(/:(hover|focus|active|visited|first-child|last-child|nth-child\([^)]*\))/g, '');
  if (!clean || clean === '*') return true;

  // Attribute selector check (basic [attr] or [attr="val"])
  const attrRe = /\[([a-zA-Z-]+)(?:=["']?([^"'\]]*)["']?)?\]/g;
  let am;
  while ((am = attrRe.exec(clean)) !== null) {
    const k = am[1].toLowerCase();
    if (!(k in (node.attrs || {}))) return false;
    if (am[2] !== undefined && node.attrs[k] !== am[2]) return false;
  }
  clean = clean.replace(attrRe, '');

  const idMatches = clean.match(/#[a-zA-Z_][\w-]*/g) || [];
  for (const id of idMatches) {
    if (node.idAttr !== id.slice(1)) return false;
  }
  const classMatches = clean.match(/\.[a-zA-Z_][\w-]*/g) || [];
  for (const cls of classMatches) {
    if (!node.classes.includes(cls.slice(1))) return false;
  }
  const tagPart = clean.replace(/#[a-zA-Z_][\w-]*/g, '').replace(/\.[a-zA-Z_][\w-]*/g, '').trim().toLowerCase();
  if (tagPart && tagPart !== '*' && node.tag !== tagPart) return false;
  return true;
}

function matchesSelector(node, selector) {
  const parts = selector
    .replace(/\s*>\s*/g, ' > ')
    .trim()
    .split(/\s+/)
    .filter((p) => p && p !== '>');
  if (!parts.length) return false;

  const last = parts[parts.length - 1];
  if (!matchesSimpleSelector(node, last)) return false;
  if (parts.length === 1) return true;

  const ancestors = [...(node.path || [])].reverse();
  let pIdx = parts.length - 2;
  for (const anc of ancestors) {
    if (matchesSimpleSelector(anc, parts[pIdx])) {
      pIdx--;
      if (pIdx < 0) return true;
    }
  }
  return false;
}

function parsePx(val) {
  if (!val) return null;
  const s = String(val).trim().toLowerCase();
  if (s === '0' || s === 'auto' || s === 'none') return s === 'auto' ? 'auto' : 0;
  const pxM = s.match(/^(-?\d+(?:\.\d+)?)px$/);
  if (pxM) return Math.round(Number(pxM[1]));
  const remM = s.match(/^(-?\d+(?:\.\d+)?)rem$/);
  if (remM) return Math.round(Number(remM[1]) * 16);
  const emM = s.match(/^(-?\d+(?:\.\d+)?)em$/);
  if (emM) return Math.round(Number(emM[1]) * 16);
  const pctM = s.match(/^(-?\d+(?:\.\d+)?)%$/);
  if (pctM) return `${pctM[1]}%`;
  return null;
}

function expandFourSide(val, fallback) {
  const tokens = String(val).trim().split(/\s+/).map(parsePx);
  if (!tokens.length || tokens.every((t) => t === null)) return fallback;
  const safe = tokens.map((t) => (t === null ? 0 : t));
  if (safe.length === 1) return { top: safe[0], right: safe[0], bottom: safe[0], left: safe[0] };
  if (safe.length === 2) return { top: safe[0], right: safe[1], bottom: safe[0], left: safe[1] };
  if (safe.length === 3) return { top: safe[0], right: safe[1], bottom: safe[2], left: safe[1] };
  return { top: safe[0], right: safe[1], bottom: safe[2], left: safe[3] };
}

function parseBorderWidth(val) {
  const m = String(val).match(/(\d+(?:\.\d+)?)px/);
  if (m) return Math.round(Number(m[1]));
  if (/\bnone\b|\b0\b/.test(val)) return 0;
  return 1;
}

export function inspectNodeStyles(node, cssCode) {
  if (!node) {
    return {
      rules: [],
      computed: {},
      boxModel: {
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
        border: { top: 0, right: 0, bottom: 0, left: 0 },
        padding: { top: 0, right: 0, bottom: 0, left: 0 },
        content: { width: 'auto', height: 'auto' },
      },
    };
  }

  const allRules = parseCssRules(cssCode);
  const matched = allRules.filter((r) => matchesSelector(node, r.selector));
  matched.sort(compareSpecificity);

  // Merge inline style="..." as highest specificity (1, 0, 0, 0)
  const inlineDecls = {};
  if (node.attrs?.style) {
    for (const part of node.attrs.style.split(';')) {
      const colon = part.indexOf(':');
      if (colon === -1) continue;
      const p = part.slice(0, colon).trim().toLowerCase();
      const v = part.slice(colon + 1).trim();
      if (p && v) inlineDecls[p] = v;
    }
  }

  const computed = {};
  for (const r of matched) {
    Object.assign(computed, r.declarations);
  }
  Object.assign(computed, inlineDecls);

  const defaults = DEFAULT_TAG_BOX[node.tag] || DEFAULT_TAG_BOX.div;
  const margin = {
    top: defaults.margin[0],
    right: defaults.margin[1],
    bottom: defaults.margin[2],
    left: defaults.margin[3],
  };
  const padding = {
    top: defaults.padding[0],
    right: defaults.padding[1],
    bottom: defaults.padding[2],
    left: defaults.padding[3],
  };
  const border = {
    top: defaults.border[0],
    right: defaults.border[1],
    bottom: defaults.border[2],
    left: defaults.border[3],
  };

  if (computed.margin) Object.assign(margin, expandFourSide(computed.margin, margin));
  if (computed['margin-top']) margin.top = parsePx(computed['margin-top']) ?? margin.top;
  if (computed['margin-right']) margin.right = parsePx(computed['margin-right']) ?? margin.right;
  if (computed['margin-bottom']) margin.bottom = parsePx(computed['margin-bottom']) ?? margin.bottom;
  if (computed['margin-left']) margin.left = parsePx(computed['margin-left']) ?? margin.left;

  if (computed.padding) Object.assign(padding, expandFourSide(computed.padding, padding));
  if (computed['padding-top']) padding.top = parsePx(computed['padding-top']) ?? padding.top;
  if (computed['padding-right']) padding.right = parsePx(computed['padding-right']) ?? padding.right;
  if (computed['padding-bottom']) padding.bottom = parsePx(computed['padding-bottom']) ?? padding.bottom;
  if (computed['padding-left']) padding.left = parsePx(computed['padding-left']) ?? padding.left;

  if (computed.border) {
    const bw = parseBorderWidth(computed.border);
    border.top = bw; border.right = bw; border.bottom = bw; border.left = bw;
  }
  if (computed['border-width']) {
    Object.assign(border, expandFourSide(computed['border-width'], border));
  }
  ['top', 'right', 'bottom', 'left'].forEach((side) => {
    if (computed[`border-${side}`]) {
      const bw = parseBorderWidth(computed[`border-${side}`]);
      border[side] = bw;
    }
  });

  const width = computed.width ? parsePx(computed.width) ?? computed.width : 'auto';
  const height = computed.height ? parsePx(computed.height) ?? computed.height : defaults.height;

  const formattedRules = [...matched]
    .reverse()
    .map((r) => ({
      selector: r.selector,
      specificity: r.specificity,
      specificityLabel: `(${r.specificity.join(', ')})`,
      declarations: r.declarations,
    }));

  if (Object.keys(inlineDecls).length > 0) {
    formattedRules.unshift({
      selector: 'element.style (inline)',
      specificity: [1, 0, 0],
      specificityLabel: '(inline)',
      declarations: inlineDecls,
    });
  }

  return {
    rules: formattedRules,
    computed: {
      display: defaults.display,
      ...computed,
    },
    boxModel: {
      margin,
      border,
      padding,
      content: { width, height },
    },
  };
}
