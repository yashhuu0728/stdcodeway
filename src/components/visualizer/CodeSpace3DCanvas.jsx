import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

// Zero-dependency real-time 3D perspective projection canvas for code logic & DOM layers.
// Supports drag-to-orbit, zoom, auto-orbit, Painter's depth sorting, and live state animation.

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function project3D(x, y, z, cam, w, h) {
  // Rotate around Y (yaw)
  const cosY = Math.cos(cam.yaw);
  const sinY = Math.sin(cam.yaw);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  // Rotate around X (pitch)
  const cosP = Math.cos(cam.pitch);
  const sinP = Math.sin(cam.pitch);
  const y2 = y * cosP - z1 * sinP;
  const z2 = y * sinP + z1 * cosP;

  const dist = 540 / cam.zoom;
  const depth = dist + z2;
  if (depth < 40) return null;
  const scale = (460 / depth) * Math.min(w, h) / 480;
  return {
    sx: w * 0.5 + x1 * scale,
    sy: h * 0.54 - y2 * scale,
    scale,
    depth,
  };
}

function drawPolygon(ctx, pts, fill, stroke, lineWidth = 1) {
  if (pts.some((p) => !p)) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].sx, pts[0].sy);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function buildBoxFaces(cx, baseY, cz, bw, bh, bd, palette, cam, w, h) {
  const hw = bw * 0.5;
  const hd = bd * 0.5;
  const y0 = baseY;
  const y1 = baseY + bh;

  const v = [
    project3D(cx - hw, y0, cz - hd, cam, w, h), // 0 back-left-bottom
    project3D(cx + hw, y0, cz - hd, cam, w, h), // 1 back-right-bottom
    project3D(cx + hw, y0, cz + hd, cam, w, h), // 2 front-right-bottom
    project3D(cx - hw, y0, cz + hd, cam, w, h), // 3 front-left-bottom
    project3D(cx - hw, y1, cz - hd, cam, w, h), // 4 back-left-top
    project3D(cx + hw, y1, cz - hd, cam, w, h), // 5 back-right-top
    project3D(cx + hw, y1, cz + hd, cam, w, h), // 6 front-right-top
    project3D(cx - hw, y1, cz + hd, cam, w, h), // 7 front-left-top
  ];

  if (v.some((p) => !p)) return [];

  const avgDepth = (indices) => indices.reduce((s, i) => s + v[i].depth, 0) / indices.length;

  const faces = [
    { pts: [v[3], v[2], v[6], v[7]], fill: palette.front, depth: avgDepth([3, 2, 6, 7]) },
    { pts: [v[1], v[0], v[4], v[5]], fill: palette.front, depth: avgDepth([1, 0, 4, 5]) },
    { pts: [v[2], v[1], v[5], v[6]], fill: palette.side, depth: avgDepth([2, 1, 5, 6]) },
    { pts: [v[0], v[3], v[7], v[4]], fill: palette.side, depth: avgDepth([0, 3, 7, 4]) },
    { pts: [v[4], v[5], v[6], v[7]], fill: palette.top, depth: avgDepth([4, 5, 6, 7]) },
  ];

  return faces.map((f) => ({
    ...f,
    stroke: palette.stroke,
    lineWidth: palette.lineWidth || 1,
  }));
}

function numericHeight(val, minH = 18, maxH = 112) {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return clamp(22 + Math.abs(val) * 3.4, minH, maxH);
  }
  if (typeof val === 'boolean') return val ? 62 : 24;
  if (typeof val === 'string') return clamp(20 + val.length * 4, minH, 86);
  return 34;
}

function flattenDomLayers(node, depth = 0, out = []) {
  if (!node || out.length >= 24) return out;
  if (node.tag && node.tag !== 'document') {
    out.push({
      id: node.id || `${node.tag}-${out.length}`,
      tag: node.tag,
      label: node.idAttr
        ? `${node.tag}#${node.idAttr}`
        : node.classes?.length
          ? `${node.tag}.${node.classes[0]}`
          : node.tag,
      depth,
      line: node.startLine || 1,
      childrenCount: node.children?.length || 0,
    });
  }
  for (const child of node.children || []) {
    flattenDomLayers(child, depth + 1, out);
  }
  return out;
}

