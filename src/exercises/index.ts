import type { Exercise, PathId } from './types'

// Alle Dateien in ./data werden automatisch eingelesen. Neue Übung = neue Datei.
const modules = import.meta.glob<{ default: Exercise }>('./data/*.ts', { eager: true })

export const EXERCISES: Exercise[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.path.localeCompare(b.path) || a.order - b.order)

export function exercisesForPath(path: PathId): Exercise[] {
  return EXERCISES.filter((e) => e.path === path).sort((a, b) => a.order - b.order)
}

export function getExercise(id: string): Exercise | undefined {
  return EXERCISES.find((e) => e.id === id)
}
