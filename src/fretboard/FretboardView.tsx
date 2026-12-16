import { useMemo, useState } from 'react'
import { CHORD_QUALITIES } from '../theory/chords'
import { chordModel, inPositions, scaleModel } from '../theory/fretboardMarks'
import { noteName, rootChoices } from '../theory/notes'
import { SCALES, getScale } from '../theory/scales'
import { useSettings } from '../ui/settings'
import { Fretboard, MarkLegend } from './Fretboard'

interface Props {
  /** Startwerte, z. B. aus einer Übung */
  initialRoot?: string
  initialScale?: string
  initialPositions?: number[] | null
  compact?: boolean
}

export function FretboardPanel({ initialRoot = 'A', initialScale = 'minorPent', initialPositions = null, compact }: Props) {
  const { settings, update } = useSettings()
  const [mode, setMode] = useState<'scale' | 'chord'>('scale')
  const [root, setRoot] = useState(initialRoot)
  const [scaleId, setScaleId] = useState(initialScale)
  const [quality, setQuality] = useState('m7')
  const [selected, setSelected] = useState<number[] | null>(initialPositions)

  const minorish = mode === 'scale' ? getScale(scaleId).minorish : quality.startsWith('m') && !quality.startsWith('maj')
  const roots = rootChoices(minorish).map(noteName)
  // Schreibweise des Grundtons an Dur/Moll anpassen (C# vs. Db), Tonhöhe bleibt gleich
  const shownRoot = roots.includes(root) ? root : roots[rootChoices(!minorish).map(noteName).indexOf(root)] ?? root

  const model = useMemo(
    () =>
      mode === 'scale'
        ? scaleModel(shownRoot, scaleId, settings.fretCount)
        : chordModel(shownRoot + quality, settings.fretCount),
    [mode, shownRoot, scaleId, quality, settings.fretCount],
  )
  const positionNumbers = [...new Set(model.positions.map((p) => p.index))].sort((a, b) => a - b)
  const marks = model.marks.map((m) => ({ ...m, dim: !inPositions(m, model.positions, selected) }))
  const focus = selected?.length ? Math.min(...model.positions.filter((p) => p.index === selected[0]).map((p) => p.minFret)) : null

  function togglePosition(n: number) {
    const cur = selected ?? []
    const next = cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n].sort()
    setSelected(next.length ? next : null)
  }

  return (
    <section className="fretboard-panel">
      <div className="fb-controls">
        <div className="segmented" role="group" aria-label="Was anzeigen">
          <button className={mode === 'scale' ? 'on' : ''} onClick={() => setMode('scale')}>
            Tonleiter
          </button>
          <button className={mode === 'chord' ? 'on' : ''} onClick={() => setMode('chord')}>
            Akkord / Arpeggio
          </button>
        </div>
        <label>
          Grundton
          <select value={shownRoot} onChange={(e) => setRoot(e.target.value)}>
            {roots.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        {mode === 'scale' ? (
          <label>
            Tonleiter
            <select
              value={scaleId}
              onChange={(e) => {
                setScaleId(e.target.value)
                setSelected(null)
              }}
            >
              {SCALES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            Akkord
            <select value={quality} onChange={(e) => setQuality(e.target.value)}>
              {CHORD_QUALITIES.map((q) => (
                <option key={q.id} value={q.id}>
                  {shownRoot}
                  {q.id} ({q.name})
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="segmented" role="group" aria-label="Beschriftung">
          <button className={settings.labelMode === 'names' ? 'on' : ''} onClick={() => update({ labelMode: 'names' })}>
            Tonnamen
          </button>
          <button className={settings.labelMode === 'intervals' ? 'on' : ''} onClick={() => update({ labelMode: 'intervals' })}>
            Intervalle
          </button>
        </div>
      </div>

      <div className="fb-positions">
        <span>Lagen:</span>
        <button className={`chip ${selected === null ? 'on' : ''}`} onClick={() => setSelected(null)}>
          Alle
        </button>
        {positionNumbers.map((n) => (
          <button key={n} className={`chip ${selected?.includes(n) ? 'on' : ''}`} onClick={() => togglePosition(n)}>
            {n}
          </button>
        ))}
      </div>

      <Fretboard fretCount={settings.fretCount} marks={marks} labelMode={settings.labelMode} focusFret={focus} compact={compact} />
      <MarkLegend items={model.legend} />
      {mode === 'chord' && (
        <p className="hint">Lagen beim Akkord: Bundbereiche der passenden Pentatonik-Lagen. So findest du die Akkordtöne in der Box, in der du gerade spielst.</p>
      )}
    </section>
  )
}
