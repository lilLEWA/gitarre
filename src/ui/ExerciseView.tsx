import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getExercise } from '../exercises'
import { buildTex } from '../exercises/buildTex'
import { PATHS } from '../exercises/types'
import { ChordDiagram } from '../fretboard/ChordDiagram'
import { FretboardPanel } from '../fretboard/FretboardView'
import { TabPlayer, type TabSource } from '../player/TabPlayer'
import { type ExerciseProgress, type Rating, emptyProgress, getProgress, updateProgress } from '../storage/db'
import { href } from './router'
import { useSettings } from './settings'

export function ExerciseView({ id }: { id: string }) {
  const ex = getExercise(id)
  const { update } = useSettings()
  const [progress, setProgress] = useState<ExerciseProgress | null>(null)
  const [bpm, setBpm] = useState<number | null>(null)
  const [tab, setTab] = useState<'erklaerung' | 'sogehts' | 'fehler' | 'griffbrett'>('erklaerung')
  const [saved, setSaved] = useState<string | null>(null)
  const pendingSeconds = useRef(0)

  useEffect(() => {
    if (!ex) return
    update({ lastExerciseId: ex.id })
    getProgress(ex.id).then(setProgress)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const source = useMemo<TabSource | null>(() => (ex ? { kind: 'tex', tex: buildTex(ex) } : null), [ex])

  // Übungszeit sammeln und alle 15 Sekunden speichern
  const onSecond = useCallback(() => {
    pendingSeconds.current += 1
    if (pendingSeconds.current >= 15 && ex) {
      const add = pendingSeconds.current
      pendingSeconds.current = 0
      void updateProgress(ex.id, (p) => ({ ...p, practiceSeconds: p.practiceSeconds + add }))
    }
  }, [ex])

  const onBpm = useCallback(
    (v: number) => {
      setBpm(v)
      if (ex) void updateProgress(ex.id, (p) => ({ ...p, lastBpm: v }))
    },
    [ex],
  )

  useEffect(
    () => () => {
      if (ex && pendingSeconds.current > 0) {
        const add = pendingSeconds.current
        void updateProgress(ex.id, (p) => ({ ...p, practiceSeconds: p.practiceSeconds + add }))
      }
    },
    [ex],
  )

  if (!ex || !source) return <p>Diese Übung gibt es nicht. <a href={href({ name: 'home' })}>Zur Übersicht</a></p>

  async function rate(rating: Rating) {
    if (!ex || bpm === null) return
    const next = await updateProgress(ex.id, (p) => ({
      ...p,
      ratings: [...p.ratings, { date: new Date().toISOString(), rating, bpm }],
      bestCleanBpm: rating === 'sauber' ? Math.max(p.bestCleanBpm ?? 0, bpm) : p.bestCleanBpm,
    }))
    setProgress(next)
    setSaved(`Gespeichert: ${rating} bei ${bpm} BPM`)
    setTimeout(() => setSaved(null), 2500)
  }

  const pathName = PATHS.find((p) => p.id === ex.path)?.name
  const p = progress ?? emptyProgress(ex.id)
  const lastRatings = p.ratings.slice(-5).reverse()

  return (
    <article className="exercise">
      <header className="ex-header">
        <a className="back" href={href({ name: 'home' })}>
          ← Übersicht
        </a>
        <div className="ex-kicker">{pathName}</div>
        <h1>{ex.title}</h1>
        <p className="ex-goal">{ex.goal}</p>
        {ex.listenCheck && (
          <p className="badge-new">Neue Übung: Hör beim ersten Spielen hin, ob sie musikalisch gut klingt, und sag mir Bescheid, wenn nicht.</p>
        )}
      </header>

      <p className="rotate-hint">Tipp: iPhone quer halten – dann passen mehr Takte in eine Zeile.</p>

      {progress && <TabPlayer source={source} startBpm={p.lastBpm ?? ex.tempo.start} targetBpm={ex.tempo.target} onBpmChange={onBpm} onPracticeSecond={onSecond} />}

      <section className="assess">
        <div className="criterion">
          <span className="label">Kriterium</span> {ex.criterion}
        </div>
        <div className="assess-row">
          <span>Wie lief es bei {bpm ?? '–'} BPM?</span>
          <button className="rate rate-sauber" onClick={() => rate('sauber')}>
            sauber
          </button>
          <button className="rate rate-wacklig" onClick={() => rate('wacklig')}>
            wacklig
          </button>
          <button className="rate rate-nicht" onClick={() => rate('nicht geschafft')}>
            nicht geschafft
          </button>
        </div>
        {saved && <div className="saved">{saved}</div>}
        <div className="assess-stats">
          Bestes sauberes Tempo: <strong>{p.bestCleanBpm ? `${p.bestCleanBpm} BPM` : '–'}</strong> (Ziel {ex.tempo.target}) · Übungszeit:{' '}
          {Math.round(p.practiceSeconds / 60)} min
          {lastRatings.length > 0 && (
            <> · Zuletzt: {lastRatings.map((r) => `${r.rating} @${r.bpm}`).join(', ')}</>
          )}
        </div>
        {ex.polyphonic && (
          <p className="hint">Mehrstimmig: Das Mikrofon kann Akkorde und Fingerstyle nicht zuverlässig bewerten. Hier zählt deine eigene Einschätzung.</p>
        )}
      </section>

      {ex.grips && (
        <section className="grips">
          {Object.entries(ex.grips).map(([sym, grip]) => (
            <ChordDiagram key={sym} symbol={sym} grip={grip} />
          ))}
        </section>
      )}

      <nav className="ex-tabs" role="tablist">
        {(
          [
            ['erklaerung', 'Erklärung'],
            ['sogehts', 'So geht’s'],
            ['fehler', 'Typische Fehler'],
            ['griffbrett', 'Griffbrett'],
          ] as const
        ).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </nav>

      <section className="ex-body">
        {tab === 'erklaerung' && (
          <>
            {ex.explanation.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            <h3>Anwendung</h3>
            <p>{ex.application}</p>
          </>
        )}
        {tab === 'sogehts' && (
          <ol>
            {ex.howTo.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        )}
        {tab === 'fehler' && (
          <ul>
            {ex.mistakes.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        )}
        {tab === 'griffbrett' && (
          <FretboardPanel initialRoot={ex.key.root} initialScale={ex.key.scale} initialPositions={ex.positions ?? null} compact />
        )}
      </section>
    </article>
  )
}
