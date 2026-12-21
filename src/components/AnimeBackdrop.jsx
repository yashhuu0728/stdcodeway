// Pure decorative CSS background layer providing a calm, pleasant anime twilight/sky aesthetic.
// Rendered behind all interactive content with pointer-events: none.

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
  return (
    <div className="anime-backdrop" aria-hidden="true">
      {/* Soft aurora glow orbs */}
      <div
        className="anime-orb -left-24 top-8 h-80 w-80 bg-sky-300/60 dark:bg-sky-500/35"
        style={{ animationDuration: '20s' }}
      />
      <div
        className="anime-orb -right-24 top-20 h-96 w-96 bg-pink-300/55 dark:bg-pink-500/30"
        style={{ animationDuration: '24s', animationDelay: '-6s' }}
      />
      <div
        className="anime-orb bottom-10 left-1/3 h-72 w-72 bg-emerald-200/55 dark:bg-cyan-500/25"
        style={{ animationDuration: '22s', animationDelay: '-10s' }}
      />

      {/* Subtle manga halftone dot overlay */}
      <div className="anime-halftone" />

      {/* Delicate twinkling twilight stars (mostly visible in dark mode) */}
      <div className="hidden dark:block">
        {SPARKLES.map((s, idx) => (
          <span
            key={idx}
            className="animate-star-twinkle absolute rounded-full bg-sky-200 shadow-[0_0_8px_rgba(186,230,253,0.9)]"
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

      {/* Ultra-soft sakura petals (visible subtly in light mode) */}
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
