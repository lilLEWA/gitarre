import type { model } from '@coderline/alphatab'
import { chordPcs, parseChord, parseFingering } from '../theory/chords'
import { type FretPos, mod12 } from '../theory/notes'
import { playabilityProblems } from '../theory/playability'
import { scalePositions, scaleTones } from '../theory/scales'
import type { Exercise } from './types'

/** alphaTab zählt Saiten intern von unten (1 = tiefe E). Wir zählen wie im Tab (1 = hohe E). */
const tabString = (alphaTabString: number) => 7 - alphaTabString

/**
 * Prüft eine Übung gegen die berechnete Musiktheorie.
 * `score` ist das von alphaTab eingelesene Ergebnis – also genau das, was angezeigt und gespielt wird.
 * Gibt eine Liste lesbarer Fehler zurück (leer = alles in Ordnung).
 */
export function validateExercise(ex: Exercise, score: model.Score, fretCount = 20): string[] {
  const errors: string[] = []
  const staff = score.tracks[0].staves[0]
  const scalePcs = new Set(scaleTones(ex.key.root, ex.key.scale).map((t) => t.pc))
  const tuning = staff.stringTuning.tunings
  if (tuning.join(',') !== '64,59,55,50,45,40') errors.push(`Stimmung ist nicht Standard: ${tuning.join(',')}`)

  if (ex.harmony && ex.harmony.length !== staff.bars.length) {
    errors.push(`harmony hat ${ex.harmony.length} Einträge, der Tab hat ${staff.bars.length} Takte`)
  }

  // Lagen-Prüfung vorbereiten
  let allowedPositions: Set<string> | null = null
  if (ex.positions) {
    allowedPositions = new Set(
      scalePositions(ex.key.root, ex.key.scale, fretCount)
        .filter((p) => ex.positions!.includes(p.index))
        .flatMap((p) => p.notes.map((n) => `${n.s}/${n.f}`)),
    )
  }

  // Griffe prüfen: Töne gehören zum Akkord und sind spielbar
  for (const [symbol, grip] of Object.entries(ex.grips ?? {})) {
    const pcs = chordPcs(symbol)
    const notes = parseFingering(grip)
    for (const n of notes) {
      const midi = tuning[n.s - 1] + n.f // tunings[0] = Saite 1 (hohe E)
      if (!pcs.has(mod12(midi))) errors.push(`Griff ${symbol} ${grip}: Saite ${n.s} Bund ${n.f} gehört nicht zum Akkord`)
    }
    for (const p of playabilityProblems(notes, fretCount)) errors.push(`Griff ${symbol} ${grip}: ${p}`)
  }

  staff.bars.forEach((bar, barIdx) => {
    const barNo = barIdx + 1
    const master = score.masterBars[barIdx]
    const expected = master.calculateDuration()
    const chord = ex.harmony?.[barIdx]
    const chordSet = chord ? chordPcs(chord) : null
    const barNotes: FretPos[] = []

    // Akkordname im Tab muss zur Harmonie passen (beim Akkordwechsel)
    if (chord && (barIdx === 0 || ex.harmony![barIdx - 1] !== chord)) {
      // Der Akkordname steht am ersten Anschlag des Takts (der Takt darf mit einer Pause beginnen)
      const first = bar.voices[0].beats.find((b) => !b.isRest)
      const shown = first?.chord?.name
      if (shown !== chord) errors.push(`Takt ${barNo}: Akkordname im Tab "${shown ?? '–'}", erwartet "${chord}"`)
    }

    bar.voices.forEach((voice, vIdx) => {
      if (voice.isEmpty) return
      // Taktlänge
      const total = voice.beats.reduce((sum, b) => sum + b.playbackDuration, 0)
      if (total !== expected) {
        errors.push(`Takt ${barNo} (Stimme ${vIdx + 1}): Länge ${total} statt ${expected} Ticks`)
      }

      for (const beat of voice.beats) {
        const beatNo = Math.floor(beat.playbackStart / 960) + 1
        const exception = ex.exceptions?.some((e) => e.bar === barNo && e.beat === beatNo)
        const isStrong = beat.playbackStart % 1920 === 0
        const where = `Takt ${barNo}, Schlag ${beatNo}`
        const positions: FretPos[] = beat.notes.map((n) => ({ s: tabString(n.string), f: n.fret }))

        for (const p of playabilityProblems(positions, fretCount)) errors.push(`${where}: ${p}`)

        for (const note of beat.notes) {
          const s = tabString(note.string)
          barNotes.push({ s, f: note.fret })
          if (note.isDead || exception) continue
          const pc = mod12(note.realValue)
          const label = `${where}, Saite ${s} Bund ${note.fret}`

          if (allowedPositions && !allowedPositions.has(`${s}/${note.fret}`)) {
            errors.push(`${label}: liegt nicht in Lage ${ex.positions!.join('/')}`)
          }

          const pitchesToCheck = [pc]
          if (note.hasBend && note.bendPoints) {
            // Bending-Werte sind Vierteltöne: 2 = Halbton, 4 = Ganzton
            const maxQuarter = Math.max(...note.bendPoints.map((b) => b.value))
            if (maxQuarter % 2 !== 0) errors.push(`${label}: Bending um Viertelton`)
            pitchesToCheck.push(mod12(pc + maxQuarter / 2))
          }

          for (const checkPc of pitchesToCheck) {
            if (ex.check === 'chord') {
              if (!chordSet) errors.push(`${label}: Prüfung "chord" braucht harmony`)
              else if (!chordSet.has(checkPc)) errors.push(`${label}: Ton gehört nicht zu ${chord}`)
            } else {
              if (!scalePcs.has(checkPc)) errors.push(`${label}: Ton gehört nicht zu ${ex.key.root} ${ex.key.scale}`)
              if (ex.check === 'scaleChordOnStrongBeats' && isStrong && chordSet && !chordSet.has(checkPc)) {
                errors.push(`${label}: Auf Schlag ${beatNo} sollte ein Akkordton von ${chord} liegen`)
              }
            }
          }
        }
      }
    })

    // Gehaltener Griff pro Takt: alle Töne zusammen spielbar und Teil des angegebenen Griffs
    if (ex.heldShapes) {
      const unique = [...new Map(barNotes.map((n) => [`${n.s}/${n.f}`, n])).values()]
      for (const p of playabilityProblems(unique, fretCount)) errors.push(`Takt ${barNo} als Griff: ${p}`)
      const grip = chord ? ex.grips?.[chord] : undefined
      if (!grip) errors.push(`Takt ${barNo}: kein Griff für ${chord ?? '?'} angegeben`)
      else {
        const gripSet = new Set(parseFingering(grip).map((n) => `${n.s}/${n.f}`))
        for (const n of unique) {
          if (!gripSet.has(`${n.s}/${n.f}`)) errors.push(`Takt ${barNo}: Saite ${n.s} Bund ${n.f} fehlt im Griffbild ${chord} ${grip}`)
        }
      }
    }
  })

  if (ex.harmony) for (const c of ex.harmony) parseChord(c) // wirft bei unbekanntem Akkord
  if (ex.tempo.start > ex.tempo.target) errors.push('Starttempo ist höher als Zieltempo')
  if (ex.tempo.start < ex.tempo.target * 0.3) errors.push('Starttempo liegt unter 30 % des Zieltempos (Player-Grenze)')
  return errors
}
