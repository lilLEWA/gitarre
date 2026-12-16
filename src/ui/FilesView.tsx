import { useEffect, useMemo, useState } from 'react'
import { TabPlayer, type TabSource } from '../player/TabPlayer'
import { addFile, deleteFile, getFile, listFiles, type StoredFile } from '../storage/db'
import { href } from './router'

type FileMeta = Omit<StoredFile, 'data'>

export function FilesView() {
  const [files, setFiles] = useState<FileMeta[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = () => listFiles().then(setFiles)
  useEffect(() => {
    void refresh()
  }, [])

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const list = e.target.files
    if (!list?.length) return
    setBusy(true)
    setError(null)
    try {
      for (const f of Array.from(list)) {
        if (f.size > 20 * 1024 * 1024) throw new Error(`${f.name} ist zu groß.`)
        await addFile(f.name, await f.arrayBuffer())
      }
      await refresh()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  async function remove(id: string, name: string) {
    if (!confirm(`„${name}“ von diesem Gerät löschen? Das lässt sich nicht rückgängig machen (außer über ein Backup).`)) return
    await deleteFile(id)
    await refresh()
  }

  return (
    <section className="files">
      <h1>Eigene Tabs</h1>
      <p>
        Guitar-Pro-Dateien (.gp, .gp3, .gp4, .gp5, .gpx) und MusicXML öffnen. Die Dateien bleiben <strong>nur auf diesem Gerät</strong>.
        Sie werden nirgends hochgeladen. Am iPhone kannst du sie aus der Dateien-App auswählen.
      </p>
      <label className="primary big file-button">
        {busy ? 'Wird gespeichert …' : 'Datei hinzufügen'}
        <input type="file" accept=".gp,.gp3,.gp4,.gp5,.gpx,.musicxml,.mxl,.xml" multiple onChange={onPick} hidden />
      </label>
      {error && <p className="error">{error}</p>}
      {files.length === 0 ? (
        <p className="hint">Noch keine eigenen Dateien.</p>
      ) : (
        <ul className="file-list">
          {files.map((f) => (
            <li key={f.id}>
              <a href={href({ name: 'file', id: f.id })}>{f.name}</a>
              <span className="file-meta">{Math.round(f.size / 1024)} KB</span>
              <button className="link danger" onClick={() => remove(f.id, f.name)}>
                löschen
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function FileView({ id }: { id: string }) {
  const [file, setFile] = useState<StoredFile | null | undefined>(undefined)
  useEffect(() => {
    getFile(id).then((f) => setFile(f ?? null))
  }, [id])
  const source = useMemo<TabSource | null>(() => (file ? { kind: 'file', data: new Uint8Array(file.data) } : null), [file])

  if (file === undefined) return <p>Lädt …</p>
  if (!file || !source)
    return (
      <p>
        Datei nicht gefunden. <a href={href({ name: 'files' })}>Zurück</a>
      </p>
    )
  return (
    <article className="exercise">
      <header className="ex-header">
        <a className="back" href={href({ name: 'files' })}>
          ← Eigene Tabs
        </a>
        <h1>{file.name}</h1>
      </header>
      <TabPlayer source={source} />
    </article>
  )
}