export default function CodeSpace3DCanvas({
  mode = 'code', // 'code' | 'web' | 'system'
  snapshot = null,
  domTree = null,
  systemState = null,
  eventLabel = 'READY',
  compact = false,
}) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const camRef = useRef({
    yaw: 0.62,
    pitch: 0.48,
    zoom: 1.0,
    targetYaw: 0.62,
    targetPitch: 0.48,
    targetZoom: 1.0,
  });
  const dragRef = useRef({ active: false, x: 0, y: 0 });
  const smoothHeightsRef = useRef({});
  const stateRef = useRef({ mode, snapshot, domTree, systemState, eventLabel });
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const autoOrbitRef = useRef(true);

  useEffect(() => {
    stateRef.current = { mode, snapshot, domTree, systemState, eventLabel };
  }, [mode, snapshot, domTree, systemState, eventLabel]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let t = 0;
    let w = 640;
    let h = 420;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(280, Math.floor(rect.width));
      h = Math.max(260, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawGrid = (cam, isDark) => {
      const gridHalf = 180;
      const step = 36;
      ctx.lineWidth = 1;
      for (let g = -gridHalf; g <= gridHalf; g += step) {
        const a1 = project3D(g, -2, -gridHalf, cam, w, h);
        const a2 = project3D(g, -2, gridHalf, cam, w, h);
        if (a1 && a2) {
          ctx.strokeStyle =
            g === 0
              ? isDark
                ? 'rgba(56,189,248,0.28)'
                : 'rgba(37,99,235,0.22)'
              : isDark
                ? 'rgba(148,163,184,0.11)'
                : 'rgba(71,85,105,0.12)';
          ctx.beginPath();
          ctx.moveTo(a1.sx, a1.sy);
          ctx.lineTo(a2.sx, a2.sy);
          ctx.stroke();
        }
        const b1 = project3D(-gridHalf, -2, g, cam, w, h);
        const b2 = project3D(gridHalf, -2, g, cam, w, h);
        if (b1 && b2) {
          ctx.strokeStyle =
            g === 0
              ? isDark
                ? 'rgba(167,139,250,0.28)'
                : 'rgba(124,58,237,0.22)'
              : isDark
                ? 'rgba(148,163,184,0.11)'
                : 'rgba(71,85,105,0.12)';
          ctx.beginPath();
          ctx.moveTo(b1.sx, b1.sy);
          ctx.lineTo(b2.sx, b2.sy);
          ctx.stroke();
        }
      }
    };

    const drawOrbitalRing = (cam, radius, yLevel, color, phaseOffset = 0) => {
      const segments = 48;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= segments; i++) {
        const ang = (i / segments) * Math.PI * 2 + phaseOffset;
        const p = project3D(Math.cos(ang) * radius, yLevel, Math.sin(ang) * radius, cam, w, h);
        if (!p) continue;
        if (!started) {
          ctx.moveTo(p.sx, p.sy);
          started = true;
        } else {
          ctx.lineTo(p.sx, p.sy);
        }
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    };

    const renderFrame = () => {
      t += prefersReduced ? 0 : 0.018;
      const cam = camRef.current;

      if (autoOrbitRef.current && !dragRef.current.active && !prefersReduced) {
        cam.targetYaw += 0.004;
      }

      cam.yaw += (cam.targetYaw - cam.yaw) * 0.1;
      cam.pitch += (cam.targetPitch - cam.pitch) * 0.1;
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.12;

      const isDark = document.documentElement.classList.contains('dark');
      const { mode: activeMode, snapshot: snap, domTree: tree, systemState: sysState, eventLabel: ev } = stateRef.current;

      const lerpHeight = (key, target) => {
        const map = smoothHeightsRef.current;
        const prev = map[key];
        const next = prev === undefined ? target : prev + (target - prev) * (prefersReduced ? 1 : 0.16);
        map[key] = next;
        return next;
      };

      // Atmospheric background gradient
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.36, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      if (isDark) {
        bg.addColorStop(0, '#121d3d');
        bg.addColorStop(0.55, '#090f22');
        bg.addColorStop(1, '#040712');
      } else {
        bg.addColorStop(0, '#eef4ff');
        bg.addColorStop(0.6, '#e2e8f6');
        bg.addColorStop(1, '#d3dcef');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Perspective floor grid
      drawGrid(cam, isDark);

      // Event-reactive orbital halo
      const evUpper = String(ev || '').toUpperCase();
      const ringColor = evUpper.includes('SWAP')
        ? 'rgba(251, 191, 36, 0.52)'
        : evUpper.includes('LOOP')
          ? 'rgba(167, 139, 250, 0.48)'
          : evUpper.includes('FALSE') || evUpper.includes('ERR')
            ? 'rgba(251, 113, 133, 0.5)'
            : evUpper.includes('TRUE') || evUpper.includes('UPDATE') || evUpper.includes('DONE')
              ? 'rgba(52, 211, 153, 0.48)'
              : isDark
                ? 'rgba(56, 189, 248, 0.3)'
                : 'rgba(59, 130, 246, 0.28)';

      drawOrbitalRing(cam, 146 + Math.sin(t * 2) * 3, 2, ringColor, t * 0.4);

      const drawables = []; // { depth, draw: () => void }
      const labels = []; // { sx, sy, text, color, bg }

      if (activeMode === 'system') {
        // 3D OS System & Filesystem State Visualization (Linux / Windows)
        const entries = Array.isArray(sysState?.entries) ? sysState.entries.slice(0, 10) : [];
        const osLabel = sysState?.os === 'windows' ? 'Windows CMD' : 'Linux Bash';
        const cwdLabel = sysState?.cwd || '/';
        const coreH = lerpHeight('sys-core', 46 + Math.sin(t * 2) * 4);
        const corePal =
          sysState?.os === 'windows'
            ? { front: 'rgba(56,189,248,0.72)', side: 'rgba(3,105,161,0.65)', top: 'rgba(186,230,253,0.92)', stroke: '#e0f2fe', lineWidth: 1.4 }
            : { front: 'rgba(16,185,129,0.72)', side: 'rgba(4,120,87,0.65)', top: 'rgba(110,231,183,0.92)', stroke: '#d1fae5', lineWidth: 1.4 };

        for (const face of buildBoxFaces(0, 0, 0, 42, coreH, 42, corePal, cam, w, h)) {
          drawables.push({
            depth: face.depth,
            draw: () => drawPolygon(ctx, face.pts, face.fill, face.stroke, face.lineWidth),
          });
        }
        const coreLbl = project3D(0, coreH + 18, 0, cam, w, h);
        if (coreLbl) {
          labels.push({
            sx: coreLbl.sx,
            sy: coreLbl.sy,
            text: `${osLabel} • ${cwdLabel}`.slice(0, 26),
            color: '#f8fafc',
            bg: sysState?.os === 'windows' ? 'rgba(3,105,161,0.9)' : 'rgba(5,150,105,0.9)',
          });
        }

        const ringR = 104;
        entries.forEach((item, idx) => {
          const ang = (idx / Math.max(1, entries.length)) * Math.PI * 2 + t * 0.16;
          const x = Math.cos(ang) * ringR;
          const z = Math.sin(ang) * ringR;
          const targetH = item.isDir ? 48 : 26 + ((idx * 7) % 18);
          const nh = lerpHeight(`fs-${item.name}`, targetH);
          const pal = item.isDir
            ? { front: 'rgba(251,191,36,0.74)', side: 'rgba(180,83,9,0.66)', top: 'rgba(253,230,138,0.92)', stroke: '#fef3c7' }
            : { front: 'rgba(139,92,246,0.68)', side: 'rgba(109,40,217,0.58)', top: 'rgba(196,181,253,0.88)', stroke: '#ede9fe' };

          // Animated edge connecting node to OS root kernel
          drawables.push({
            depth: z + 200,
            draw: () => {
              const p1 = project3D(0, coreH * 0.65, 0, cam, w, h);
              const p2 = project3D(x, nh * 0.7, z, cam, w, h);
              if (!p1 || !p2) return;
              ctx.beginPath();
              ctx.moveTo(p1.sx, p1.sy);
              ctx.lineTo(p2.sx, p2.sy);
              ctx.strokeStyle = isDark ? 'rgba(125,211,252,0.28)' : 'rgba(59,130,246,0.24)';
              ctx.lineWidth = 1.4;
              ctx.stroke();

              // Data packet pulse traveling along edge
              const u = (t * 0.8 + idx * 0.27) % 1;
              const px = p1.sx + (p2.sx - p1.sx) * u;
              const py = p1.sy + (p2.sy - p1.sy) * u;
              ctx.fillStyle = item.isDir ? 'rgba(253,224,71,0.95)' : 'rgba(56,189,248,0.95)';
              ctx.beginPath();
              ctx.arc(px, py, 2.6, 0, Math.PI * 2);
              ctx.fill();
            },
          });

          for (const face of buildBoxFaces(x, 0, z, 22, nh, 22, pal, cam, w, h)) {
            drawables.push({
              depth: face.depth,
              draw: () => drawPolygon(ctx, face.pts, face.fill, face.stroke, 1),
            });
          }

          const lp = project3D(x, nh + 14, z, cam, w, h);
          if (lp) {
            labels.push({
              sx: lp.sx,
              sy: lp.sy,
              text: `${item.isDir ? '📁' : '📄'} ${item.name}`.slice(0, 16),
              color: isDark ? '#f8fafc' : '#0f172a',
              bg: isDark ? 'rgba(15,23,42,0.82)' : 'rgba(255,255,255,0.88)',
            });
          }
        });
      } else if (activeMode === 'web') {
        const layers = flattenDomLayers(tree);
        const items = layers.length
          ? layers
          : [
              { id: 'd0', tag: 'html', label: 'html', depth: 0 },
              { id: 'd1', tag: 'body', label: 'body', depth: 1 },
              { id: 'd2', tag: 'main', label: 'main.card', depth: 2 },
              { id: 'd3', tag: 'h1', label: 'h1', depth: 3 },
            ];

        const layerColors = [
          { front: 'rgba(56,189,248,0.45)', side: 'rgba(14,165,233,0.38)', top: 'rgba(125,211,252,0.58)', stroke: 'rgba(186,230,253,0.85)' },
          { front: 'rgba(139,92,246,0.45)', side: 'rgba(109,40,217,0.38)', top: 'rgba(196,181,253,0.58)', stroke: 'rgba(221,214,254,0.85)' },
          { front: 'rgba(244,114,182,0.42)', side: 'rgba(219,39,119,0.35)', top: 'rgba(249,168,212,0.56)', stroke: 'rgba(252,231,243,0.85)' },
          { front: 'rgba(52,211,153,0.44)', side: 'rgba(5,150,105,0.36)', top: 'rgba(110,231,183,0.58)', stroke: 'rgba(209,250,229,0.85)' },
          { front: 'rgba(251,191,36,0.42)', side: 'rgba(217,119,6,0.35)', top: 'rgba(253,230,138,0.58)', stroke: 'rgba(254,243,199,0.85)' },
        ];

        const maxShown = Math.min(items.length, 10);
        for (let i = 0; i < maxShown; i++) {
          const item = items[i];
          const yBase = i * 19 + Math.sin(t * 1.6 + i * 0.5) * 2;
          const bw = Math.max(58, 178 - item.depth * 20);
          const bd = Math.max(46, 134 - item.depth * 14);
          const pal = layerColors[item.depth % layerColors.length];
          const faces = buildBoxFaces(0, yBase, 0, bw, 9, bd, pal, cam, w, h);
          for (const face of faces) {
            drawables.push({
              depth: face.depth,
              draw: () => drawPolygon(ctx, face.pts, face.fill, face.stroke, 1),
            });
          }
          const lp = project3D(bw * 0.5 + 14, yBase + 6, 0, cam, w, h);
          if (lp) {
            labels.push({
              sx: lp.sx,
              sy: lp.sy,
              text: `<${item.label}>`,
              color: isDark ? '#f8fafc' : '#0f172a',
              bg: isDark ? 'rgba(9,15,34,0.78)' : 'rgba(255,255,255,0.86)',
            });
          }
        }
      } else {
        // Code Execution 3D Scene (variables, arrays, call stack, data structures)
        const rawVars = snap?.vars;
        const vars = Array.isArray(rawVars)
          ? rawVars
          : rawVars && typeof rawVars === 'object'
            ? Object.values(rawVars)
            : Array.isArray(snap?.variables)
              ? snap.variables
              : [];
        const arrays = Array.isArray(snap?.arrays) ? snap.arrays : [];
        const stack = Array.isArray(snap?.stack)
          ? snap.stack
          : Array.isArray(snap?.callStack)
            ? snap.callStack
            : [];
        const dsList = Array.isArray(snap?.dataStructures) ? snap.dataStructures : [];

        // 1. Call Stack Platforms along left-back axis
        if (stack.length > 0) {
          const frameCount = Math.min(stack.length, 6);
          for (let i = 0; i < frameCount; i++) {
            const frame = stack[i];
            const isTop = Boolean(frame.active ?? i === stack.length - 1);
            const yBase = 6 + i * 24;
            const pal = isTop
              ? { front: 'rgba(236,72,153,0.58)', side: 'rgba(190,24,93,0.48)', top: 'rgba(249,168,212,0.74)', stroke: 'rgba(253,242,248,0.92)' }
              : { front: 'rgba(99,102,241,0.38)', side: 'rgba(67,56,202,0.32)', top: 'rgba(165,180,252,0.52)', stroke: 'rgba(199,210,254,0.75)' };
            const faces = buildBoxFaces(-96, yBase, -66, 94, 11, 58, pal, cam, w, h);
            for (const face of faces) {
              drawables.push({
                depth: face.depth,
                draw: () => drawPolygon(ctx, face.pts, face.fill, face.stroke, 1.1),
              });
            }
            const rawLabel = frame.fn || frame.name || 'main()';
            const retSuffix = frame.returnValue != null ? ` → ${frame.returnValue}` : '';
            const lp = project3D(-96, yBase + 18, -66, cam, w, h);
            if (lp) {
              labels.push({
                sx: lp.sx,
                sy: lp.sy,
                text: `${rawLabel}${retSuffix}`.slice(0, 22),
                color: isTop ? '#fdf2f8' : isDark ? '#e0e7ff' : '#1e1b4b',
                bg: isTop ? 'rgba(190,24,93,0.88)' : isDark ? 'rgba(15,23,42,0.8)' : 'rgba(255,255,255,0.86)',
              });
            }
          }
        }

        // 2. Primary 3D Array / List Towers along front center
        if (arrays.length > 0) {
          const arr = arrays[0];
          const vals = Array.isArray(arr.values) ? arr.values.flat().slice(0, 10) : [];
          const count = vals.length;
          const spacing = count > 6 ? 26 : 32;
          const startX = -((count - 1) * spacing) * 0.5;
          const changedIndices = new Set(
            Object.keys(arr.changedCells || {}).map((k) => Number(k))
          );
          const isSwapOp = arr.op === 'swap' || evUpper.includes('SWAP');
          const swappedIndices = new Set(isSwapOp ? arr.activeIndices || [] : []);
          const activeIndices = new Set(arr.activeIndices || []);
          const maxNum = Math.max(
            1,
            ...vals.map((v) => (typeof v === 'number' ? Math.abs(v) : 10))
          );

          // Invert pointers map { i: 2, j: 3 } -> { 2: ['i'], 3: ['j'] }
          const ptrsByIndex = {};
          if (arr.pointers && typeof arr.pointers === 'object') {
            for (const [pk, pv] of Object.entries(arr.pointers)) {
              if (typeof pv === 'number') {
                if (!ptrsByIndex[pv]) ptrsByIndex[pv] = [];
                ptrsByIndex[pv].push(pk);
              } else if (Array.isArray(pv)) {
                ptrsByIndex[pk] = pv;
              }
            }
          }

          const swapPts = [];
          for (let i = 0; i < count; i++) {
            const raw = vals[i];
            const targetBarH =
              typeof raw === 'number'
                ? clamp(16 + (Math.abs(raw) / maxNum) * 96, 16, 118)
                : 42;
            const barH = lerpHeight(`arr-${arr.name || 'a'}-${i}`, targetBarH);
            const x = startX + i * spacing;
            const z = 28;
            const isSwap = swappedIndices.has(i);
            const isChanged = changedIndices.has(i) || (!isSwap && activeIndices.has(i));
            const pulse = isSwap || isChanged ? Math.sin(t * 7) * 3 : 0;

            const pal = isSwap
              ? { front: 'rgba(245,158,11,0.84)', side: 'rgba(180,83,9,0.74)', top: 'rgba(253,230,138,0.95)', stroke: 'rgba(254,243,199,0.95)', lineWidth: 1.4 }
              : isChanged
                ? { front: 'rgba(16,185,129,0.8)', side: 'rgba(4,120,87,0.7)', top: 'rgba(110,231,183,0.94)', stroke: 'rgba(209,250,229,0.95)', lineWidth: 1.4 }
                : { front: 'rgba(56,189,248,0.68)', side: 'rgba(2,132,199,0.62)', top: 'rgba(125,211,252,0.88)', stroke: 'rgba(186,230,253,0.82)' };

            const faces = buildBoxFaces(x, 0, z, 20, barH + pulse, 20, pal, cam, w, h);
            for (const face of faces) {
              drawables.push({
                depth: face.depth,
                draw: () => drawPolygon(ctx, face.pts, face.fill, face.stroke, face.lineWidth),
              });
            }

            if (isSwap) {
              swapPts.push({ x, y: barH + 18, z });
            }

            const topPt = project3D(x, barH + 12 + pulse, z, cam, w, h);
            if (topPt) {
              labels.push({
                sx: topPt.sx,
                sy: topPt.sy,
                text: String(raw),
                color: isDark ? '#ffffff' : '#0f172a',
                bg: isSwap ? 'rgba(217,119,6,0.88)' : isDark ? 'rgba(9,15,34,0.76)' : 'rgba(255,255,255,0.84)',
              });
            }

            // Index pointer beacons (i, j, mid, etc.)
            const ptrs = ptrsByIndex[i];
            if (ptrs && ptrs.length > 0) {
              const bp = project3D(x, barH + 31 + Math.sin(t * 4) * 3, z, cam, w, h);
              if (bp) {
                labels.push({
                  sx: bp.sx,
                  sy: bp.sy,
                  text: ptrs.join(','),
                  color: '#fffbeb',
                  bg: 'rgba(139,92,246,0.92)',
                });
              }
            }
          }

          // Animated swap arc beam + glowing traveling data packet between swapped bars
          if (swapPts.length >= 2) {
            const pA = swapPts[0];
            const pB = swapPts[1];
            drawables.push({
              depth: 0,
              draw: () => {
                ctx.beginPath();
                for (let s = 0; s <= 18; s++) {
                  const u = s / 18;
                  const ax = pA.x + (pB.x - pA.x) * u;
                  const az = pA.z + (pB.z - pA.z) * u;
                  const ay = pA.y + (pB.y - pA.y) * u + Math.sin(u * Math.PI) * 38;
                  const sp = project3D(ax, ay, az, cam, w, h);
                  if (!sp) continue;
                  if (s === 0) ctx.moveTo(sp.sx, sp.sy);
                  else ctx.lineTo(sp.sx, sp.sy);
                }
                ctx.strokeStyle = 'rgba(251,191,36,0.95)';
                ctx.lineWidth = 2.8;
                ctx.stroke();

                const pu = (t * 1.4) % 1;
                const px3 = pA.x + (pB.x - pA.x) * pu;
                const pz3 = pA.z + (pB.z - pA.z) * pu;
                const py3 = pA.y + (pB.y - pA.y) * pu + Math.sin(pu * Math.PI) * 38;
                const spark = project3D(px3, py3, pz3, cam, w, h);
                if (spark) {
                  ctx.fillStyle = '#fef08a';
                  ctx.beginPath();
                  ctx.arc(spark.sx, spark.sy, 4.2, 0, Math.PI * 2);
                  ctx.fill();
                }
              },
            });
          }
        }

        // 3. Variable Memory Monolith Cubes along right-back arc
        const displayVars = vars.filter((v) => v.type !== 'array' && v.type !== 'matrix').slice(0, 8);
        displayVars.forEach((v, idx) => {
          const cols = Math.min(4, Math.max(1, displayVars.length));
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const x = arrays.length > 0 ? 58 + col * 36 : stack.length > 0 ? 56 + col * 40 : -((cols - 1) * 44) * 0.5 + col * 44;
          const z = arrays.length > 0 || stack.length > 0 ? -64 + row * 42 : -20 + row * 46;
          const numericCandidate = typeof v.value === 'number' ? v.value : Number(String(v.value).replace(/"/g, ''));
          const valForHeight = Number.isFinite(numericCandidate) ? numericCandidate : v.value;
          const targetHVal = numericHeight(valForHeight, 18, arrays.length > 0 ? 64 : 92);
          const hVal = lerpHeight(`var-${v.name}`, targetHVal);
          const bob = v.changed || v.isNew ? Math.sin(t * 6) * 4 : Math.sin(t * 1.8 + idx) * 1.5;

          const pal = v.changed || v.isNew
            ? { front: 'rgba(16,185,129,0.82)', side: 'rgba(5,150,105,0.72)', top: 'rgba(110,231,183,0.96)', stroke: 'rgba(236,253,245,0.95)', lineWidth: 1.5 }
            : { front: 'rgba(139,92,246,0.6)', side: 'rgba(109,40,217,0.52)', top: 'rgba(196,181,253,0.8)', stroke: 'rgba(221,214,254,0.8)' };

          const faces = buildBoxFaces(x, 0, z, 24, hVal + bob, 24, pal, cam, w, h);
          for (const face of faces) {
            drawables.push({
              depth: face.depth,
              draw: () => drawPolygon(ctx, face.pts, face.fill, face.stroke, face.lineWidth),
            });
          }

          const lp = project3D(x, hVal + 14 + bob, z, cam, w, h);
          if (lp) {
            labels.push({
              sx: lp.sx,
              sy: lp.sy,
              text: `${v.name}=${String(v.value).slice(0, 10)}`,
              color: v.changed || v.isNew ? '#ecfdf5' : isDark ? '#eef2ff' : '#1e1b4b',
              bg: v.changed || v.isNew ? 'rgba(5,150,105,0.88)' : isDark ? 'rgba(15,23,42,0.78)' : 'rgba(255,255,255,0.86)',
            });
          }
        });

        // 4. Connected Data Structure Nodes (Stack, Queue, LinkedList, Tree)
        if (dsList.length > 0) {
          const ds = dsList[0];
          if (ds.kind === 'linkedlist' || ds.kind === 'stack' || ds.kind === 'queue') {
            const nodes = (ds.items || []).slice(0, 7);
            nodes.forEach((item, i) => {
              const x = -((nodes.length - 1) * 38) * 0.5 + i * 38;
              const y = ds.kind === 'stack' ? i * 24 : 18 + Math.sin(t * 2 + i) * 3;
              const z = ds.kind === 'stack' ? 76 : 82;
              const pal =
                i === 0
                  ? { front: 'rgba(244,114,182,0.76)', side: 'rgba(190,24,93,0.68)', top: 'rgba(251,207,232,0.94)', stroke: '#fdf2f8' }
                  : { front: 'rgba(45,212,191,0.66)', side: 'rgba(15,118,110,0.6)', top: 'rgba(153,246,228,0.88)', stroke: '#ccfbf1' };
              const faces = buildBoxFaces(ds.kind === 'stack' ? 0 : x, y, z, 22, 18, 22, pal, cam, w, h);
              for (const face of faces) {
                drawables.push({
                  depth: face.depth,
                  draw: () => drawPolygon(ctx, face.pts, face.fill, face.stroke, 1.1),
                });
              }
              if (ds.kind !== 'stack' && i < nodes.length - 1) {
                const nextX = x + 38;
                drawables.push({
                  depth: z + 2,
                  draw: () => {
                    const p1 = project3D(x + 11, y + 9, z, cam, w, h);
                    const p2 = project3D(nextX - 11, 18 + Math.sin(t * 2 + i + 1) * 3 + 9, z, cam, w, h);
                    if (!p1 || !p2) return;
                    ctx.beginPath();
                    ctx.moveTo(p1.sx, p1.sy);
                    ctx.lineTo(p2.sx, p2.sy);
                    ctx.strokeStyle = 'rgba(94,234,212,0.85)';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                  },
                });
              }
              const lp = project3D(ds.kind === 'stack' ? 0 : x, y + 28, z, cam, w, h);
              if (lp) {
                labels.push({
                  sx: lp.sx,
                  sy: lp.sy,
                  text: String(item).slice(0, 8),
                  color: '#f8fafc',
                  bg: 'rgba(15,118,110,0.82)',
                });
              }
            });
          } else if (ds.kind === 'tree' && ds.root) {
            const walk = (node, x, y, z, spread, depth = 0) => {
              if (!node || depth > 3) return;
              const pal = depth === 0
                ? { front: 'rgba(251,191,36,0.82)', side: 'rgba(180,83,9,0.72)', top: 'rgba(254,240,138,0.95)', stroke: '#fffbeb' }
                : { front: 'rgba(56,189,248,0.72)', side: 'rgba(3,105,161,0.65)', top: 'rgba(186,230,253,0.9)', stroke: '#e0f2fe' };
              const faces = buildBoxFaces(x, y, z, 20, 18, 20, pal, cam, w, h);
              for (const face of faces) {
                drawables.push({
                  depth: face.depth,
                  draw: () => drawPolygon(ctx, face.pts, face.fill, face.stroke, 1.1),
                });
              }
              const lp = project3D(x, y + 26, z, cam, w, h);
              if (lp) {
                labels.push({ sx: lp.sx, sy: lp.sy, text: String(node.val), color: '#f8fafc', bg: 'rgba(3,105,161,0.82)' });
              }
              if (node.left) {
                const lx = x - spread;
                const ly = y - 34;
                const lz = z + 18;
                drawables.push({
                  depth: z + 50,
                  draw: () => {
                    const p1 = project3D(x, y + 8, z, cam, w, h);
                    const p2 = project3D(lx, ly + 8, lz, cam, w, h);
                    if (!p1 || !p2) return;
                    ctx.beginPath();
                    ctx.moveTo(p1.sx, p1.sy);
                    ctx.lineTo(p2.sx, p2.sy);
                    ctx.strokeStyle = 'rgba(125,211,252,0.8)';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                  },
                });
                walk(node.left, lx, ly, lz, Math.max(28, spread * 0.54), depth + 1);
              }
              if (node.right) {
                const rx = x + spread;
                const ry = y - 34;
                const rz = z - 14;
                drawables.push({
                  depth: z + 50,
                  draw: () => {
                    const p1 = project3D(x, y + 8, z, cam, w, h);
                    const p2 = project3D(rx, ry + 8, rz, cam, w, h);
                    if (!p1 || !p2) return;
                    ctx.beginPath();
                    ctx.moveTo(p1.sx, p1.sy);
                    ctx.lineTo(p2.sx, p2.sy);
                    ctx.strokeStyle = 'rgba(125,211,252,0.8)';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                  },
                });
                walk(node.right, rx, ry, rz, Math.max(28, spread * 0.54), depth + 1);
              }
            };
            walk(ds.root, 0, 108, 0, 74, 0);
          }
        }

        // Empty-scene calm geometric totem
        if (vars.length === 0 && arrays.length === 0 && stack.length === 0 && dsList.length === 0) {
          const coreH = 42 + Math.sin(t * 2.2) * 8;
          const faces = buildBoxFaces(
            0,
            10,
            0,
            48,
            coreH,
            48,
            { front: 'rgba(56,189,248,0.52)', side: 'rgba(99,102,241,0.48)', top: 'rgba(186,230,253,0.75)', stroke: 'rgba(224,242,254,0.85)' },
            cam,
            w,
            h
          );
          for (const face of faces) {
            drawables.push({
              depth: face.depth,
              draw: () => drawPolygon(ctx, face.pts, face.fill, face.stroke, 1.2),
            });
          }
          const lp = project3D(0, coreH + 26, 0, cam, w, h);
          if (lp) {
            labels.push({
              sx: lp.sx,
              sy: lp.sy,
              text: 'Press Play or edit code',
              color: isDark ? '#e0f2fe' : '#0f172a',
              bg: isDark ? 'rgba(9,15,34,0.75)' : 'rgba(255,255,255,0.85)',
            });
          }
        }
      }

      // Painter's algorithm depth sort (farthest first)
      drawables.sort((a, b) => b.depth - a.depth);
      for (const item of drawables) {
        item.draw();
      }

      // Crisp floating pill labels
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const lb of labels) {
        const metrics = ctx.measureText(lb.text);
        const padX = 6;
        const bw = metrics.width + padX * 2;
        const bh = 18;
        ctx.fillStyle = lb.bg;
        ctx.beginPath();
        ctx.roundRect(lb.sx - bw * 0.5, lb.sy - bh * 0.5, bw, bh, 5);
        ctx.fill();
        ctx.fillStyle = lb.color;
        ctx.fillText(lb.text, lb.sx, lb.sy + 0.5);
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onPointerDown = (e) => {
      dragRef.current = { active: true, x: e.clientX, y: e.clientY };
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      dragRef.current.x = e.clientX;
      dragRef.current.y = e.clientY;
      camRef.current.targetYaw += dx * 0.01;
      camRef.current.targetPitch = clamp(camRef.current.targetPitch + dy * 0.008, 0.14, 1.15);
    };

    const onPointerUp = (e) => {
      dragRef.current.active = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };

    const onWheel = (e) => {
      e.preventDefault();
      camRef.current.targetZoom = clamp(
        camRef.current.targetZoom - e.deltaY * 0.001,
        0.65,
        1.75
      );
    };

    resize();
    renderFrame();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, []);

  const resetCamera = () => {
    camRef.current.targetYaw = 0.62;
    camRef.current.targetPitch = 0.48;
    camRef.current.targetZoom = 1.0;
  };

  return (
    <div
      ref={wrapRef}
      className={`relative w-full overflow-hidden rounded-3xl border border-slate-200/80 shadow-xl dark:border-sky-400/20 ${
        expanded ? 'h-[560px]' : compact ? 'h-[320px]' : 'h-[420px] sm:h-[460px]'
      }`}
    >
      <canvas
        ref={canvasRef}
        id="visualizer-3d-canvas"
        aria-label="Interactive 3D code visualization canvas"
        className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />

      {/* Top HUD */}
      <div className="pointer-events-none absolute left-4 right-4 top-4 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/65 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-widest text-sky-200 backdrop-blur-md">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <span>
            {mode === 'system'
              ? '3D OS State'
              : mode === 'web'
                ? '3D DOM Layers'
                : '3D Execution Space'}
          </span>
          <span className="opacity-40">•</span>
          <span className="text-amber-300">{eventLabel}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/20 bg-slate-950/65 p-1 text-slate-200 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setAutoOrbit((v) => !v)}
            title={autoOrbit ? 'Pause camera orbit' : 'Auto-orbit camera'}
            aria-label={autoOrbit ? 'Pause camera orbit' : 'Auto-orbit camera'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-white/15"
          >
            {autoOrbit ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              camRef.current.targetZoom = clamp(camRef.current.targetZoom + 0.16, 0.65, 1.75);
            }}
            title="Zoom in"
            aria-label="Zoom in"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-white/15"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              camRef.current.targetZoom = clamp(camRef.current.targetZoom - 0.16, 0.65, 1.75);
            }}
            title="Zoom out"
            aria-label="Zoom out"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-white/15"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={resetCamera}
            title="Reset camera angle"
            aria-label="Reset camera angle"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-white/15"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          {!compact && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? 'Compact canvas' : 'Expand canvas'}
              aria-label={expanded ? 'Compact canvas' : 'Expand canvas'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-white/15"
            >
              {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Bottom hint */}
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] font-medium text-slate-300/80">
        <span className="rounded-md bg-slate-950/55 px-2 py-0.5 backdrop-blur-sm">
          Drag to orbit • Scroll to zoom
        </span>
        {mode === 'code' && (snapshot?.output?.length > 0 || snapshot?.stdout) ? (
          <span className="max-w-[55%] truncate rounded-md bg-slate-950/70 px-2 py-0.5 font-mono text-emerald-300 backdrop-blur-sm">
            stdout:{' '}
            {Array.isArray(snapshot?.output)
              ? snapshot.output.join(' ↵ ')
              : String(snapshot.stdout).replace(/\n/g, ' ↵ ')}
          </span>
        ) : null}
      </div>
    </div>
  );
}
