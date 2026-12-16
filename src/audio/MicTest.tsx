import { PitchDetector } from 'pitchy'
import { useEffect, useRef, useState } from 'react'
import { isIOS, setAudioSession } from './device'

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

interface Reading {
  freq: number
  clarity: number
  note: string
  cents: number
}

interface TrackInfo {
  label: string
  echoCancellation?: boolean
  noiseSuppression?: boolean
  autoGainControl?: boolean
  sampleRate?: number
}

/**
 * Kurzer Mikrofontest (Phase 1): Zeigt, ob die Einzelton-Erkennung auf diesem Gerät grundsätzlich funktioniert.
 * Kein Stimmgerät und keine Bewertung – das kommt in Phase 5.
 */
export function MicTest() {
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState<Reading | null>(null)
  const [level, setLevel] = useState(0)
  const [track, setTrack] = useState<TrackInfo | null>(null)
  const [history, setHistory] = useState<string[]>([])
  const ctxRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef(0)

  async function start() {
    setError(null)
    try {
      setAudioSession('play-and-record')
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          // Für Instrumente: keine Sprach-Optimierung, die Töne verfälscht
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })
      streamRef.current = stream
      const t = stream.getAudioTracks()[0]
      const s = t.getSettings()
      setTrack({
        label: t.label || 'Mikrofon',
        echoCancellation: s.echoCancellation === undefined ? undefined : Boolean(s.echoCancellation),
        noiseSuppression: s.noiseSuppression,
        autoGainControl: s.autoGainControl,
        sampleRate: s.sampleRate,
      })

      const ctx = new AudioContext()
      ctxRef.current = ctx
      await ctx.resume()
      const src = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 4096
      src.connect(analyser)
      const buf = new Float32Array(analyser.fftSize)
      const detector = PitchDetector.forFloat32Array(analyser.fftSize)
      detector.minVolumeDecibels = -45
      let lastNote = ''
      let stable = 0

      const loop = () => {
        analyser.getFloatTimeDomainData(buf)
        let peak = 0
        for (const v of buf) peak = Math.max(peak, Math.abs(v))
        setLevel(peak)
        const [freq, clarity] = detector.findPitch(buf, ctx.sampleRate)
        if (clarity > 0.9 && freq > 60 && freq < 1400) {
          const midi = 69 + 12 * Math.log2(freq / 440)
          const rounded = Math.round(midi)
          const note = `${NAMES[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`
          setReading({ freq, clarity, note, cents: Math.round((midi - rounded) * 100) })
          // Nur Töne, die ein paar Messungen stabil bleiben, kommen in den Verlauf
          stable = note === lastNote ? stable + 1 : 0
          lastNote = note
          if (stable === 4) setHistory((h) => [note, ...h].slice(0, 12))
        }
        rafRef.current = requestAnimationFrame(loop)
      }
      loop()
      setRunning(true)
    } catch (e) {
      const err = e as Error
      setError(
        err.name === 'NotAllowedError'
          ? 'Mikrofon-Zugriff wurde nicht erlaubt. Am iPhone: Einstellungen → Safari → Mikrofon (oder beim nächsten Versuch "Erlauben" tippen).'
          : err.name === 'NotFoundError'
            ? 'Kein Mikrofon gefunden.'
            : `Mikrofon konnte nicht gestartet werden: ${err.message}`,
      )
      setAudioSession('playback')
    }
  }

  function stop() {
    cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    void ctxRef.current?.close()
    ctxRef.current = null
    streamRef.current = null
    setRunning(false)
    setAudioSession('playback')
  }

  useEffect(() => () => stop(), [])

  /** Testton (A4, 440 Hz), um zu hören, ob sich die Wiedergabe bei aktivem Mikrofon verändert */
  function testTone() {
    const ctx = ctxRef.current ?? new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 440
    gain.gain.setValueAtTime(0, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.02)
    gain.gain.setValueAtTime(0.2, ctx.currentTime + 0.8)
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 1.05)
  }

  const flag = (v: boolean | undefined) => (v === undefined ? 'unbekannt' : v ? 'AN' : 'aus ✓')

  return (
    <section className="mic-test">
      <h1>Mikrofontest</h1>
      <p>
        Prüft nur, ob dieses Gerät <strong>einzelne Töne</strong> erkennt. Das echte Stimmgerät, das Feedback zu Einzeltönen und der
        Bending-Trainer kommen in Phase 5. Akkorde und Fingerstyle wertet die App grundsätzlich nicht über das Mikrofon aus.
      </p>
      {!running ? (
        <button className="primary big" onClick={start}>
          Mikrofon starten
        </button>
      ) : (
        <button className="primary big" onClick={stop}>
          Mikrofon stoppen
        </button>
      )}
      {error && <p className="error">{error}</p>}

      {running && (
        <>
          <div className="mic-readout">
            <div className="mic-note">{reading?.note ?? '–'}</div>
            <div className="mic-details">
              {reading ? (
                <>
                  {reading.freq.toFixed(1)} Hz · {reading.cents > 0 ? '+' : ''}
                  {reading.cents} Cent · Klarheit {Math.round(reading.clarity * 100)} %
                </>
              ) : (
                'Spiel einen einzelnen Ton …'
              )}
            </div>
            <div className="meter" aria-label="Eingangspegel">
              <div className="meter-fill" style={{ width: `${Math.min(100, level * 140)}%` }} />
            </div>
          </div>
          <p className="mic-history">Erkannt: {history.length ? history.join(' · ') : '–'}</p>
          <p>
            Probier: leere tiefe E-Saite (soll <strong>E2</strong> zeigen), A-Saite (<strong>A2</strong>), hohe E-Saite Bund 5 (
            <strong>A4</strong>).
          </p>
          <button onClick={testTone}>Testton abspielen (A4)</button>
          <p className="hint">
            Klingt der Testton jetzt leiser, dumpfer oder kommt er aus dem Hörer statt dem Lautsprecher? Dann verändert das aktive
            Mikrofon die Wiedergabe. Bitte notier dir das für die Rückmeldung.
          </p>
        </>
      )}

      {track && (
        <table className="mic-settings">
          <tbody>
            <tr>
              <th>Gerät</th>
              <td>{track.label}</td>
            </tr>
            <tr>
              <th>Echo-Unterdrückung</th>
              <td>{flag(track.echoCancellation)}</td>
            </tr>
            <tr>
              <th>Rauschfilter</th>
              <td>{flag(track.noiseSuppression)}</td>
            </tr>
            <tr>
              <th>Automatische Pegelanpassung</th>
              <td>{flag(track.autoGainControl)}</td>
            </tr>
            <tr>
              <th>Abtastrate</th>
              <td>{track.sampleRate ? `${track.sampleRate} Hz` : 'unbekannt'}</td>
            </tr>
          </tbody>
        </table>
      )}
      <p className="hint">
        Tipps: Kabelgebundene Kopfhörer verwenden – Bluetooth verzögert den Ton spürbar. Headset-Mikrofone filtern teils selbst
        Rauschen heraus, das lässt sich hier nicht abschalten. {isIOS() && 'Am iPhone ist das eingebaute Mikrofon meist am zuverlässigsten.'}
      </p>
    </section>
  )
}
