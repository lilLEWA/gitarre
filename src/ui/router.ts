import { useEffect, useState } from 'react'

// Einfache Navigation über den Teil nach "#" in der Adresse.
// Funktioniert ohne Server-Konfiguration (wichtig für GitHub Pages) und mit der Zurück-Geste.

export type Route =
  | { name: 'home' }
  | { name: 'exercise'; id: string }
  | { name: 'fretboard' }
  | { name: 'files' }
  | { name: 'file'; id: string }
  | { name: 'mic' }
  | { name: 'settings' }

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
  switch (parts[0]) {
    case 'uebung':
      return parts[1] ? { name: 'exercise', id: parts[1] } : { name: 'home' }
    case 'griffbrett':
      return { name: 'fretboard' }
    case 'dateien':
      return { name: 'files' }
    case 'datei':
      return parts[1] ? { name: 'file', id: parts[1] } : { name: 'files' }
    case 'mikrofon':
      return { name: 'mic' }
    case 'einstellungen':
      return { name: 'settings' }
    default:
      return { name: 'home' }
  }
}

export function href(r: Route): string {
  switch (r.name) {
    case 'home':
      return '#/'
    case 'exercise':
      return `#/uebung/${encodeURIComponent(r.id)}`
    case 'fretboard':
      return '#/griffbrett'
    case 'files':
      return '#/dateien'
    case 'file':
      return `#/datei/${encodeURIComponent(r.id)}`
    case 'mic':
      return '#/mikrofon'
    case 'settings':
      return '#/einstellungen'
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash))
  useEffect(() => {
    const on = () => {
      setRoute(parseRoute(location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
