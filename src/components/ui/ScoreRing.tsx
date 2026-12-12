interface ScoreRingProps {
  /** 0-10 */
  score: number;
  size?: number;
  label?: string;
  className?: string;
}

/** Radial inspection score. Pure SVG, server-component safe. */
export function ScoreRing({ score, size = 64, label = 'Autofy', className = '' }: ScoreRingProps) {
  const stroke = Math.max(5, size / 11);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(Math.max(score, 0), 10) / 10;
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label} inspection score ${score} out of 10`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e3e9f3" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#10b981"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-display font-extrabold text-slate-900 tabular" style={{ fontSize: size * 0.3 }}>
          {score.toFixed(1)}
        </span>
        <span className="font-bold uppercase tracking-wider text-slate-400" style={{ fontSize: Math.max(7, size * 0.13) }}>
          {label}
        </span>
      </div>
    </div>
  );
}
