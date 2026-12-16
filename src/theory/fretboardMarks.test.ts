import { describe, expect, it } from 'vitest'
import { chordModel, inPositions, scaleModel } from './fretboardMarks'
import { midiAt, mod12 } from './notes'
import { scaleTones } from './scales'
import { chordPcs } from './chords'

describe('Griffbrett-Markierungen', () => {
  it('A-Moll-Pentatonik: jeder Punkt gehört zur Tonleiter, Grundton = A', () => {
    const m = scaleModel('A', 'minorPent', 20)
    const pcs = new Set(scaleTones('A', 'minorPent').map((t) => t.pc))
    for (const mark of m.marks) {
      expect(pcs.has(mod12(midiAt(mark.s, mark.f)))).toBe(true)
      expect(mark.pc).toBe(mod12(midiAt(mark.s, mark.f)))
    }
    const roots = m.marks.filter((x) => x.kind === 'root')
    expect(roots.every((r) => r.name === 'A')).toBe(true)
    expect(roots.some((r) => r.s === 6 && r.f === 5)).toBe(true)
    expect(roots.some((r) => r.s === 5 && r.f === 0)).toBe(true)
    expect(m.marks.every((x) => x.f <= 20)).toBe(true)
  })

  it('Terz und Quinte sind als Akkordtöne markiert', () => {
    const m = scaleModel('A', 'minorPent', 20)
    expect(m.marks.filter((x) => x.kind === 'chord').map((x) => x.name).sort()).toContain('C')
    expect(new Set(m.marks.filter((x) => x.kind === 'chord').map((x) => x.interval))).toEqual(new Set(['b3', '5']))
  })

  it('Blue Note in der Blues-Tonleiter', () => {
    const m = scaleModel('A', 'blues', 20)
    expect(m.marks.filter((x) => x.kind === 'blue').every((x) => x.name === 'Eb')).toBe(true)
  })

  it('Akkordtöne von E7#9', () => {
    const m = chordModel('E7#9', 20)
    const pcs = chordPcs('E7#9')
    for (const mark of m.marks) expect(pcs.has(mod12(midiAt(mark.s, mark.f)))).toBe(true)
    expect(new Set(m.marks.map((x) => x.name))).toEqual(new Set(['E', 'G#', 'B', 'D', 'G']))
  })

  it('Lagenfilter zeigt nur Töne der gewählten Lage', () => {
    const m = scaleModel('A', 'minorPent', 20)
    const visible = m.marks.filter((x) => inPositions(x, m.positions, [1]))
    // Lage 1 in zwei Oktaven (Bund 5–8 und 17–20) = 2 x 12 Töne
    expect(visible.length).toBe(24)
    expect(visible.every((x) => (x.f >= 5 && x.f <= 8) || (x.f >= 17 && x.f <= 20))).toBe(true)
  })
})
