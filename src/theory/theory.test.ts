import { describe, expect, it } from 'vitest'
import { chordPcs, fingeringNoteNames, parseChord, parseFingering } from './chords'
import { midiAt, mod12, parseNote, transpose, noteName } from './notes'
import { fingersNeeded, playabilityProblems } from './playability'
import { scalePositions, scaleTones } from './scales'

const names = (root: string, id: string) => scaleTones(root, id).map((t) => t.name)

describe('Referenzfälle aus dem Auftrag', () => {
  it('A-Moll-Pentatonik = A C D E G', () => {
    expect(names('A', 'minorPent')).toEqual(['A', 'C', 'D', 'E', 'G'])
  })
  it('A dorisch = A B C D E F# G', () => {
    expect(names('A', 'dorian')).toEqual(['A', 'B', 'C', 'D', 'E', 'F#', 'G'])
  })
  it('E7#9 mit Griff x-7-6-7-8-x = E G# D G', () => {
    expect(fingeringNoteNames('x-7-6-7-8-x', 'E7#9')).toEqual(['E', 'G#', 'D', 'G'])
    expect(playabilityProblems(parseFingering('x-7-6-7-8-x'), 20)).toEqual([])
  })
})

describe('Tonleitern und Schreibweise', () => {
  it('Standardstimmung E2 A2 D3 G3 B3 E4', () => {
    expect([6, 5, 4, 3, 2, 1].map((s) => midiAt(s, 0))).toEqual([40, 45, 50, 55, 59, 64])
  })
  it('weitere Tonleitern', () => {
    expect(names('E', 'minorPent')).toEqual(['E', 'G', 'A', 'B', 'D'])
    expect(names('C', 'majorPent')).toEqual(['C', 'D', 'E', 'G', 'A'])
    expect(names('A', 'blues')).toEqual(['A', 'C', 'D', 'Eb', 'E', 'G'])
    expect(names('G', 'mixolydian')).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F'])
    expect(names('F', 'major')).toEqual(['F', 'G', 'A', 'Bb', 'C', 'D', 'E'])
    expect(names('C#', 'minor')).toEqual(['C#', 'D#', 'E', 'F#', 'G#', 'A', 'B'])
    expect(names('Eb', 'dorian')).toEqual(['Eb', 'F', 'Gb', 'Ab', 'Bb', 'C', 'Db'])
  })
  it('Doppelkreuze werden vereinfacht', () => {
    expect(noteName(transpose(parseNote('E'), '#9'))).toBe('G')
    expect(noteName(transpose(parseNote('C'), 'bb7'))).toBe('A')
  })
})

describe('Akkorde', () => {
  const tones = (s: string) => parseChord(s).tones.map((t) => t.name)
  it('Akkordtöne', () => {
    expect(tones('Am7')).toEqual(['A', 'C', 'E', 'G'])
    expect(tones('Cmaj7')).toEqual(['C', 'E', 'G', 'B'])
    expect(tones('D7')).toEqual(['D', 'F#', 'A', 'C'])
    expect(tones('Bm7b5')).toEqual(['B', 'D', 'F', 'A'])
    expect(tones('Bdim7')).toEqual(['B', 'D', 'F', 'Ab'])
    expect(tones('Dsus4')).toEqual(['D', 'G', 'A'])
    expect(tones('Cadd9')).toEqual(['C', 'E', 'G', 'D'])
    expect(tones('A9')).toEqual(['A', 'C#', 'E', 'G', 'B'])
    expect(tones('G13')).toEqual(['G', 'B', 'D', 'F', 'A', 'E'])
    expect(tones('Bb7')).toEqual(['Bb', 'D', 'F', 'Ab'])
  })
  it('unbekannte Akkorde werden abgelehnt', () => {
    expect(() => parseChord('H7')).toThrow()
    expect(() => parseChord('Cxyz')).toThrow()
  })

  // Griffe für Akkord-Diagramme: jeder Ton muss zum Akkord gehören und der Griff spielbar sein.
  const grips: [string, string][] = [
    ['Am7', 'x-0-2-0-1-0'],
    ['Am7', '5-x-5-5-5-x'],
    ['Dm7', 'x-5-7-5-6-5'],
    ['G7', '3-x-3-4-3-x'],
    ['Cmaj7', 'x-3-2-0-0-0'],
    ['Cmaj7', 'x-3-5-4-5-x'],
    ['Fmaj7', '1-x-2-2-1-x'],
    ['E7', '0-2-0-1-0-0'],
    ['E7#9', 'x-7-6-7-8-x'],
    ['A7', 'x-0-2-0-2-0'],
    ['A7', '5-x-5-6-5-x'],
    ['D7', 'x-5-4-5-3-x'],
    ['Bm7b5', 'x-2-3-2-3-x'],
    ['F', '1-3-3-2-1-1'],
  ]
  for (const [chord, grip] of grips) {
    it(`${chord} ${grip}`, () => {
      const pcs = chordPcs(chord)
      for (const p of parseFingering(grip)) expect(pcs.has(mod12(midiAt(p.s, p.f)))).toBe(true)
      expect(playabilityProblems(parseFingering(grip), 20)).toEqual([])
    })
  }
})

