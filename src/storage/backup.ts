import { type ExerciseProgress, type Settings, type StoredFile, db, loadSettings, saveSettings } from './db'

// Export/Import als JSON-Datei. So kommen Daten vom iPhone auf den PC und umgekehrt
// (über die Dateien-App), und es gibt ein Backup, falls iOS die Browserdaten löscht.

interface BackupFile {
  app: 'saitenwerk'
  version: 1
  exported: string
  settings: Settings
  progress: ExerciseProgress[]
  files: (Omit<StoredFile, 'data'> & { base64: string })[]
}

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}

function fromBase64(b64: string): ArrayBuffer {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes.buffer
}

export async function exportBackup(): Promise<void> {
  const d = await db()
  const settings = await loadSettings()
  const data: BackupFile = {
    app: 'saitenwerk',
    version: 1,
    exported: new Date().toISOString(),
    settings,
    progress: await d.getAll('progress'),
    files: (await d.getAll('files')).map(({ data: buf, ...rest }) => ({ ...rest, base64: toBase64(buf) })),
  }
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
  const name = `saitenwerk-backup-${new Date().toISOString().slice(0, 10)}.json`

  // iPhone: Teilen-Menü ("In Dateien sichern"), sonst normaler Download
  const file = new File([blob], name, { type: 'application/json' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name })
      await saveSettings({ ...settings, lastBackup: new Date().toISOString() })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
  await saveSettings({ ...settings, lastBackup: new Date().toISOString() })
}

export interface ImportResult {
  progress: number
  files: number
}

/** Führt ein Backup mit den vorhandenen Daten zusammen (nichts wird gelöscht). */
export async function importBackup(file: File): Promise<ImportResult> {
  const data = JSON.parse(await file.text()) as BackupFile
  if (data.app !== 'saitenwerk') throw new Error('Das ist keine Saitenwerk-Sicherung.')
  const d = await db()

  for (const p of data.progress) {
    const existing = await d.get('progress', p.id)
    if (!existing) {
      await d.put('progress', p)
      continue
    }
    const seen = new Set(existing.ratings.map((r) => r.date))
    await d.put('progress', {
      ...existing,
      bestCleanBpm: Math.max(existing.bestCleanBpm ?? 0, p.bestCleanBpm ?? 0) || null,
      ratings: [...existing.ratings, ...p.ratings.filter((r) => !seen.has(r.date))].sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
      practiceSeconds: Math.max(existing.practiceSeconds, p.practiceSeconds),
    })
  }
  for (const f of data.files) {
    const { base64, ...rest } = f
    await d.put('files', { ...rest, data: fromBase64(base64) })
  }
  const current = await loadSettings()
  // Geräte-spezifische Werte (Latenz) nicht überschreiben
  await saveSettings({ ...data.settings, latencyMs: current.latencyMs, lastBackup: current.lastBackup })
  return { progress: data.progress.length, files: data.files.length }
}
