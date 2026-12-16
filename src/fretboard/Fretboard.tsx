import { useEffect, useRef } from 'react'
import type { FretMark, MarkKind } from '../theory/fretboardMarks'

interface Props {
  fretCount: number
  marks: (FretMark & { dim?: boolean })[]
  labelMode: 'names' | 'intervals'
  /** Bund, zu dem horizontal gescrollt werden soll (z. B. Beginn einer Lage) */
  focusFret?: number | null
  compact?: boolean
}

const STRING_NAMES = ['e', 'B', 'G', 'D', 'A', 'E'] // Saite 1 (oben) bis 6 (unten), wie im Tab
const INLAYS = [3, 5, 7, 9, 15, 17, 19, 21]

/**
 * Griffbrett von der Seite: oben die hohe E-Saite (wie im Tab), links der Sattel.
 * Formen: Grundton = Quadrat, Akkordton = gefüllter Kreis, Tonleiterton = Ring, Blue Note = Raute.
 */
export function Fretboard({ fretCount, marks, labelMode, focusFret, compact }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const fretW = compact ? 50 : 62
  const openW = 66
  const stringGap = compact ? 30 : 36
  const top = 26
  const width = openW + fretCount * fretW + 16
  const height = top + stringGap * 5 + 30
  const x = (f: number) => (f === 0 ? openW - 22 : openW + (f - 0.5) * fretW)
  const y = (s: number) => top + (s - 1) * stringGap

  useEffect(() => {
    const el = scrollRef.current
    if (!el || focusFret == null) return
    const target = Math.max(0, openW + (focusFret - 1) * fretW - 24)
    el.scrollTo({ left: target, behavior: 'smooth' })
  }, [focusFret, fretW])

  return (
    <div className="fretboard-scroll" ref={scrollRef}>
      <svg
        className="fretboard"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Griffbrett"
      >
        <rect x={openW} y={top - 12} width={fretCount * fretW} height={stringGap * 5 + 24} className="fb-wood" rx={4} />
        {INLAYS.filter((f) => f <= fretCount).map((f) => (
          <circle key={f} cx={x(f)} cy={top + stringGap * 2.5} r={6} className="fb-inlay" />
        ))}
        {fretCount >= 12 && (
          <>
            <circle cx={x(12)} cy={top + stringGap * 1.5} r={6} className="fb-inlay" />
            <circle cx={x(12)} cy={top + stringGap * 3.5} r={6} className="fb-inlay" />
          </>
        )}
        <rect x={openW - 5} y={top - 12} width={6} height={stringGap * 5 + 24} className="fb-nut" />
        {Array.from({ length: fretCount }, (_, i) => (
          <line key={i} x1={openW + (i + 1) * fretW} x2={openW + (i + 1) * fretW} y1={top - 12} y2={top + stringGap * 5 + 12} className="fb-fret" />
        ))}
        {STRING_NAMES.map((n, i) => (
          <g key={n + i}>
            <line x1={openW - 40} x2={width - 16} y1={y(i + 1)} y2={y(i + 1)} className="fb-string" strokeWidth={1 + i * 0.45} />
            <text x={4} y={y(i + 1) + 5} className="fb-string-name">
              {n}
            </text>
          </g>
        ))}
        {Array.from({ length: fretCount }, (_, i) => i + 1)
          .filter((f) => INLAYS.includes(f) || f === 12 || f === 1)
          .map((f) => (
            <text key={f} x={x(f)} y={height - 6} className="fb-fret-num" textAnchor="middle">
              {f}
            </text>
          ))}
        {marks.map((m) => (
          <Mark key={`${m.s}/${m.f}`} cx={x(m.f)} cy={y(m.s)} kind={m.kind} dim={m.dim} label={labelMode === 'names' ? m.name : m.interval} />
        ))}
      </svg>
    </div>
  )
}

function Mark({ cx, cy, kind, label, dim }: { cx: number; cy: number; kind: MarkKind; label: string; dim?: boolean }) {
  const r = 14
  return (
    <g className={`mark mark-${kind} ${dim ? 'mark-dim' : ''}`}>
      {kind === 'root' && <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} rx={3} />}
      {kind === 'chord' && <circle cx={cx} cy={cy} r={r} />}
      {kind === 'scale' && <circle cx={cx} cy={cy} r={r - 1.5} />}
      {kind === 'blue' && <polygon points={`${cx},${cy - r - 2} ${cx + r + 2},${cy} ${cx},${cy + r + 2} ${cx - r - 2},${cy}`} />}
      <text x={cx} y={cy + 5} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

export function MarkLegend({ items }: { items: { kind: MarkKind; text: string }[] }) {
  return (
    <ul className="mark-legend">
      {items.map((i) => (
        <li key={i.kind}>
          <svg width={26} height={26} viewBox="-13 -13 26 26" aria-hidden>
            <g className={`mark mark-${i.kind}`}>
              {i.kind === 'root' && <rect x={-10} y={-10} width={20} height={20} rx={2} />}
              {i.kind === 'chord' && <circle r={10} />}
              {i.kind === 'scale' && <circle r={9} />}
              {i.kind === 'blue' && <polygon points="0,-12 12,0 0,12 -12,0" />}
            </g>
          </svg>
          {i.text}
        </li>
      ))}
    </ul>
  )
}