describe('Spielbarkeit', () => {
  it('Barré zählt als ein Finger', () => {
    expect(fingersNeeded(parseFingering('1-3-3-2-1-1'))).toBe(4)
  })
  it('zwei Töne auf einer Saite sind unspielbar', () => {
    expect(playabilityProblems([{ s: 1, f: 3 }, { s: 1, f: 5 }], 20)).not.toEqual([])
  })
  it('zu große Spannweite wird erkannt', () => {
    expect(playabilityProblems(parseFingering('1-x-x-x-x-8'), 20)).not.toEqual([])
  })
  it('fünf Finger werden erkannt', () => {
    expect(playabilityProblems(parseFingering('x-3-4-5-6-7'), 20)).not.toEqual([])
  })
  it('Bund über dem Griffbrett wird erkannt', () => {
    expect(playabilityProblems([{ s: 1, f: 22 }], 20)).not.toEqual([])
  })
})

describe('Lagen auf dem Griffbrett', () => {
  it('A-Moll-Pentatonik Lage 1 ist die bekannte Box ab Bund 5', () => {
    const p1 = scalePositions('A', 'minorPent', 20).find((p) => p.index === 1 && p.minFret === 5)!
    expect(p1.notes).toEqual([
      { s: 6, f: 5 }, { s: 6, f: 8 }, { s: 5, f: 5 }, { s: 5, f: 7 }, { s: 4, f: 5 }, { s: 4, f: 7 },
      { s: 3, f: 5 }, { s: 3, f: 7 }, { s: 2, f: 5 }, { s: 2, f: 8 }, { s: 1, f: 5 }, { s: 1, f: 8 },
    ])
  })
  it('A-Moll-Pentatonik Lage 2 beginnt auf C (Bund 8)', () => {
    const p2 = scalePositions('A', 'minorPent', 20).find((p) => p.index === 2 && p.minFret === 7)!
    expect(p2.notes.slice(0, 2)).toEqual([{ s: 6, f: 8 }, { s: 6, f: 10 }])
    expect(p2.maxFret).toBe(10)
  })
  it('alle Lagen enthalten nur Töne der Tonleiter und sind spielbar', () => {
    for (const root of ['A', 'E', 'C', 'F#', 'Bb']) {
      for (const id of ['minorPent', 'majorPent', 'blues', 'dorian', 'mixolydian', 'major', 'minor']) {
        const pcs = new Set(scaleTones(root, id).map((t) => t.pc))
        const positions = scalePositions(root, id, 20)
        const count = new Set(positions.map((p) => p.index)).size
        expect(count).toBe(id.includes('Pent') || id === 'blues' ? 5 : 7)
        for (const pos of positions) {
          for (const n of pos.notes) expect(pcs.has(mod12(midiAt(n.s, n.f)))).toBe(true)
          expect(pos.maxFret - pos.minFret).toBeLessThanOrEqual(id.includes('Pent') || id === 'blues' ? 4 : 6)
          expect(pos.maxFret).toBeLessThanOrEqual(20)
        }
      }
    }
  })
})
