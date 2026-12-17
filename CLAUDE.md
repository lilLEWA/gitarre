# Saitenwerk – persönliche Gitarren-Lernapp

PWA für iPhone (Safari, Home-Bildschirm) und Windows-PC. Vite + React + TypeScript, kein Server, keine laufenden Kosten.
Veröffentlicht als statische Seite auf GitHub Pages (Workflow `.github/workflows/pages.yml`, Basis-Pfad über `BASE_PATH`).

## Spieler (Stand der Planung)
- Spielt seit ~3 Jahren, offene und Barré-Akkorde sicher (kein Anfängerstoff), Fingerstyle mittel, Soli Grundlagen.
- Techniken (Bending, Vibrato, Legato, Slide, Palm Mute) alle ca. 1 von 3 → Techniken immer genau erklären.
- Moll-Pentatonik: 1 Lage sicher. Tonnamen auf dem Griffbrett ja, Intervalle noch nicht.
- Übt meist auf Akustik mit 20 Bünden; muss auf E-Gitarre übertragbar sein.
- Kann keine Noten lesen → nur Tabs, Griffbilder, Griffbrett. Nie Notenschrift.
- Ziele nach Priorität: 1. Freestyle (Tonart finden, begleiten, improvisieren), 2. Soli/ganzes Griffbrett, 3. schwierige Akkorde, 4. Fingerstyle.
  Funktionen, die keinem Ziel dienen, weglassen.
- Programmiert nur in Grundzügen: Entscheidungen kurz erklären, Befehle zum Kopieren geben (PowerShell).

## Regeln
- **Musikalische Korrektheit:** Standardstimmung E2 A2 D3 G3 B3 E4 (MIDI 40 45 50 55 59 64), Saite 1 = hohe E (oberste Tab-Linie).
  Tonleitern, Akkordtöne, Lagen werden berechnet (`src/theory`), nie eingetippt.
- Jede Übung wird automatisch geprüft (`src/exercises/validate.ts`): Töne in Tonart/Akkord (Ausnahmen markiert), Taktlänge,
  Spielbarkeit (max. 4 Finger, Barré = 1, Spannweite, eine Saite = ein Ton), Bund ≤ 20, Akkordname im Tab = `harmony`,
  Bending-Zielton. alphaTab selbst meldet zu lange Takte NICHT – deshalb diese Prüfung.
- Internationale Tonnamen (B statt H). Doppelkreuze werden vereinfacht (E7#9 → G statt F##).
- Eigene Übungen im Stil der Lieblingsmusik, nie Tabs echter Lieder aus dem Gedächtnis. Echte Lieder nur per Import.
- Eigene Dateien, Guitar-Pro-Dateien, Aufnahmen und Backups **nie** ins Repository (siehe `.gitignore`), Repo ist öffentlich.
- Keine Schein-Bewertung: Mehrstimmiges (Akkorde, Fingerstyle) nur Selbsteinschätzung. App muss ohne Mikrofon nutzbar sein.
- Keine Punkte, Abzeichen, Streak-Warnungen. Keine Platzhalter, die fertig aussehen – Fehlendes klar benennen.
- Oberfläche Deutsch, dunkel, ruhig, aus 1–2 m (PC) bzw. 60 cm (iPhone) lesbar. Start → erster Ton in max. 2 Klicks.
- Nach jeder Phase: Tests, im Browser prüfen, Bericht (geht / geht nicht / nicht geprüft), Testliste ≤ 5 Punkte
  (≥ 2 auf echtem iPhone), dann anhalten und auf Feedback warten. Git: nach jedem funktionierenden Schritt committen.
- Widersprechen, wenn eine Idee technisch oder fürs Lernen schlecht ist.

## Technik-Notizen
- alphaTab 1.9 (`@coderline/alphatab` + `@coderline/alphatab-vite`). Doku-Seite blockt Abrufe → API aus
  `node_modules/@coderline/alphatab/dist/alphaTab.d.ts` nehmen.
  - alphaTex: Noteneffekte VOR der Dauer (`7.3{b bend (0 2 2)}.4`), Beat-Effekte DANACH (`5.3.4{ch "Am7" sd}`).
  - Bending-Werte in Vierteltönen (2 = Halbton, 4 = Ganzton). `b bend (0 2 2)` = ziehen und halten.
  - Intern ist `note.string` 1 = tiefe E; `stringTuning.tunings[0]` = hohe E.
  - Bei Schleife: Rücksprung kommt als `isSeek`, `playerFinished` feuert pro Durchgang (→ Tempo-Trainer).
  - Nur Tab mit Rhythmus: `staveProfile: Tab`, `notation.rhythmMode: ShowWithBars`.
- Tempo über `playbackSpeed` (Tonhöhe bleibt), 30–120 %. Tab-Tempo = Zieltempo der Übung.
- Speicherung: IndexedDB (`src/storage/db.ts`), Export/Import JSON (`backup.ts`), `navigator.storage.persist()`.
- iOS: `navigator.audioSession.type = 'playback'` (Stummschalter), `'play-and-record'` bei Mikrofon. Wake Lock beim Abspielen.
  Bei `visibilitychange` → Pause.
- Mikrofon: echoCancellation/noiseSuppression/autoGainControl aus, Tonerkennung mit `pitchy`.
- Windows/Git Bash: beim lokalen Bauen mit Basis-Pfad `MSYS_NO_PATHCONV=1` setzen, sonst wird `/gitarre/` verfälscht.

## Befehle
- `npm run dev` – Entwicklung (http://localhost:5173)
- `npm test` – alle Tests (Theorie, Übungen, Legende)
- `npm run build` – Produktion; `npx vite preview --base /gitarre/` zum Prüfen

## Stand
**Phase 1 (Grundgerüst) – fertig, wartet auf Test durch den Spieler.**
- Tab-Player (Cursor, Wiedergabe, Tempo 30–120 %, Einzähler, Metronom, Takt-Schleife, Tempo-Trainer, Legende,
  Leertaste/Pfeiltasten, große Tippflächen, Querformat-Layout), Guitar-Pro-/MusicXML-Import (lokal).
- Griffbrett: Tonleitern, Akkorde/Arpeggien, Tonnamen/Intervalle, Formen für Grundton/Akkordton/Tonleiterton/Blue Note, Lagen.
- 10 geprüfte Übungen (2 pro Lernpfad), Selbsteinschätzung, bestes Tempo, Übungszeit.
- Mikrofontest (Einzeltöne), Einstellungen, Backup, PWA offline.
- Veröffentlicht: https://lillewa.github.io/gitarre/ (Repo lilLEWA/gitarre, öffentlich). Offen: Installation/Test auf dem iPhone.
- Commits nur mit der GitHub-noreply-Adresse (in diesem Repo per `git config user.email` gesetzt), nie mit der privaten Mail.

Nächste Phasen: 2 Freestyle A (Backing Tracks, Akkordanzeige, Aufgaben, Aufnahme) · 3 Freestyle B (eigene Lieder,
Verlangsamen, Tonartsuche) · 4 Lernpfade & Tagesübung · 5 Mikrofon (Stimmgerät, Einzelton-Feedback, Bending-Trainer, Latenz).
