import { useEffect, useRef } from 'react';

const COLORS = ['#2563EB', '#7C3AED', '#10B981', '#F59E0B', '#EC4899', '#38BDF8'];

export default function ConfettiCanvas({ burstKey }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!burstKey) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 110 }).map(() => {
      const fromLeft = Math.random() < 0.5;
      return {
        x: fromLeft ? canvas.width * (0.15 + Math.random() * 0.2) : canvas.width * (0.65 + Math.random() * 0.2),
        y: canvas.height * 0.35 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 11 + (fromLeft ? 3 : -3),
        vy: -Math.random() * 11 - 5,
        size: 6 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.24,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
        alpha: 1,
      };
    });

    let rafId;
    let frame = 0;
    const maxFrames = 140;

    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28; // Gravity
        p.vx *= 0.99; // Gentle air drag
        p.rotation += p.vr;
        if (frame > 85) {
          p.alpha = Math.max(0, 1 - (frame - 85) / (maxFrames - 85));
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (frame < maxFrames) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90]"
    />
  );
}
