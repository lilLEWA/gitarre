import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'akkorde-01-septakkorde',
  path: 'akkorde',
  order: 1,
  title: 'm7 – 7 – maj7: die Septakkorde im Wechsel',
  goal: 'Du wechselst zwischen Dm7, G7 und Cmaj7 ohne Lücke im Rhythmus und hörst den Unterschied der drei Septakkord-Typen.',
  explanation: [
    'Septakkorde haben zusätzlich zur Dreiklang-Terz und Quinte eine Septime. Sie klingen voller und weicher als Dur und Moll und sind die Basis von Soul, Jazz, Reggae und vielen Pink-Floyd-artigen Flächen.',
    'm7 (Dm7 = D F A C): Moll mit kleiner Septime – weich, melancholisch. 7 (G7 = G B D F): Dur mit kleiner Septime – will weiter, "Dominante". maj7 (Cmaj7 = C E G B): Dur mit großer Septime – schwebend, entspannt.',
    'Dm7 → G7 → Cmaj7 heißt "II-V-I" und ist die häufigste Akkordfolge in Jazz, Soul und Pop. Die drei Griffe liegen nah beieinander (Bund 3–7), die Finger bewegen sich nur wenig.',
    'Keine Leersaiten, alle Griffe verschiebbar: Du kannst diese Folge später in jede Tonart verschieben.',
  ],
  howTo: [
    'Erst jeden Griff einzeln (siehe Griffbilder): aufsetzen, anschlagen, jede Saite einzeln prüfen.',
    'Dm7 (x-5-7-5-6-5): Barré mit dem Zeigefinger auf Bund 5 über die oberen Saiten.',
    'G7 (3-x-3-4-3-x): Die A-Saite wird gedämpft – der Zeigefinger auf der tiefen E-Saite berührt sie leicht.',
    'Cmaj7 (x-3-5-4-5-x): Hohe E-Saite mit der Unterseite des Ringfingers abdämpfen.',
    'Wechsel vorbereiten: Auf Schlag 4 schaut das Auge schon zum nächsten Griff.',
  ],
  mistakes: [
    'Lücke vor dem Wechsel: Lieber den letzten Schlag des Takts etwas kürzer, aber die 1 pünktlich.',
    'Gedämpfte Saiten klingen mit: Die x-Saiten im Griffbild aktiv abdämpfen.',
  ],
  key: { root: 'C', scale: 'major' },
  harmony: ['Dm7', 'G7', 'Cmaj7', 'Cmaj7'],
  grips: { Dm7: 'x-5-7-5-6-5', G7: '3-x-3-4-3-x', Cmaj7: 'x-3-5-4-5-x' },
  check: 'chord',
  heldShapes: true,
  tempo: { start: 60, target: 100 },
  criterion: '4 Durchgänge bei 100 BPM ohne Lücke beim Wechsel, alle Saiten klingen sauber (Selbsteinschätzung).',
  application:
    'Über einen ruhigen Soul- oder Psychedelic-Groove in C die Folge im Viertel-Rhythmus begleiten. (Backing Tracks kommen in Phase 2.)',
  polyphonic: true,
  listenCheck: true,
  tex: `
\\ts 4 4
(5.5 7.4 5.3 6.2 5.1).4{ch "Dm7" sd} (5.5 7.4 5.3 6.2 5.1).4{sd} (5.5 7.4 5.3 6.2 5.1).4{sd} (5.5 7.4 5.3 6.2 5.1).4{sd} |
(3.6 3.4 4.3 3.2).4{ch "G7" sd} (3.6 3.4 4.3 3.2).4{sd} (3.6 3.4 4.3 3.2).4{sd} (3.6 3.4 4.3 3.2).4{sd} |
(3.5 5.4 4.3 5.2).4{ch "Cmaj7" sd} (3.5 5.4 4.3 5.2).4{sd} (3.5 5.4 4.3 5.2).4{sd} (3.5 5.4 4.3 5.2).4{sd} |
(3.5 5.4 4.3 5.2).2{sd} (3.5 5.4 4.3 5.2).2{sd}
`,
}

export default exercise
