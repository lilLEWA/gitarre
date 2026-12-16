import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'rhythmus-01-reggae',
  path: 'rhythmus',
  order: 1,
  title: 'Reggae-Offbeat: kurz auf 2 und 4',
  goal: 'Du spielst kurze, trockene Akkordanschläge genau auf 2 und 4 und lässt auf 1 und 3 bewusst Stille.',
  explanation: [
    'Im Reggae spielt die Gitarre nicht auf der 1. Sie setzt einen kurzen "Skank" auf 2 und 4 – fast wie eine Snare. Die Stille dazwischen ist genauso wichtig wie der Anschlag.',
    'Benutzt werden kleine Dreiklänge auf den oberen drei Saiten. Am (C E A, Bund 5) und D (D F# A, Bund 7/5) liegen nah beieinander, nur zwei Finger bewegen sich.',
    'Die Folge Am – D ist "Moll-Dorisch": Der D-Dur-Akkord enthält das F# aus A-dorisch. Diesen Sound hörst du oft im Roots-Reggae.',
    'Kurz wird der Akkord, indem du direkt nach dem Anschlag den Druck der Greifhand löst (Finger bleiben auf den Saiten liegen). So dämpfst du ab, ohne die Anschlagshand zu stoppen.',
  ],
  howTo: [
    'Griffe: Am = Bund 5 auf G-, B- und hoher E-Saite (Barré oder drei Finger). D = G-Saite Bund 7, B-Saite Bund 7, hohe E-Saite Bund 5.',
    'Laut zählen "1 2 3 4" und nur auf 2 und 4 anschlagen, Abschlag.',
    'Direkt nach dem Anschlag den Druck lösen: Der Akkord soll nur eine Achtel lang klingen (wie "tschk").',
    'Auf 1 und 3 die Hand trotzdem mitbewegen (Luftschlag), damit das Timing stabil bleibt.',
  ],
  mistakes: [
    'Der Akkord klingt zu lang: Druck schneller lösen, die Finger aber liegen lassen.',
    'Du rutschst auf die 1: Lautes Zählen hilft, später nur noch "2" und "4" mitdenken.',
    'Zu schnell: Reggae ist entspannt. 70 BPM fühlen sich langsam an – genau richtig.',
  ],
  key: { root: 'A', scale: 'dorian' },
  harmony: ['Am', 'D', 'Am', 'D'],
  grips: { Am: 'x-x-x-5-5-5', D: 'x-x-x-7-7-5' },
  check: 'chord',
  heldShapes: true,
  tempo: { start: 60, target: 76 },
  criterion: '4 Durchgänge bei 76 BPM, jeder Anschlag kurz und genau auf 2 und 4 (Selbsteinschätzung).',
  application:
    'Über einen Reggae-Groove in A-Moll die Skanks spielen, dann einen Takt Pentatonik-Fill einbauen. (Backing Tracks kommen in Phase 2.)',
  polyphonic: true,
  listenCheck: true,
  tex: `
\\ts 4 4
r.4 (5.3 5.2 5.1).8{ch "Am" sd} r.8 r.4 (5.3 5.2 5.1).8{sd} r.8 |
r.4 (7.3 7.2 5.1).8{ch "D" sd} r.8 r.4 (7.3 7.2 5.1).8{sd} r.8 |
r.4 (5.3 5.2 5.1).8{ch "Am" sd} r.8 r.4 (5.3 5.2 5.1).8{sd} r.8 |
r.4 (7.3 7.2 5.1).8{ch "D" sd} r.8 r.4 (7.3 7.2 5.1).8{sd} r.8
`,
}

export default exercise
