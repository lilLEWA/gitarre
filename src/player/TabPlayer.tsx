import { AlphaTabApi, synth, type model } from '@coderline/alphatab'
import { useCallback, useEffect, useRef, useState } from 'react'
import { keepAwake, setAudioSession } from '../audio/device'
import { useSettings } from '../ui/settings'
import { barsPerRowFor, tabSettings } from './alphaTabSettings'
import { TechniqueLegend } from './TechniqueLegend'

export type TabSource = { kind: 'tex'; tex: string } | { kind: 'file'; data: Uint8Array }

interface Props {
  source: TabSource
  /** Starttempo in BPM (sonst Originaltempo) */
  startBpm?: number
  /** Der Tempo-Trainer steigert höchstens bis hierhin (sonst 120 %) */
  targetBpm?: number
  onBpmChange?: (bpm: number) => void
  /** wird jede Sekunde aufgerufen, solange die Wiedergabe läuft */
  onPracticeSecond?: () => void
}

interface LoopRange {
  from: number
  to: number
}

const MIN_SPEED = 0.3
const MAX_SPEED = 1.2

export function TabPlayer({ source, startBpm, targetBpm, onBpmChange, onPracticeSecond }: Props) {
  const { settings, update } = useSettings()
  const hostRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<AlphaTabApi | null>(null)

  const [score, setScore] = useState<model.Score | null>(null)
  const [trackIndex, setTrackIndex] = useState(0)
  const [ready, setReady] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [baseTempo, setBaseTempo] = useState(120)
  const [bpm, setBpm] = useState<number | null>(null)
  const [looping, setLooping] = useState(true)
  const [range, setRange] = useState<LoopRange | null>(null)
  const [pendingFrom, setPendingFrom] = useState<number | null>(null)
  const [currentBar, setCurrentBar] = useState<number | null>(null)
  const [trainer, setTrainer] = useState(false)
  const [passes, setPasses] = useState(0)
  const [zoom, setZoom] = useState(() => (window.innerWidth < 700 ? 1.0 : 1.35))
  const [showLegend, setShowLegend] = useState(false)

  // Werte, die Event-Handler aktuell brauchen
  const live = useRef({ bpm: 0, baseTempo: 120, trainer: false, targetBpm: 0, step: 4, passesNeeded: 3, passes: 0 })
  live.current.trainer = trainer
  live.current.step = settings.trainerStepBpm
  live.current.passesNeeded = settings.trainerPasses

  const minBpm = Math.ceil(baseTempo * MIN_SPEED)
  const maxBpm = Math.floor(baseTempo * MAX_SPEED)
  const trainerTarget = Math.min(targetBpm ?? maxBpm, maxBpm)
  live.current.targetBpm = trainerTarget

  // ---- alphaTab erzeugen ----
  useEffect(() => {
    const host = hostRef.current!
    const api = new AlphaTabApi(
      host,
      tabSettings({
        player: true,
        scale: zoom,
        barsPerRow: barsPerRowFor(host.clientWidth),
        scrollElement: scrollRef.current ?? undefined,
      }),
    )
    apiRef.current = api
    if (import.meta.env.DEV) (window as unknown as { __alphaTab: AlphaTabApi }).__alphaTab = api

    api.scoreLoaded.on((s) => {
      setScore(s)
      setBaseTempo(s.tempo)
      live.current.baseTempo = s.tempo
    })
    api.soundFontLoaded.on(() => setLoadProgress(1))
    api.playerReady.on(() => setReady(true))
    api.error.on((e) => setError(e.message))
    api.playerStateChanged.on((e) => {
      const isPlaying = e.state === synth.PlayerState.Playing
      setPlaying(isPlaying)
      void keepAwake(isPlaying)
    })

    // alphaTab meldet "fertig" am Ende jedes Durchgangs, auch wenn die Schleife weiterläuft
    api.playerFinished.on(() => onLoopPass())
    api.playedBeatChanged.on((beat) => setCurrentBar(beat.voice.bar.index))
    api.playbackRangeChanged.on((e) => {
      // Auswahl per Maus/Finger direkt im Tab -> in Takt-Bereich umrechnen
      const r = e.playbackRange
      if (!r || !api.score || !api.tickCache) {
        setRange(null)
        return
      }
      const bars = api.score.masterBars
      const from = bars.findIndex((mb) => api.tickCache!.getMasterBar(mb).end > r.startTick)
      let to = from
      while (to + 1 < bars.length && api.tickCache.getMasterBar(bars[to + 1]).start < r.endTick) to++
      if (from >= 0) setRange({ from, to })
    })

    // Fortschritt beim Laden des Soundfonts (ca. 1,3 MB)
    api.soundFontLoad.on((e) => setLoadProgress(e.total ? e.loaded / e.total : 0))

    return () => {
      api.destroy()
      apiRef.current = null
      void keepAwake(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---- Inhalt laden ----
  useEffect(() => {
    const api = apiRef.current
    if (!api) return
    setRange(null)
    setBpm(null)
    setError(null)
    try {
      if (source.kind === 'tex') api.tex(source.tex)
      else if (!api.load(source.data, [0])) setError('Diese Datei konnte nicht gelesen werden.')
    } catch (e) {
      setError((e as Error).message)
    }
  }, [source])

  // Starttempo setzen, sobald das Originaltempo bekannt ist
  useEffect(() => {
    if (!score) return
    const initial = clamp(startBpm ?? score.tempo, Math.ceil(score.tempo * MIN_SPEED), Math.floor(score.tempo * MAX_SPEED))
    applyBpm(initial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score])

  // ---- Einstellungen an alphaTab weitergeben ----
  useEffect(() => {
    const api = apiRef.current
    if (!api) return
    api.countInVolume = settings.countIn ? 1 : 0
    api.metronomeVolume = settings.metronome ? 1 : 0
  }, [settings.countIn, settings.metronome, ready])

  useEffect(() => {
    if (apiRef.current) apiRef.current.isLooping = looping || trainer
  }, [looping, trainer, ready])

  // Zoom und Takte pro Zeile (Querformat am iPhone: wenige Takte pro Zeile)
  useEffect(() => {
    const api = apiRef.current
    const host = hostRef.current
    if (!api || !host) return
    const relayout = () => {
      const perRow = barsPerRowFor(host.clientWidth / zoom)
      if (api.settings.display.barsPerRow !== perRow || api.settings.display.scale !== zoom) {
        api.settings.display.barsPerRow = perRow
        api.settings.display.scale = zoom
        api.updateSettings()
        api.render()
      }
    }
    relayout()
    const ro = new ResizeObserver(() => relayout())
    ro.observe(host)
    return () => ro.disconnect()
  }, [zoom])

  // Übungszeit zählen
  useEffect(() => {
    if (!playing || !onPracticeSecond) return
    const t = setInterval(onPracticeSecond, 1000)
    return () => clearInterval(t)
  }, [playing, onPracticeSecond])

  // Nach App-Wechsel oder Anruf: anhalten statt mit kaputtem Timing weiterzulaufen
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') apiRef.current?.pause()
    }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', onHide)
    }
  }, [])

  // ---- Aktionen ----
  const applyBpm = useCallback(
    (value: number) => {
      const api = apiRef.current
      const base = live.current.baseTempo
      if (!api) return
      const v = clamp(Math.round(value), Math.ceil(base * MIN_SPEED), Math.floor(base * MAX_SPEED))
      api.playbackSpeed = v / base // Tempo ändern, ohne die Tonhöhe zu verändern
      live.current.bpm = v
      setBpm(v)
      onBpmChange?.(v)
    },
    [onBpmChange],
  )

  function onLoopPass() {
    const l = live.current
    if (!l.trainer) return
    l.passes += 1
    if (l.passes >= l.passesNeeded) {
      l.passes = 0
      if (l.bpm < l.targetBpm) applyBpm(Math.min(l.targetBpm, l.bpm + l.step))
    }
    setPasses(l.passes)
  }

  const transportRef = useRef<HTMLDivElement>(null)

  const playPause = useCallback(() => {
    const api = apiRef.current
    if (!api || !api.isReadyForPlayback) return
    setAudioSession('playback') // iPhone: Ton auch bei Stummschalter
    // iPhone quer: Bedienleiste nach oben holen, damit darunter möglichst viel Tab sichtbar ist
    if (api.playerState !== synth.PlayerState.Playing && window.matchMedia('(orientation: landscape) and (max-height: 500px)').matches) {
      transportRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
    }
    api.playPause()
  }, [])

  const stop = () => apiRef.current?.stop()

  function applyRange(r: LoopRange | null) {
    const api = apiRef.current
    setRange(r)
    if (!api || !api.score) return
    if (!r) {
      api.playbackRange = null
      api.clearPlaybackRangeHighlight()
      return
    }
    const bars = api.score.masterBars
    const cache = api.tickCache
    if (!cache) return
    const startTick = cache.getMasterBar(bars[r.from]).start
    const endTick = cache.getMasterBar(bars[r.to]).end
    api.playbackRange = { startTick, endTick } as synth.PlaybackRange
    const staff = api.score.tracks[trackIndex].staves[0]
    const firstBeat = staff.bars[r.from].voices[0].beats[0]
    const lastBeats = staff.bars[r.to].voices[0].beats
    api.highlightPlaybackRange(firstBeat, lastBeats[lastBeats.length - 1])
    api.tickPosition = startTick
  }

  function tapBar(i: number) {
    if (pendingFrom === null) {
      setPendingFrom(i)
      applyRange({ from: i, to: i })
    } else {
      applyRange({ from: Math.min(pendingFrom, i), to: Math.max(pendingFrom, i) })
      setPendingFrom(null)
    }
  }

  function toggleTrainer() {
    const next = !trainer
    live.current.passes = 0
    setPasses(0)
    setTrainer(next)
    if (next) setLooping(true)
  }

  function chooseTrack(i: number) {
    const api = apiRef.current
    if (!api?.score) return
    setTrackIndex(i)
    api.renderTracks([api.score.tracks[i]])
    applyRange(null)
  }

  // Tastatur am PC: Leertaste = Start/Stopp, Pfeil hoch/runter = Tempo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return
      if (e.code === 'Space') {
        e.preventDefault()
        playPause()
      } else if (e.code === 'ArrowUp') {
        e.preventDefault()
        applyBpm(live.current.bpm + 2)
      } else if (e.code === 'ArrowDown') {
        e.preventDefault()
        applyBpm(live.current.bpm - 2)
      }
    }
    // Verhindert, dass ein fokussierter Knopf bei der Leertaste zusätzlich "geklickt" wird
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement).tagName === 'BUTTON') e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [playPause, applyBpm])

  const barCount = score?.masterBars.length ?? 0
  const percent = bpm ? Math.round((bpm / baseTempo) * 100) : 100

  return (
    <div className="player">
      <div className="transport" ref={transportRef}>
        <button
          className={`big-play ${playing ? 'is-playing' : ''}`}
          onClick={playPause}
          disabled={!ready}
          aria-label={playing ? 'Pause' : 'Abspielen'}
         
        >
          {!ready ? <span className="loading-dot">Lädt {Math.round(loadProgress * 100)} %</span> : playing ? '❚❚' : '▶'}
        </button>
        <button className="pad" onClick={stop} disabled={!ready} aria-label="Stopp">
          ■
        </button>

        <div className="tempo-box">
          <div className="tempo-readout">
            <span className="tempo-bpm">{bpm ?? '–'}</span>
            <span className="tempo-unit">BPM · {percent} %</span>
          </div>
          <div className="tempo-buttons">
            <button className="pad small" onClick={() => applyBpm((bpm ?? baseTempo) - 5)} aria-label="5 BPM langsamer">
              −5
            </button>
            <input
              type="range"
              min={minBpm}
              max={maxBpm}
              value={bpm ?? baseTempo}
              onChange={(e) => applyBpm(Number(e.target.value))}
              aria-label="Tempo"
            />
            <button className="pad small" onClick={() => applyBpm((bpm ?? baseTempo) + 5)} aria-label="5 BPM schneller">
              +5
            </button>
          </div>
        </div>

        <div className="toggles">
          <Toggle on={settings.countIn} onClick={() => update({ countIn: !settings.countIn })} label="Einzähler" />
          <Toggle on={settings.metronome} onClick={() => update({ metronome: !settings.metronome })} label="Metronom" />
          <Toggle on={looping || trainer} onClick={() => setLooping(!looping)} label="Wiederholen" disabled={trainer} />
          <Toggle on={trainer} onClick={toggleTrainer} label="Tempo-Trainer" />
        </div>
      </div>

      {trainer && (
        <div className="trainer-bar">
          Tempo-Trainer: nach je{' '}
          <select value={settings.trainerPasses} onChange={(e) => update({ trainerPasses: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6, 8].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>{' '}
          Durchgängen +
          <select value={settings.trainerStepBpm} onChange={(e) => update({ trainerStepBpm: Number(e.target.value) })}>
            {[2, 3, 4, 5, 6, 8, 10].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>{' '}
          BPM, bis {trainerTarget} BPM. <span className="trainer-count">Durchgang {passes + 1} von {settings.trainerPasses}</span>
          {bpm !== null && bpm >= trainerTarget && <strong className="ok"> Zieltempo erreicht!</strong>}
        </div>
      )}

      {barCount > 0 && (
        <div className="bar-strip" aria-label="Takte für die Schleife">
          <span className="strip-label">{pendingFrom !== null ? 'Bis Takt …' : 'Schleife:'}</span>
          {Array.from({ length: barCount }, (_, i) => {
            const inRange = range && i >= range.from && i <= range.to
            return (
              <button
                key={i}
                className={`bar-chip ${inRange ? 'in-range' : ''} ${currentBar === i ? 'current' : ''}`}
                onClick={() => tapBar(i)}
              >
                {i + 1}
              </button>
            )
          })}
          {range && (
            <button
              className="bar-chip clear"
              onClick={() => {
                setPendingFrom(null)
                applyRange(null)
              }}
            >
              Alle
            </button>
          )}
        </div>
      )}

      <div className="tab-tools">
        {score && score.tracks.length > 1 && (
          <select value={trackIndex} onChange={(e) => chooseTrack(Number(e.target.value))} aria-label="Spur">
            {score.tracks.map((t, i) => (
              <option key={i} value={i}>
                Spur {i + 1}: {t.name || 'ohne Namen'}
              </option>
            ))}
          </select>
        )}
        <button className="link" onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))} aria-label="Kleiner">
          A−
        </button>
        <button className="link" onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))} aria-label="Größer">
          A+
        </button>
        <button className="link" onClick={() => setShowLegend((s) => !s)}>
          {showLegend ? 'Legende ausblenden' : 'Legende der Zeichen'}
        </button>
      </div>

      {showLegend && <TechniqueLegend />}
      {error && <p className="error">Fehler: {error}</p>}

      <div className="tab-scroll" ref={scrollRef}>
        <div className="tab-host" ref={hostRef} />
      </div>
    </div>
  )
}

function Toggle({ on, onClick, label, disabled }: { on: boolean; onClick: () => void; label: string; disabled?: boolean }) {
  return (
    <button
      className={`toggle ${on ? 'on' : ''}`}
      onClick={onClick}
      aria-pressed={on}
      disabled={disabled}
     
    >
      <span className="lamp" />
      {label}
    </button>
  )
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
