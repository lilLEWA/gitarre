// Töne und Intervalle – alles wird berechnet, nichts von Hand eingetippt.
// Internationale Tonnamen: B (nicht H), Bb (nicht B).

export type Letter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B'

export const LETTERS: Letter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const LETTER_PC: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** Ein Ton mit Schreibweise, z. B. F# oder Gb (gleiche Tonhöhe, anderer Name). */
export interface SpelledNote {
  letter: Letter
  /** -2 = doppel-b, -1 = b, 0 = ohne, 1 = #, 2 = Doppelkreuz */
  acc: number
}

export const mod12 = (n: number) => ((n % 12) + 12) % 12

export function pcOf(n: SpelledNote): number {
  return mod12(LETTER_PC[n.letter] + n.acc)
}

export function noteName(n: SpelledNote): string {
  const acc = n.acc > 0 ? '#'.repeat(n.acc) : 'b'.repeat(-n.acc)
  return n.letter + acc
}

export function parseNote(name: string): SpelledNote {
  const m = /^([A-G])(#{1,2}|b{1,2})?$/.exec(name.trim())
  if (!m) throw new Error(`Unbekannter Tonname: "${name}"`)
  const accStr = m[2] ?? ''
  const acc = accStr.startsWith('#') ? accStr.length : -accStr.length
  return { letter: m[1] as Letter, acc }
}

/**
 * Intervalle: Name -> (Stammton-Schritte, Halbtöne).
 * Die Stammton-Schritte sorgen für die richtige Schreibweise
 * (A dorisch hat F#, nicht Gb).
 */
export const INTERVALS: Record<string, { steps: number; semis: number }> = {
  '1': { steps: 0, semis: 0 },
  b2: { steps: 1, semis: 1 },
  '2': { steps: 1, semis: 2 },
  b3: { steps: 2, semis: 3 },
  '3': { steps: 2, semis: 4 },
  '4': { steps: 3, semis: 5 },
  '#4': { steps: 3, semis: 6 },
  b5: { steps: 4, semis: 6 },
  '5': { steps: 4, semis: 7 },
  '#5': { steps: 4, semis: 8 },
  b6: { steps: 5, semis: 8 },
  '6': { steps: 5, semis: 9 },
  bb7: { steps: 6, semis: 9 },
  b7: { steps: 6, semis: 10 },
  '7': { steps: 6, semis: 11 },
  b9: { steps: 1, semis: 13 },
  '9': { steps: 1, semis: 14 },
  '#9': { steps: 1, semis: 15 },
  '11': { steps: 3, semis: 17 },
  '#11': { steps: 3, semis: 18 },
  b13: { steps: 5, semis: 20 },
  '13': { steps: 5, semis: 21 },
}

/** Ton + Intervall. Doppelkreuze/Doppel-b werden vereinfacht (F## -> G), wie auf der Gitarre üblich. */
export function transpose(root: SpelledNote, interval: string): SpelledNote {
  const iv = INTERVALS[interval]
  if (!iv) throw new Error(`Unbekanntes Intervall: "${interval}"`)
  const letter = LETTERS[(LETTERS.indexOf(root.letter) + iv.steps) % 7]
  const targetPc = mod12(pcOf(root) + iv.semis)
  let acc = mod12(targetPc - LETTER_PC[letter])
  if (acc > 6) acc -= 12
  const spelled = { letter, acc }
  return Math.abs(acc) >= 2 ? simplify(spelled) : spelled
}

/** Wählt die einfachste Schreibweise derselben Tonhöhe (gleiche Richtung bevorzugt). */
function simplify(n: SpelledNote): SpelledNote {
  const pc = pcOf(n)
  const natural = LETTERS.find((l) => LETTER_PC[l] === pc)
  if (natural) return { letter: natural, acc: 0 }
  const dir = n.acc > 0 ? 1 : -1
  const letter = LETTERS.find((l) => mod12(LETTER_PC[l] + dir) === pc)!
  return { letter, acc: dir }
}

/** Halbtonabstand -> Intervallname für die Griffbrett-Anzeige (ohne Kontext). */
export const SEMITONE_LABELS = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7']

/** Die 12 Grundtöne zur Auswahl. Schreibweise je nach Dur/Moll wie in der Praxis üblich. */
export function rootChoices(minorish: boolean): SpelledNote[] {
  const names = minorish
    ? ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']
    : ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
  return names.map(parseNote)
}

// ---- Gitarre ----

/** Standardstimmung. Saite 1 = hohe E-Saite (oberste Tab-Linie), wie in alphaTex. */
export const OPEN_MIDI: Record<number, number> = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 }
export const STRINGS = [1, 2, 3, 4, 5, 6] as const

export function midiAt(string: number, fret: number): number {
  return OPEN_MIDI[string] + fret
}

/** Ein Griffbrett-Punkt: Saite (1 = hohe E) und Bund. */
export interface FretPos {
  s: number
  f: number
}
