import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_SETTINGS, type Settings, loadSettings, saveSettings } from '../storage/db'

interface Ctx {
  settings: Settings
  loaded: boolean
  update: (patch: Partial<Settings>) => void
}

const SettingsContext = createContext<Ctx>({ settings: DEFAULT_SETTINGS, loaded: false, update: () => {} })

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    loadSettings().then((s) => {
      if (!s.firstUse) {
        s = { ...s, firstUse: new Date().toISOString() }
        void saveSettings(s)
      }
      setSettings(s)
      setLoaded(true)
    })
  }, [])

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      void saveSettings(next)
      return next
    })
  }, [])

  return <SettingsContext.Provider value={{ settings, loaded, update }}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)
