import { importer } from '@coderline/alphatab'
import { describe, expect, it } from 'vitest'
import { buildTex } from './buildTex'
import { EXERCISES } from './index'
import { PATHS } from './types'
import { validateExercise } from './validate'

describe('Übungen', () => {
  it('genau 2 Übungen pro Lernpfad (Phase 1)', () => {
    for (const p of PATHS) expect(EXERCISES.filter((e) => e.path === p.id).length).toBe(2)
  })

  it('eindeutige IDs', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length)
  })

  for (const ex of EXERCISES) {
    it(`${ex.id}: Töne, Taktlängen und Griffe stimmen`, () => {
      const score = importer.ScoreLoader.loadAlphaTex(buildTex(ex))
      expect(validateExercise(ex, score, 20)).toEqual([])
    })
  }
})

describe('Die Prüfung findet Fehler wirklich', () => {
  const base = EXERCISES.find((e) => e.id === 'freestyle-01-lage2')!
  const check = (tex: string, overrides = {}) => {
    const ex = { ...base, tex, ...overrides }
    return validateExercise(ex, importer.ScoreLoader.loadAlphaTex(buildTex(ex)), 20)
  }

  it('zu langer Takt', () => {
    expect(check(':4 5.6 5.6 5.6 5.6 5.6').join()).toMatch(/Länge/)
  })
  it('zu kurzer Takt', () => {
    expect(check(':4 5.6 5.6 5.6').join()).toMatch(/Länge/)
  })
  it('falscher Ton (F in A-Moll-Pentatonik)', () => {
    expect(check(':4 5.6 5.6 5.6 6.2').join()).toMatch(/gehört nicht/)
  })
  it('Ton außerhalb der Lagen', () => {
    expect(check(':4 5.6 5.6 5.6 12.6').join()).toMatch(/Lage/)
  })
  it('Bending auf einen falschen Ton', () => {
    // D (G-Saite Bund 7) einen Halbton hoch = Eb: nicht in der Moll-Pentatonik
    expect(check(':4 5.6 5.6 5.6 7.3{b (0 2)}', { positions: undefined }).join()).toMatch(/gehört nicht/)
  })
  it('Bund jenseits der 20', () => {
    expect(check(':4 5.6 5.6 5.6 22.1', { positions: undefined }).join()).toMatch(/außerhalb/)
  })
  it('Griff mit falschem Ton', () => {
    const errors = check(':1 (5.3 5.2 5.1){ch "Am"}', {
      harmony: ['Am'], check: 'chord', positions: undefined, heldShapes: true, grips: { Am: 'x-x-x-5-6-5' },
    })
    expect(errors.join()).toMatch(/gehört nicht zum Akkord/)
  })
  it('Tab-Ton fehlt im Griffbild', () => {
    const errors = check(':1 (5.3 5.2 8.1){ch "Am"}', {
      harmony: ['Am'], check: 'chord', positions: undefined, heldShapes: true, grips: { Am: 'x-x-x-5-5-5' },
    })
    expect(errors.join()).toMatch(/fehlt im Griffbild/)
  })
  it('Akkordname passt nicht zur Harmonie', () => {
    const errors = check(':1 (5.3 5.2 5.1){ch "Am"}', { harmony: ['C'], check: 'chord', positions: undefined })
    expect(errors.join()).toMatch(/Akkordname/)
  })
})

describe('Legende', () => {
  it('der Legenden-Tab ist gültig und jeder Takt hat die richtige Länge', async () => {
    const { LEGEND_TEX } = await import('../player/legendTex')
    const score = importer.ScoreLoader.loadAlphaTex(LEGEND_TEX)
    for (const bar of score.tracks[0].staves[0].bars) {
      const total = bar.voices[0].beats.reduce((s, b) => s + b.playbackDuration, 0)
      expect(total).toBe(score.masterBars[bar.index].calculateDuration())
    }
  })
})
