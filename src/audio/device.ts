// Geräte-Helfer: iOS-Audio-Sitzung, Bildschirm wach halten, Geräte-Erkennung.

/** iPhone/iPad (auch iPad mit Desktop-Kennung) */
export const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** Läuft die App als installierte Home-Bildschirm-App? */
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

type AudioSessionType = 'auto' | 'playback' | 'play-and-record' | 'ambient' | 'transient' | 'transient-solo'
interface AudioSessionNavigator extends Navigator {
  audioSession?: { type: AudioSessionType }
}

/**
 * Safari (iOS 17+) kennt navigator.audioSession.
 * "playback" = Ton auch bei eingeschaltetem Stummschalter.
 * "play-and-record" = nötig, solange das Mikrofon läuft.
 * Gibt zurück, ob der Browser das unterstützt.
 */
export function setAudioSession(type: AudioSessionType): boolean {
  const nav = navigator as AudioSessionNavigator
  if (!nav.audioSession) return false
  try {
    nav.audioSession.type = type
    return true
  } catch {
    return false
  }
}

export const hasAudioSession = () => !!(navigator as AudioSessionNavigator).audioSession

let wakeLock: WakeLockSentinel | null = null
let wantWake = false

/** Bildschirm beim Üben wach halten (wo unterstützt). Gibt false zurück, wenn es nicht geht. */
export async function keepAwake(on: boolean): Promise<boolean> {
  wantWake = on
  if (!('wakeLock' in navigator)) return false
  try {
    if (on && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen')
      wakeLock.addEventListener('release', () => {
        wakeLock = null
      })
    } else if (!on && wakeLock) {
      await wakeLock.release()
      wakeLock = null
    }
    return true
  } catch {
    return false
  }
}

// Nach App-Wechsel gibt iOS die Sperre frei – beim Zurückkommen neu anfordern.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wantWake && !wakeLock) void keepAwake(true)
})
