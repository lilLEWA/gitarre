import { type DBSchema, type IDBPDatabase, openDB } from 'idb'

// Alles bleibt auf dem Gerät (IndexedDB im Browser). Nichts wird hochgeladen.

export type Rating = 'sauber' | 'wacklig' | 'nicht geschafft'

export interface RatingEntry {
  date: string
  rating: Rating
  bpm: number
}

export interface ExerciseProgress {
  id: string
  /** höchstes Tempo, das als "sauber" eingetragen wurde */
  bestCleanBpm: number | null
  /** zuletzt im Player eingestelltes Tempo */
  lastBpm: number | null
  ratings: RatingEntry[]
  /** Übungszeit in Sekunden (gezählt, während der Player läuft) */
  practiceSeconds: number
}

export interface StoredFile {
  id: string
  name: string
  added: string
  size: number
  data: ArrayBuffer
}

export interface Settings {
  fretCount: number
  labelMode: 'names' | 'intervals'
  countIn: boolean
  metronome: boolean
  trainerPasses: number
  trainerStepBpm: number
  lastExerciseId: string | null
  lastBackup: string | null
  lastBackupReminder: string | null
  firstUse: string | null
  hintBNotH: boolean
  latencyMs: number | null
}

export const DEFAULT_SETTINGS: Settings = {
  fretCount: 20,
  labelMode: 'names',
  countIn: true,
  metronome: true,
  trainerPasses: 3,
  trainerStepBpm: 4,
  lastExerciseId: null,
  lastBackup: null,
  lastBackupReminder: null,
  firstUse: null,
  hintBNotH: true,
  latencyMs: null,
}

interface Schema extends DBSchema {
  kv: { key: string; value: unknown }
  progress: { key: string; value: ExerciseProgress }
  files: { key: string; value: StoredFile }
}

let dbPromise: Promise<IDBPDatabase<Schema>> | null = null

export function db() {
  dbPromise ??= openDB<Schema>('saitenwerk', 1, {
    upgrade(d) {
      d.createObjectStore('kv')
      d.createObjectStore('progress', { keyPath: 'id' })
      d.createObjectStore('files', { keyPath: 'id' })
    },
  })
  return dbPromise
}

export async function loadSettings(): Promise<Settings> {
  const stored = (await (await db()).get('kv', 'settings')) as Partial<Settings> | undefined
  return { ...DEFAULT_SETTINGS, ...stored }
}

export async function saveSettings(s: Settings) {
  await (await db()).put('kv', s, 'settings')
}

export function emptyProgress(id: string): ExerciseProgress {
  return { id, bestCleanBpm: null, lastBpm: null, ratings: [], practiceSeconds: 0 }
}

export async function getProgress(id: string): Promise<ExerciseProgress> {
  return (await (await db()).get('progress', id)) ?? emptyProgress(id)
}

export async function getAllProgress(): Promise<ExerciseProgress[]> {
  return (await db()).getAll('progress')
}

export async function updateProgress(id: string, fn: (p: ExerciseProgress) => ExerciseProgress) {
  const d = await db()
  const tx = d.transaction('progress', 'readwrite')
  const current = (await tx.store.get(id)) ?? emptyProgress(id)
  const next = fn(current)
  await tx.store.put(next)
  await tx.done
  return next
}

export async function listFiles(): Promise<Omit<StoredFile, 'data'>[]> {
  const all = await (await db()).getAll('files')
  return all.map(({ data: _data, ...rest }) => rest).sort((a, b) => b.added.localeCompare(a.added))
}

export async function getFile(id: string) {
  return (await db()).get('files', id)
}

export async function addFile(name: string, data: ArrayBuffer): Promise<string> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  await (await db()).put('files', { id, name, data, size: data.byteLength, added: new Date().toISOString() })
  return id
}

export async function deleteFile(id: string) {
  await (await db()).delete('files', id)
}

/** Fordert dauerhaften Speicher an, damit der Browser die Daten nicht von selbst löscht. */
export async function requestPersistence(): Promise<boolean | null> {
  if (!navigator.storage?.persist) return null
  if (await navigator.storage.persisted()) return true
  return navigator.storage.persist()
}

export async function isPersisted(): Promise<boolean | null> {
  if (!navigator.storage?.persisted) return null
  return navigator.storage.persisted()
}
