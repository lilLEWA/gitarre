import { parseChord } from './chords'
import { OPEN_MIDI, SEMITONE_LABELS, mod12, parseNote, pcOf } from './notes'
import { scalePositions, scaleTones } from './scales'

export type MarkKind = 'root' | 'chord' | 'scale' | 'blue'

export interface FretMark {
  s: number
  f: number
  pc: number
  name: string
  interval: string
  kind: MarkKind
}

export interface PositionWindow {
  index: number
  minFret: number
  maxFret: number
  /** Genaue Töne dieser Lage (bei Tonleitern) */
  keys: Set<string> | null
}

export interface FretboardModel {
  marks: FretMark[]
  positions: PositionWindow[]
  title: string
  legend: { kind: MarkKind; text: string }[]
}

/** Tonleiter auf dem ganzen Hals. Grundton, Töne des Grundakkords (Terz, Quinte) und Blue Note bekommen eigene Formen. */
export function scaleModel(root: string, scaleId: string, fretCount: number): FretboardModel {
  const tones = scaleTones(root, scaleId)
  const byPc = new Map(tones.map((t) => [t.pc, t]))
  const marks: FretMark[] = []
  for (let s = 1; s <= 6; s++) {
    for (let f = 0; f <= fretCount; f++) {
      const t = byPc.get(mod12(OPEN_MIDI[s] + f))
      if (!t) continue
      const kind: MarkKind =
        t.interval === '1' ? 'root' : t.interval === 'b5' ? 'blue' : ['3', 'b3', '5'].includes(t.interval) ? 'chord' : 'scale'
      marks.push({ s, f, pc: t.pc, name: t.name, interval: t.interval, kind })
    }
  }
  const positions = scalePositions(root, scaleId, fretCount).map((p) => ({
    index: p.index,
    minFret: p.minFret,
    maxFret: p.maxFret,
    keys: new Set(p.notes.map((n) => `${n.s}/${n.f}`)),
  }))
  const legend: FretboardModel['legend'] = [
    { kind: 'root', text: 'Grundton (1)' },
    { kind: 'chord', text: 'Terz und Quinte – Töne des Grundakkords' },
    { kind: 'scale', text: 'weitere Töne der Tonleiter' },
  ]
  if (tones.some((t) => t.interval === 'b5')) legend.push({ kind: 'blue', text: 'Blue Note (b5)' })
  return { marks, positions, title: `${root} ${scaleId}`, legend }
}

/** Akkordtöne / Arpeggio auf dem ganzen Hals. Lagen = Bundbereiche der passenden Pentatonik. */
export function chordModel(symbol: string, fretCount: number): FretboardModel {
  const chord = parseChord(symbol)
  const byPc = new Map(chord.tones.map((t) => [t.pc, t]))
  const marks: FretMark[] = []
  for (let s = 1; s <= 6; s++) {
    for (let f = 0; f <= fretCount; f++) {
      const t = byPc.get(mod12(OPEN_MIDI[s] + f))
      if (!t) continue
      marks.push({ s, f, pc: t.pc, name: t.name, interval: t.interval, kind: t.interval === '1' ? 'root' : 'chord' })
    }
  }
  const minorish = chord.tones.some((t) => t.interval === 'b3')
  const rootName = symbol.match(/^[A-G](#|b)?/)![0]
  const positions = scalePositions(rootName, minorish ? 'minorPent' : 'majorPent', fretCount).map((p) => ({
    index: p.index,
    minFret: Math.max(0, p.minFret - 1),
    maxFret: Math.min(fretCount, p.maxFret + 1),
    keys: null,
  }))
  return {
    marks,
    positions,
    title: symbol,
    legend: [
      { kind: 'root', text: 'Grundton (1)' },
      { kind: 'chord', text: 'weitere Akkordtöne' },
    ],
  }
}

/** Ist eine Markierung in einer der gewählten Lagen? (null = alle Lagen sichtbar) */
export function inPositions(m: { s: number; f: number }, positions: PositionWindow[], selected: number[] | null): boolean {
  if (!selected) return true
  return positions.some(
    (p) =>
      selected.includes(p.index) && (p.keys ? p.keys.has(`${m.s}/${m.f}`) : m.f >= p.minFret && m.f <= p.maxFret),
  )
}

/** Intervall-Beschriftung eines beliebigen Tons relativ zu einem Grundton */
export function intervalLabel(rootName: string, pc: number): string {
  return SEMITONE_LABELS[mod12(pc - pcOf(parseNote(rootName)))]
}
