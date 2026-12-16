import { AlphaTabApi } from '@coderline/alphatab'
import { useEffect, useRef } from 'react'
import { barsPerRowFor, tabSettings } from './alphaTabSettings'
import { LEGEND_ITEMS, LEGEND_TEX } from './legendTex'

/** Legende: Die Zeichen werden mit derselben Darstellung gerendert wie die Übungen. */
export function TechniqueLegend() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current!
    const api = new AlphaTabApi(el, tabSettings({ player: false, scale: 1.1, barsPerRow: barsPerRowFor(el.clientWidth) }))
    api.tex(LEGEND_TEX)
    return () => api.destroy()
  }, [])

  return (
    <section className="legend">
      <div className="legend-tab" ref={ref} />
      <ol className="legend-list">
        {LEGEND_ITEMS.map(([n, name, text]) => (
          <li key={n}>
            <span className="legend-num">{n}</span>
            <strong>{name}</strong> – {text}
          </li>
        ))}
      </ol>
      <p className="hint">
        Rhythmus ohne Noten: Die Hälse unter den Tab-Ziffern zeigen die Länge – siehe die letzten beiden Takte oben. Ein Balken
        verbindet Achtel, zwei Balken Sechzehntel. Ein Punkt verlängert einen Ton um die Hälfte.
      </p>
    </section>
  )
}
