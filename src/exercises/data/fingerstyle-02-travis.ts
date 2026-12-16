import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'fingerstyle-02-travis',
  path: 'fingerstyle',
  order: 2,
  title: 'Travis Picking: Finger zwischen den Basstönen',
  goal: 'Du spielst ein Travis-Muster, bei dem die Finger auf den "und"-Zählzeiten zwischen den gleichmäßigen Daumen-Basstönen zupfen.',
  explanation: [
    'Travis Picking ist der Wechselbass aus der letzten Übung plus Finger, die zwischen die Basstöne zupfen. Der Daumen bleibt auf den Zählzeiten 1 2 3 4, die Finger spielen auf den "und".',
    'Auf Schlag 1 zupfen Daumen und Finger gleichzeitig (das heißt "Pinch"). Danach wechseln sich Finger und Daumen ab. Dadurch entsteht ein durchgehender Achtel-Fluss.',
    'Akkordfolge: Em – Cmaj7 – G – D. Leersaiten klingen schön mit. Lass die Töne möglichst lange klingen.',
  ],
  howTo: [
    'Zuerst nur den Daumen: Basstöne auf 1 2 3 4, wie in der Wechselbass-Übung.',
    'Dann den Pinch auf 1 dazu (Daumen + Ringfinger auf der hohen E-Saite).',
    'Dann die Finger auf den "und": Mittelfinger auf der B-Saite, Zeigefinger auf der G-Saite.',
    'Zählen: "1 und 2 und 3 und 4 und" – Daumen auf den Zahlen, Finger auf "und".',
  ],
  mistakes: [
    'Der Daumen passt sich den Fingern an und wird unregelmäßig – der Daumen ist der Chef, die Finger passen sich an.',
    'Die Töne werden abgedämpft, weil Finger der Greifhand an Nachbarsaiten kommen: Fingerkuppen steil aufsetzen.',
  ],
  key: { root: 'G', scale: 'major' },
  harmony: ['Em', 'Cmaj7', 'G', 'D'],
  grips: { Em: '0-2-2-0-0-0', Cmaj7: 'x-3-2-0-0-0', G: '3-2-0-0-0-3', D: 'x-0-0-2-3-2' },
  check: 'chord',
  heldShapes: true,
  tempo: { start: 50, target: 80 },
  criterion: '4 Durchgänge bei 80 BPM, Daumen gleichmäßig, alle Fingertöne hörbar (Selbsteinschätzung).',
  application:
    'Über einen ruhigen Psychedelic-Groove in G die Folge mit Travis-Muster begleiten. (Backing Tracks kommen in Phase 2.)',
  polyphonic: true,
  listenCheck: true,
  tex: `
\\ts 4 4
:8 (0.6 0.1){ch "Em"} 0.2 2.4 0.3 0.6 0.2 2.4 0.3 |
(3.5 0.1){ch "Cmaj7"} 0.2 2.4 0.3 3.5 0.2 2.4 0.3 |
(3.6 3.1){ch "G"} 0.2 0.4 0.3 3.6 0.2 0.4 0.3 |
(0.4 2.1){ch "D"} 3.2 0.5 2.3 0.4 3.2 0.5 2.3
`,
}

export default exercise
