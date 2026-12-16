import type { Exercise } from './types'

/**
 * Baut den vollständigen alphaTex-Text einer Übung.
 * Das Tempo im Tab ist das Zieltempo, der Player verlangsamt über die Wiedergabe-Geschwindigkeit.
 */
export function buildTex(ex: Exercise): string {
  const title = ex.title.replace(/"/g, "'")
  return `\\title "${title}"\n\\tempo ${ex.tempo.target}\n${ex.tex.trim()}\n`
}
