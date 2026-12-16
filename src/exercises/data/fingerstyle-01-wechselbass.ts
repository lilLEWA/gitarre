import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'fingerstyle-01-wechselbass',
  path: 'fingerstyle',
  order: 1,
  title: 'Stabiler Wechselbass ("Boom-Chick")',
  goal: 'Dein Daumen spielt auf jedem Schlag gleichmäßig abwechselnd zwei Basstöne, während die Finger auf 2 und 4 den Akkord zupfen.',
  explanation: [
    'Beim Wechselbass ist der Daumen das Schlagzeug: Er spielt auf jeder Zählzeit einen Basston und wechselt dabei zwischen Grundton und einem zweiten Akkordton (meist der Quinte).',
    'Auf 2 und 4 zupfen Zeige-, Mittel- und Ringfinger gleichzeitig die oberen drei Saiten – zusammen mit dem Daumen. Das ergibt "Boom – Chick – Boom – Chick".',
    'Der Daumen muss automatisch laufen. Erst dann kannst du später Melodien darüber spielen (Travis Picking, nächste Übung).',
    'Die Griffe sind einfach, damit du dich ganz auf die rechte Hand konzentrieren kannst. Beim C liegt für den zweiten Basston zusätzlich der kleine Finger auf Bund 3 der tiefen E-Saite (Ringfinger bleibt auf der A-Saite).',
  ],
  howTo: [
    'Daumen (p) spielt nur die Basssaiten E, A, D. Zeigefinger (i) G-Saite, Mittelfinger (m) B-Saite, Ringfinger (a) hohe E-Saite.',
    'Erst nur den Daumen: 4 Basstöne pro Takt, laut zählen.',
    'Dann auf 2 und 4 die drei Finger dazu – gleichzeitig mit dem Daumen, wie ein Griff mit der ganzen Hand.',
    'Handballen kann leicht auf den Basssaiten am Steg liegen (Palm Mute) – dann wird der Bass dumpfer und der Rhythmus klarer.',
  ],
  mistakes: [
    'Der Daumen stolpert, wenn die Finger dazukommen: Tempo runter, bis es automatisch läuft.',
    'Daumen trifft die falsche Saite: Beim Wechsel nicht hinschauen, sondern den Abstand fühlen.',
  ],
  key: { root: 'C', scale: 'major' },
  harmony: ['C', 'Am', 'G', 'C'],
  grips: { C: '3-3-2-0-1-0', Am: '0-0-2-2-1-0', G: '3-2-0-0-0-3' },
  check: 'chord',
  heldShapes: true,
  tempo: { start: 60, target: 90 },
  criterion: '4 Durchgänge bei 90 BPM, ohne dass der Daumen stockt oder schneller wird (Selbsteinschätzung).',
  application:
    'Über einen ruhigen Groove in C mit Wechselbass begleiten und auf "Chick" leiser werden. (Backing Tracks kommen in Phase 2.)',
  polyphonic: true,
  listenCheck: true,
  tex: `
\\ts 4 4
3.5.4{ch "C"} (2.4 0.3 1.2 0.1).4 3.6.4 (2.4 0.3 1.2 0.1).4 |
0.5.4{ch "Am"} (2.4 2.3 1.2 0.1).4 0.6.4 (2.4 2.3 1.2 0.1).4 |
3.6.4{ch "G"} (0.4 0.3 0.2 3.1).4 2.5.4 (0.4 0.3 0.2 3.1).4 |
3.5.4{ch "C"} (2.4 0.3 1.2 0.1).4 3.6.4 (2.4 0.3 1.2 0.1).4
`,
}

export default exercise
