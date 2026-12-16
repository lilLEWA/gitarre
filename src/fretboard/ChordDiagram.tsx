import { fingeringNoteNames } from '../theory/chords'

/** Griffbild (senkrecht, tiefe E-Saite links), aus der Griff-Schreibweise "x-7-6-7-8-x" berechnet. */
export function ChordDiagram({ symbol, grip }: { symbol: string; grip: string }) {
  const parts = grip.split('-')
  const frets = parts.map((p) => (p.toLowerCase() === 'x' ? null : Number(p)))
  const fretted = frets.filter((f): f is number => f !== null && f > 0)
  const maxF = fretted.length ? Math.max(...fretted) : 0
  const minF = fretted.length ? Math.min(...fretted) : 1
  const startFret = maxF <= 4 ? 1 : minF
  const rows = 5
  const gap = 22
  const left = 26
  const top = 30
  const w = left + gap * 5 + 18
  const h = top + gap * rows + 34
  const names = fingeringNoteNames(grip, symbol)
  let nameIdx = 0

  return (
    <figure className="chord-diagram">
      <figcaption>{symbol}</figcaption>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Griffbild ${symbol}: ${grip}`}>
        {startFret === 1 ? (
          <rect x={left - 2} y={top - 4} width={gap * 5 + 4} height={5} className="cd-nut" />
        ) : (
          <text x={4} y={top + gap * 0.65} className="cd-fretlabel">
            {startFret}
          </text>
        )}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line key={`f${i}`} x1={left} x2={left + gap * 5} y1={top + i * gap} y2={top + i * gap} className="cd-line" />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <line key={`s${i}`} x1={left + i * gap} x2={left + i * gap} y1={top} y2={top + rows * gap} className="cd-line" />
        ))}
        {frets.map((f, i) => {
          const cx = left + i * gap
          if (f === null)
            return (
              <text key={i} x={cx} y={top - 10} textAnchor="middle" className="cd-mute">
                ×
              </text>
            )
          const label = names[nameIdx++]
          if (f === 0)
            return (
              <g key={i}>
                <circle cx={cx} cy={top - 14} r={5} className="cd-open" />
                <text x={cx} y={top + rows * gap + 18} textAnchor="middle" className="cd-note">
                  {label}
                </text>
              </g>
            )
          const cy = top + (f - startFret + 0.5) * gap
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={8} className="cd-dot" />
              <text x={cx} y={top + rows * gap + 18} textAnchor="middle" className="cd-note">
                {label}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="cd-grip">{grip}</div>
    </figure>
  )
}
