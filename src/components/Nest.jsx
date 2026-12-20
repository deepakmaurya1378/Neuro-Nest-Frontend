/* eslint-disable react/prop-types */
// The Neuro Nest motif: a woven nest, optionally holding eggs (one colour per egg).
const STRANDS = Array.from({ length: 15 }, (_, i) => {
  const wobble = (n) => ((i * 37 + n * 23) % 17) - 8; // fixed "random" so the weave never changes
  const depth = 112 + i * 6.2;
  return {
    d: `M${24 + i * 2.4 + wobble(1)} ${100 + i * 2.2 + wobble(2)} C${62 + wobble(3)} ${depth + 34}, ${258 + wobble(4)} ${depth + 30}, ${296 - i * 2.4 + wobble(5)} ${100 + i * 2.2 + wobble(6)}`,
    opacity: 0.35 + ((i * 7) % 10) / 18,
  };
});

export default function Nest({ eggs = [], bowl = '#0d2522', className = '' }) {
  const shown = eggs.slice(0, 7);
  return (
    <svg viewBox="0 0 320 220" className={className} fill="none" aria-hidden="true">
      <ellipse cx="160" cy="106" rx="136" ry="26" fill={bowl} />
      <ellipse cx="160" cy="104" rx="134" ry="27" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      <ellipse cx="161" cy="102" rx="128" ry="23" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
      {shown.map((fill, i) => {
        const offset = i - (shown.length - 1) / 2;
        const x = 160 + offset * 31;
        const y = 92 + (i % 2) * 7 - Math.abs(offset) * 1.5;
        return (
          <g key={i} transform={`rotate(${offset * 5} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx="19" ry="25" fill={fill} />
            <ellipse cx={x - 6} cy={y - 10} rx="5" ry="8" fill="#fff" opacity="0.35" />
          </g>
        );
      })}
      <path d="M26 104 C44 226, 276 226, 294 104 C262 140, 58 140, 26 104Z" fill={bowl} />
      {STRANDS.map(({ d, opacity }) => (
        <path key={d} d={d} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity={opacity} />
      ))}
    </svg>
  );
}
