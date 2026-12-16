import { type FretPos, type SpelledNote, OPEN_MIDI, mod12, noteName, parseNote, pcOf, transpose } from './notes'

export interface ScaleDef {
  id: string
  name: string
  intervals: string[]
  /** Moll-artig: beeinflusst nur die Schreibweise des Grundtons in der Auswahl. */
  minorish: boolean
}

export const SCALES: ScaleDef[] = [
  { id: 'minorPent', name: 'Moll-Pentatonik', intervals: ['1', 'b3', '4', '5', 'b7'], minorish: true },
  { id: 'majorPent', name: 'Dur-Pentatonik', intervals: ['1', '2', '3', '5', '6'], minorish: false },
  { id: 'blues', name: 'Blues-Tonleiter (mit Blue Note)', intervals: ['1', 'b3', '4', 'b5', '5', 'b7'], minorish: true },
  { id: 'major', name: 'Dur (ionisch)', intervals: ['1', '2', '3', '4', '5', '6', '7'], minorish: false },
  { id: 'minor', name: 'Natürliches Moll (äolisch)', intervals: ['1', '2', 'b3', '4', '5', 'b6', 'b7'], minorish: true },
  { id: 'dorian', name: 'Dorisch', intervals: ['1', '2', 'b3', '4', '5', '6', 'b7'], minorish: true },
  { id: 'mixolydian', name: 'Mixolydisch', intervals: ['1', '2', '3', '4', '5', '6', 'b7'], minorish: false },
]

export function getScale(id: string): ScaleDef {
  const s = SCALES.find((x) => x.id === id)
  if (!s) throw new Error(`Unbekannte Tonleiter: ${id}`)
  return s
}

export interface ScaleTone {
  note: SpelledNote
  name: string
  pc: number
  interval: string
}

export function scaleTones(root: SpelledNote | string, scaleId: string): ScaleTone[] {
  const r = typeof root === 'string' ? parseNote(root) : root
  return getScale(scaleId).intervals.map((iv) => {
    const note = transpose(r, iv)
    return { note, name: noteName(note), pc: pcOf(note), interval: iv }
  })
}

export interface ScalePosition {
  /** 1-basiert: Lage 1 beginnt auf dem Grundton (tiefe E-Saite). */
  index: number
  notes: FretPos[]
  minFret: number
  maxFret: number
}

/**
 * Berechnet die Lagen einer Tonleiter:
 * Pentatonik: 2 Töne pro Saite (5 Lagen), 7-Ton-Leitern: 3 Töne pro Saite (7 Lagen).
 * Blues-Tonleiter: Lagen der Moll-Pentatonik plus Blue Note im selben Bundbereich.
 * Jede Lage erscheint in jeder Oktave, die auf das Griffbrett passt.
 */
export function scalePositions(root: SpelledNote | string, scaleId: string, fretCount: number): ScalePosition[] {
  const r = typeof root === 'string' ? parseNote(root) : root
  if (scaleId === 'blues') {
    const blueNote = mod12(pcOf(r) + 6)
    return scalePositions(r, 'minorPent', fretCount).map((p) => {
      const extra: FretPos[] = []
      for (let s = 1; s <= 6; s++) {
        for (let f = Math.max(0, p.minFret); f <= p.maxFret; f++) {
          if (mod12(OPEN_MIDI[s] + f) === blueNote) extra.push({ s, f })
        }
      }
      return { ...p, notes: [...p.notes, ...extra] }
    })
  }

  const tones = scaleTones(r, scaleId)
  const n = tones.length
  const perString = n === 5 ? 2 : n === 7 ? 3 : 0
  if (!perString) throw new Error(`Keine Lagen definiert für ${scaleId}`)
  const pcs = tones.map((t) => t.pc)

  const result: ScalePosition[] = []
  for (let k = 0; k < n; k++) {
    // Startton: Stufe k auf der tiefen E-Saite, tiefster Bund 0..11
    const startFret = mod12(pcs[k] - OPEN_MIDI[6])
    const shape: FretPos[] = []
    let degree = k
    let midi = OPEN_MIDI[6] + startFret
    for (let s = 6; s >= 1; s--) {
      for (let i = 0; i < perString; i++) {
        shape.push({ s, f: midi - OPEN_MIDI[s] })
        // nächster Ton der Tonleiter aufwärts
        const nextDegree = (degree + 1) % n
        midi += mod12(pcs[nextDegree] - pcs[degree]) || 12
        degree = nextDegree
      }
    }
    for (const octave of [0, 12, 24]) {
      const notes = shape.map((p) => ({ s: p.s, f: p.f + octave }))
      const frets = notes.map((p) => p.f)
      const minFret = Math.min(...frets)
      const maxFret = Math.max(...frets)
      if (minFret >= 0 && maxFret <= fretCount) {
        result.push({ index: k + 1, notes, minFret, maxFret })
      }
    }
  }
  return result
}
