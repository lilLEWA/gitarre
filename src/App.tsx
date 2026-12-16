import { useEffect } from 'react'
import { MicTest } from './audio/MicTest'
import { FretboardPanel } from './fretboard/FretboardView'
import { requestPersistence } from './storage/db'
import { ExerciseView } from './ui/ExerciseView'
import { FilesView, FileView } from './ui/FilesView'
import { Home } from './ui/Home'
import { href, useRoute, type Route } from './ui/router'
import { SettingsProvider } from './ui/settings'
import { SettingsView } from './ui/SettingsView'

const NAV: { route: Route; label: string; icon: string }[] = [
  { route: { name: 'home' }, label: 'Üben', icon: '▶' },
  { route: { name: 'fretboard' }, label: 'Griffbrett', icon: '▦' },
  { route: { name: 'files' }, label: 'Eigene Tabs', icon: '♫' },
  { route: { name: 'mic' }, label: 'Mikrofon', icon: '◉' },
  { route: { name: 'settings' }, label: 'Einstellungen', icon: '⚙' },
]

export default function App() {
  const route = useRoute()

  useEffect(() => {
    // Dauerhaften Speicher anfragen, damit der Browser die Übungsdaten nicht von selbst löscht
    void requestPersistence()
  }, [])

  const active = route.name === 'exercise' ? 'home' : route.name === 'file' ? 'files' : route.name

  return (
    <SettingsProvider>
      <div className="app">
        <header className="topbar">
          <a className="brand" href={href({ name: 'home' })}>
            <span className="brand-mark" aria-hidden>
              <svg viewBox="0 0 32 32" width="26" height="26">
                <circle cx="16" cy="16" r="14" className="brand-ring" />
                <circle cx="16" cy="16" r="4" className="brand-dot" />
              </svg>
            </span>
            Saitenwerk
          </a>
          <nav className="mainnav">
            {NAV.map((n) => (
              <a key={n.route.name} href={href(n.route)} className={active === n.route.name ? 'on' : ''}>
                <span className="nav-icon" aria-hidden>
                  {n.icon}
                </span>
                <span className="nav-label">{n.label}</span>
              </a>
            ))}
          </nav>
        </header>
        <main className="content">
          {route.name === 'home' && <Home />}
          {route.name === 'exercise' && <ExerciseView key={route.id} id={route.id} />}
          {route.name === 'fretboard' && (
            <>
              <h1>Griffbrett</h1>
              <FretboardPanel />
            </>
          )}
          {route.name === 'files' && <FilesView />}
          {route.name === 'file' && <FileView key={route.id} id={route.id} />}
          {route.name === 'mic' && <MicTest />}
          {route.name === 'settings' && <SettingsView />}
        </main>
      </div>
    </SettingsProvider>
  )
}
