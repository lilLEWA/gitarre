import { useEffect, useState } from 'react'
import { isIOS, isStandalone } from '../audio/device'
import { EXERCISES, exercisesForPath, getExercise } from '../exercises'
import { PATHS } from '../exercises/types'
import { type ExerciseProgress, getAllProgress } from '../storage/db'
import { exportBackup } from '../storage/backup'
import { href } from './router'
import { useSettings } from './settings'

const DAY = 24 * 3600 * 1000

export function Home() {
  const { settings, update } = useSettings()
  const [progress, setProgress] = useState<Map<string, ExerciseProgress>>(new Map())

  useEffect(() => {
    getAllProgress().then((all) => setProgress(new Map(all.map((p) => [p.id, p]))))
  }, [])

  const next = (settings.lastExerciseId && getExercise(settings.lastExerciseId)) || EXERCISES.find((e) => e.path === 'freestyle')!
  const hasData = progress.size > 0
  const lastBackup = settings.lastBackup ? Date.parse(settings.lastBackup) : 0
  const reminded = settings.lastBackupReminder ? Date.parse(settings.lastBackupReminder) : 0
  const showBackup = hasData && Date.now() - lastBackup > 14 * DAY && Date.now() - reminded > 3 * DAY
  const showInstall = isIOS() && !isStandalone()

  return (
    <div className="home">
      <a className="continue" href={href({ name: 'exercise', id: next.id })}>
        <span className="continue-label">{settings.lastExerciseId ? 'Weiter üben' : 'Los geht’s'}</span>
        <span className="continue-title">{next.title}</span>
        <span className="continue-play" aria-hidden>
          ▶
        </span>
      </a>

      {showInstall && (
        <div className="notice">
          <strong>Auf den Home-Bildschirm legen:</strong> In Safari unten auf „Teilen“ (Quadrat mit Pfeil) → „Zum Home-Bildschirm“.
          Dann läuft Saitenwerk wie eine App, offline, und iOS löscht deine Daten nicht so schnell.
        </div>
      )}

      {settings.hintBNotH && (
        <div className="notice">
          <strong>Tonnamen:</strong> Saitenwerk benutzt die internationalen Namen. <b>B</b> ist das deutsche H, <b>Bb</b> das deutsche
          B. <button className="link" onClick={() => update({ hintBNotH: false })}>Verstanden</button>
        </div>
      )}

      {showBackup && (
        <div className="notice">
          <strong>Backup:</strong> Deine Fortschritte liegen nur auf diesem Gerät. Sichere sie ab und zu als Datei.{' '}
          <button
            className="link"
            onClick={async () => {
              await exportBackup()
              update({ lastBackupReminder: new Date().toISOString(), lastBackup: new Date().toISOString() })
            }}
          >
            Jetzt sichern
          </button>{' '}
          <button className="link" onClick={() => update({ lastBackupReminder: new Date().toISOString() })}>
            Später
          </button>
        </div>
      )}

      <h2 className="section-title">Lernpfade</h2>
      <div className="paths">
        {PATHS.map((p) => (
          <section key={p.id} className={`path path-${p.id}`}>
            <h3>{p.name}</h3>
            <p className="path-blurb">{p.blurb}</p>
            <ul>
              {exercisesForPath(p.id).map((ex) => {
                const pr = progress.get(ex.id)
                const last = pr?.ratings.at(-1)
                return (
                  <li key={ex.id}>
                    <a href={href({ name: 'exercise', id: ex.id })}>
                      <span className={`status-dot ${last ? `rated-${last.rating.replace(' ', '-')}` : ''}`} aria-hidden />
                      <span className="ex-title">{ex.title}</span>
                      <span className="ex-meta">
                        {pr?.bestCleanBpm ? `${pr.bestCleanBpm}/${ex.tempo.target} BPM` : `Ziel ${ex.tempo.target} BPM`}
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
      <p className="hint">
        Phase 1: zwei Übungen pro Lernpfad. Backing Tracks, eigene Lieder, Tagesübung und Stimmgerät folgen in den nächsten Phasen.
      </p>
    </div>
  )
}
