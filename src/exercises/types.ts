// Datenformat einer Übung. Jede Übung liegt als eigene Datei in src/exercises/data/.
// Der Tab wird in alphaTex geschrieben (Saite 1 = hohe E-Saite, Format Bund.Saite.Dauer).
// Kurzreferenz alphaTex für neue Übungen: siehe src/exercises/README.md

export type PathId = 'freestyle' | 'technik' | 'akkorde' | 'fingerstyle' | 'rhythmus'

export const PATHS: { id: PathId; name: string; blurb: string }[] = [
  { id: 'freestyle', name: 'Freestyle & Gehör', blurb: 'Tonart finden, Lagen verbinden, Akkordtöne treffen' },
  { id: 'technik', name: 'Solo-Technik', blurb: 'Bending, Vibrato, Legato, Slides, Anschlag' },
  { id: 'akkorde', name: 'Akkorde', blurb: 'Septakkorde, Erweiterungen, Umkehrungen, schnelle Wechsel' },
  { id: 'fingerstyle', name: 'Fingerstyle', blurb: 'Wechselbass, Travis Picking, Melodie über Bass' },
  { id: 'rhythmus', name: 'Rhythmus', blurb: 'Reggae, Ska, Funk, Fills' },
]

export type ToneCheck =
  /** Alle Töne gehören zur Tonleiter in `key`. */
  | 'scale'
  /** Alle Töne gehören zum Akkord des jeweiligen Takts (`harmony`). */
  | 'chord'
  /** Alle Töne gehören zur Tonleiter, Töne auf Schlag 1 und 3 zum Akkord des Takts. */
  | 'scaleChordOnStrongBeats'

export interface Exercise {
  id: string
  path: PathId
  /** Reihenfolge im Lernpfad */
  order: number
  title: string
  /** Ziel in einem Satz */
  goal: string
  /** Kurze Erklärung, ein Eintrag pro Absatz */
  explanation: string[]
  /** Schritt für Schritt: so spielst du es */
  howTo: string[]
  /** Typische Fehler und woran du sie hörst */
  mistakes: string[]
  /** Tonart-Kontext, z. B. { root: 'A', scale: 'minorPent' } */
  key: { root: string; scale: string }
  /** Akkord pro Takt (gleiche Länge wie die Taktanzahl). Muss zu den Akkordnamen im Tab passen. */
  harmony?: string[]
  /** Griffe der verwendeten Akkorde, tiefe E-Saite zuerst, z. B. { Am7: 'x-0-2-0-1-0' } */
  grips?: Record<string, string>
  /** Welche Ton-Prüfung gilt */
  check: ToneCheck
  /** Nur Töne aus diesen Lagen der Tonleiter (1-basiert) erlaubt */
  positions?: number[]
  /** Jeder Takt ist ein durchgehend gehaltener Griff (z. B. Fingerstyle) – wird als Ganzes auf Spielbarkeit geprüft */
  heldShapes?: boolean
  /** Gewollte Ausnahmen von der Ton-Prüfung: Takt und Schlag-Nummer im Takt (beide 1-basiert) */
  exceptions?: { bar: number; beat: number; reason: string }[]
  /** Tempo in BPM: Start für den Tempo-Trainer und Ziel */
  tempo: { start: number; target: number }
  /** Messbares Kriterium */
  criterion: string
  /** Anwendung über einen Backing Track (Backing Tracks kommen in Phase 2) */
  application: string
  /** Mehrstimmig: Mikrofon kann das nicht bewerten -> nur Selbsteinschätzung */
  polyphonic: boolean
  /** Neue Übung: bitte selbst anhören, ob sie musikalisch gut klingt */
  listenCheck: boolean
  /** Der Tab in alphaTex (ohne Kopfzeilen – Titel und Tempo ergänzt die App) */
  tex: string
}
