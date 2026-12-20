export default function XpPopLayer({ pops = [] }) {
  if (!pops.length) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-6 z-40 flex flex-col items-center"
    >
      {pops.map((pop) => (
        <div
          key={pop.id}
          style={{ left: `${pop.x ?? 50}%` }}
          className={`animate-xp-pop absolute whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-extrabold shadow-lg ${
            pop.tone === 'combo'
              ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-500 text-white'
              : pop.tone === 'error'
                ? 'bg-rose-600 text-white'
                : 'bg-emerald-500 text-white'
          }`}
        >
          {pop.text}
        </div>
      ))}
    </div>
  );
}
