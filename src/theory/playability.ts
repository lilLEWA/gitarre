import type { FretPos } from './notes'

/**
 * Prüft, ob gleichzeitig gegriffene Töne spielbar sind:
 * - nicht zwei Töne auf einer Saite
 * - höchstens vier Finger (ein Barré auf dem tiefsten Bund zählt als einer)
 * - realistische Spannweite
 * - Bund innerhalb des Griffbretts
 * Gibt eine Liste von Problemen zurück (leer = spielbar).
 */
export function playabilityProblems(notes: FretPos[], fretCount: number): string[] {
  const problems: string[] = []
  const strings = notes.map((n) => n.s)
  if (new Set(strings).size !== strings.length) problems.push('zwei Töne auf derselben Saite')
  for (const n of notes) {
    if (n.s < 1 || n.s > 6) problems.push(`Saite ${n.s} gibt es nicht`)
    if (n.f < 0 || n.f > fretCount) problems.push(`Bund ${n.f} liegt außerhalb von 0–${fretCount}`)
  }

  const fretted = notes.filter((n) => n.f > 0)
  if (fretted.length === 0) return problems

  const frets = fretted.map((n) => n.f)
  const minF = Math.min(...frets)
  const span = Math.max(...frets) - minF
  // Ab Bund 9 sind die Bünde schmaler, dort geht eine Spannweite mehr.
  const maxSpan = minF >= 9 ? 5 : 4
  if (span > maxSpan) problems.push(`Spannweite ${span} Bünde (max. ${maxSpan})`)

  if (fingersNeeded(notes) > 4) problems.push(`braucht ${fingersNeeded(notes)} Finger`)
  return problems
}

export function fingersNeeded(notes: FretPos[]): number {
  const fretted = notes.filter((n) => n.f > 0)
  if (fretted.length === 0) return 0
  const minF = Math.min(...fretted.map((n) => n.f))
  const lowest = fretted.filter((n) => n.f === minF)
  const others = fretted.length - lowest.length
  if (lowest.length <= 1) return lowest.length + others

  // Barré möglich, wenn keine klingende Leersaite zwischen den Barré-Saiten liegt.
  const lo = Math.min(...lowest.map((n) => n.s))
  const hi = Math.max(...lowest.map((n) => n.s))
  const openInside = notes.some((n) => n.f === 0 && n.s > lo && n.s < hi)
  return openInside ? fretted.length : 1 + others
}
