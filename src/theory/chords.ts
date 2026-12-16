import { type FretPos, type SpelledNote, midiAt, mod12, noteName, parseNote, pcOf, transpose } from './notes'

export interface ChordQuality {
  id: string
  name: string
  intervals: string[]
}

/** Akkordtypen. Das Kürzel ist die Schreibweise hinter dem Grundton (Am7 -> "m7"). */
export const CHORD_QUALITIES: ChordQuality[] = [
  { id: '', name: 'Dur', intervals: ['1', '3', '5'] },
  { id: 'm', name: 'Moll', intervals: ['1', 'b3', '5'] },
  { id: '5', name: 'Powerchord', intervals: ['1', '5'] },
  { id: 'dim', name: 'vermindert', intervals: ['1', 'b3', 'b5'] },
  { id: 'aug', name: 'übermäßig', intervals: ['1', '3', '#5'] },
  { id: 'sus2', name: 'sus2', intervals: ['1', '2', '5'] },
  { id: 'sus4', name: 'sus4', intervals: ['1', '4', '5'] },
  { id: '6', name: 'Sext', intervals: ['1', '3', '5', '6'] },
  { id: 'm6', name: 'Moll-Sext', intervals: ['1', 'b3', '5', '6'] },
  { id: '7', name: 'Dominant-Sept', intervals: ['1', '3', '5', 'b7'] },
  { id: 'maj7', name: 'Major-Sept', intervals: ['1', '3', '5', '7'] },
  { id: 'm7', name: 'Moll-Sept', intervals: ['1', 'b3', '5', 'b7'] },
  { id: 'm7b5', name: 'halbvermindert', intervals: ['1', 'b3', 'b5', 'b7'] },
  { id: 'dim7', name: 'vermindert-Sept', intervals: ['1', 'b3', 'b5', 'bb7'] },
  { id: '7sus4', name: 'Sept-sus4', intervals: ['1', '4', '5', 'b7'] },
  { id: 'add9', name: 'add9', intervals: ['1', '3', '5', '9'] },
  { id: 'madd9', name: 'Moll-add9', intervals: ['1', 'b3', '5', '9'] },
  { id: '9', name: 'Dominant-Non', intervals: ['1', '3', '5', 'b7', '9'] },
  { id: 'm9', name: 'Moll-Non', intervals: ['1', 'b3', '5', 'b7', '9'] },
  { id: 'maj9', name: 'Major-Non', intervals: ['1', '3', '5', '7', '9'] },
  { id: '7#9', name: 'Hendrix-Akkord', intervals: ['1', '3', '5', 'b7', '#9'] },
  { id: '13', name: 'Dominant-13', intervals: ['1', '3', '5', 'b7', '9', '13'] },
]

export interface ChordTone {
  name: string
  pc: number
  interval: string
}

export interface Chord {
  symbol: string
  root: SpelledNote
  quality: ChordQuality
  tones: ChordTone[]
}

export function parseChord(symbol: string): Chord {
  const m = /^([A-G](?:#|b)?)(.*)$/.exec(symbol.trim())
  if (!m) throw new Error(`Unbekannter Akkord: "${symbol}"`)
  const root = parseNote(m[1])
  const quality = CHORD_QUALITIES.find((q) => q.id === m[2])
  if (!quality) throw new Error(`Unbekannter Akkordtyp in "${symbol}": "${m[2]}"`)
  const tones = quality.intervals.map((iv) => {
    const n = transpose(root, iv)
    return { name: noteName(n), pc: pcOf(n), interval: iv }
  })
  return { symbol, root, quality, tones }
}

export function chordPcs(symbol: string): Set<number> {
  return new Set(parseChord(symbol).tones.map((t) => t.pc))
}

/**
 * Griff in Akkordschreibweise, tiefe E-Saite zuerst: "x-7-6-7-8-x".
 * Ergebnis in Tab-Saiten (1 = hohe E).
 */
export function parseFingering(fingering: string): FretPos[] {
  const parts = fingering.split('-')
  if (parts.length !== 6) throw new Error(`Griff braucht 6 Angaben: ${fingering}`)
  const result: FretPos[] = []
  parts.forEach((p, i) => {
    if (p.toLowerCase() === 'x') return
    const f = Number(p)
    if (!Number.isInteger(f) || f < 0) throw new Error(`Ungültiger Bund "${p}" in ${fingering}`)
    result.push({ s: 6 - i, f })
  })
  return result
}

/** Tonnamen eines Griffs, von der tiefen zur hohen Saite, passend zum Akkord geschrieben. */
export function fingeringNoteNames(fingering: string, chordSymbol: string): string[] {
  const chord = parseChord(chordSymbol)
  return parseFingering(fingering)
    .sort((a, b) => b.s - a.s)
    .map((p) => {
      const pc = mod12(midiAt(p.s, p.f))
      return chord.tones.find((t) => t.pc === pc)?.name ?? `?(${pc})`
    })
}
