import { useEffect, useRef } from 'react';

// Atmospheric Digital Archive backdrop with subtle drifting particle constellation canvas,
// twilight aurora orbs, halftone sheen, and delicate ambient highlights.
// Honors prefers-reduced-motion and renders strictly behind content (pointer-events: none).

const SPARKLES = [
  { top: '12%', left: '8%', size: 4, delay: '0s', dur: '3.6s' },
  { top: '22%', left: '84%', size: 5, delay: '0.8s', dur: '4.2s' },
  { top: '38%', left: '16%', size: 3, delay: '1.4s', dur: '3.2s' },
  { top: '48%', left: '92%', size: 4, delay: '0.5s', dur: '4.8s' },
  { top: '66%', left: '11%', size: 5, delay: '2.1s', dur: '3.9s' },
  { top: '76%', left: '78%', size: 3, delay: '1.1s', dur: '4.4s' },
  { top: '18%', left: '48%', size: 3, delay: '1.9s', dur: '3.7s' },
  { top: '84%', left: '34%', size: 4, delay: '0.2s', dur: '4.6s' },
];

const PETALS = [
  { top: '6%', left: '14%', dur: '16s', delay: '0s' },
  { top: '10%', left: '72%', dur: '19s', delay: '3s' },
  { top: '30%', left: '88%', dur: '21s', delay: '6s' },
  { top: '46%', left: '22%', dur: '18s', delay: '2s' },
  { top: '62%', left: '64%', dur: '22s', delay: '5s' },
];

export default function AnimeBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    const pointer = { x: 0.5, y: 0.35, active: false };

    const count = 42;
    const particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + (idx % 3) * 0.55,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00008 - Math.random() * 0.00016,
      alpha: 0.2 + Math.random() * 0.45,
      hue: idx % 3 === 0 ? 'sky' : idx % 3 === 1 ? 'violet' : 'amber',
      depth: 0.4 + Math.random() * 0.8,
    }));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      const isDark = document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, width, height);

      const pxOffset = (pointer.x - 0.5) * 26;
      const pyOffset = (pointer.y - 0.5) * 18;

      const screenPts = particles.map((p) => {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -0.04) {
            p.y = 1.04;
            p.x = Math.random();
          }
          if (p.x < -0.04) p.x = 1.04;
          if (p.x > 1.04) p.x = -0.04;
        }
        return {
          sx: p.x * width + pxOffset * p.depth,
          sy: p.y * height + pyOffset * p.depth,
          p,
        };
      });

      // Subtle constellation filaments between nearby particles
      const maxLink = Math.min(130, width * 0.14);
      ctx.lineWidth = 0.7;
      for (let i = 0; i < screenPts.length; i++) {
        const a = screenPts[i];
        for (let j = i + 1; j < screenPts.length; j++) {
          const b = screenPts[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const dist = Math.hypot(dx, dy);
          if (dist < maxLink) {
            const strength = (1 - dist / maxLink) * (isDark ? 0.14 : 0.08);
            ctx.strokeStyle = isDark
              ? `rgba(125, 211, 252, ${strength.toFixed(3)})`
              : `rgba(99, 102, 241, ${strength.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Draw drifting archive motes
      for (const { sx, sy, p } of screenPts) {
        let color;
        if (isDark) {
          color =
            p.hue === 'sky'
              ? `rgba(125, 211, 252, ${p.alpha})`
              : p.hue === 'violet'
                ? `rgba(196, 181, 253, ${p.alpha * 0.9})`
                : `rgba(253, 230, 138, ${p.alpha * 0.72})`;
        } else {
          color =
            p.hue === 'sky'
              ? `rgba(56, 189, 248, ${p.alpha * 0.48})`
              : p.hue === 'violet'
                ? `rgba(139, 92, 246, ${p.alpha * 0.36})`
                : `rgba(244, 114, 182, ${p.alpha * 0.36})`;
        }
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const onPointerMove = (e) => {
      if (width <= 0 || height <= 0) return;
      pointer.x = e.clientX / width;
      pointer.y = e.clientY / height;
      pointer.active = true;
    };

    resize();
    drawFrame();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div className="anime-backdrop" aria-hidden="true">
      {/* Soft aurora glow orbs */}
      <div
        className="anime-orb -left-24 top-8 h-80 w-80 bg-sky-300/55 dark:bg-sky-500/28"
        style={{ animationDuration: '20s' }}
      />
      <div
        className="anime-orb -right-24 top-20 h-96 w-96 bg-pink-300/45 dark:bg-indigo-500/26"
        style={{ animationDuration: '24s', animationDelay: '-6s' }}
      />
      <div
        className="anime-orb bottom-10 left-1/3 h-72 w-72 bg-emerald-200/45 dark:bg-amber-400/12"
        style={{ animationDuration: '22s', animationDelay: '-10s' }}
      />

      {/* Interactive particle constellation layer */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-90" />

      {/* Subtle manga halftone / archival grid sheen */}
      <div className="anime-halftone" />
      <div className="archive-vignette" />

      {/* Delicate twinkling twilight stars (dark mode) */}
      <div className="hidden dark:block">
        {SPARKLES.map((s, idx) => (
          <span
            key={idx}
            className="animate-star-twinkle absolute rounded-full bg-sky-200 shadow-[0_0_8px_rgba(186,230,253,0.85)]"
            style={{
              top: s.top,
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay,
              animationDuration: s.dur,
            }}
          />
        ))}
      </div>

      {/* Ultra-soft sakura petals (light mode) */}
      <div className="block dark:hidden">
        {PETALS.map((p, idx) => (
          <span
            key={idx}
            className="animate-petal absolute h-2.5 w-4 rounded-full bg-gradient-to-br from-pink-200/80 to-pink-300/45 blur-[0.4px]"
            style={{
              top: p.top,
              left: p.left,
              animationDuration: p.dur,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
