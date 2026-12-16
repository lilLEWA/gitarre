import { useEffect, useState } from 'react'
import { hasAudioSession, isIOS, isStandalone } from '../audio/device'
import { exportBackup, importBackup } from '../storage/backup'
import { isPersisted, requestPersistence } from '../storage/db'
import { useSettings } from './settings'

export function SettingsView() {
  const { settings, update } = useSettings()
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    isPersisted().then(setPersisted)
  }, [])

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const r = await importBackup(f)
      setMsg(`Importiert: ${r.progress} Übungen mit Fortschritt, ${r.files} Dateien. Die Seite lädt neu …`)
      setTimeout(() => location.reload(), 1500)
    } catch (err) {
      setMsg(`Import fehlgeschlagen: ${(err as Error).message}`)
    }
  }

  return (
    <section className="settings">
      <h1>Einstellungen</h1>

      <h2>Gitarre</h2>
      <label className="row">
        Bünde auf dem Griffbrett
        <select value={settings.fretCount} onChange={(e) => update({ fretCount: Number(e.target.value) })}>
          {[20, 21, 22, 24].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <p className="hint">Deine Akustik hat 20 Bünde. Für eine E-Gitarre mit mehr Bünden hier umstellen.</p>

      <h2>Daten &amp; Backup</h2>
      <p>
        Alles bleibt auf diesem Gerät. iPhone und PC speichern getrennt. Zum Übertragen: hier exportieren, Datei (z. B. über die
        Dateien-App oder iCloud Drive) zum anderen Gerät bringen und dort importieren. Beim Import wird zusammengeführt, nichts wird
        gelöscht.
      </p>
      <div className="row-buttons">
        <button
          className="primary"
          onClick={async () => {
            await exportBackup()
            setMsg('Backup erstellt.')
          }}
        >
          Backup exportieren
        </button>
        <label className="button">
          Backup importieren
          <input type="file" accept="application/json,.json" onChange={onImport} hidden />
        </label>
      </div>
      {msg && <p className="saved">{msg}</p>}
      <p>
        Zuletzt gesichert: {settings.lastBackup ? new Date(settings.lastBackup).toLocaleDateString('de-DE') : 'noch nie'}
        <br />
        Dauerhafter Speicher:{' '}
        {persisted === null ? 'vom Browser nicht unterstützt' : persisted ? 'ja ✓' : 'nein – der Browser darf die Daten bei Platzmangel löschen'}
        {persisted === false && (
          <>
            {' '}
            <button className="link" onClick={async () => setPersisted(await requestPersistence())}>
              Anfordern
            </button>
          </>
        )}
      </p>
      {isIOS() && !isStandalone() && (
        <p className="notice">
          Am iPhone löscht Safari Daten von Webseiten, die 7 Tage nicht besucht wurden. Als App auf dem Home-Bildschirm passiert das
          nicht: Teilen → „Zum Home-Bildschirm“.
        </p>
      )}

      <h2>Ton am iPhone</h2>
      <ul>
        <li>
          Stummschalter: {hasAudioSession()
            ? 'Saitenwerk stellt die Wiedergabe so ein, dass sie auch bei eingeschaltetem Stummschalter klingt.'
            : 'Falls nichts zu hören ist: Stummschalter an der Seite des iPhones prüfen.'}
        </li>
        <li>Kabelgebundene Kopfhörer verwenden. Bluetooth verzögert den Ton, das stört beim Mitspielen.</li>
        <li>Nach einem Anruf oder App-Wechsel hält die Wiedergabe an. Einfach wieder auf ▶ tippen.</li>
      </ul>

      <h2>Tonnamen</h2>
      <p>
        Saitenwerk benutzt internationale Tonnamen: <b>B</b> = deutsches H, <b>Bb</b> = deutsches B.
      </p>
      <label className="row">
        <input type="checkbox" checked={settings.hintBNotH} onChange={(e) => update({ hintBNotH: e.target.checked })} /> Hinweis auf der
        Startseite zeigen
      </label>

      <h2>Über</h2>
      <p className="hint">
        Saitenwerk, Phase 1. Tabs: alphaTab (MPL-2.0), Klang: Sonivox-Soundfont, Musiksymbole: Bravura (SIL OFL), Tonerkennung: pitchy.
      </p>
    </section>
  )
}
