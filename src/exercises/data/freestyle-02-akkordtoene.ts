import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'freestyle-02-akkordtoene',
  path: 'freestyle',
  order: 2,
  title: 'Akkordtöne treffen: 1, b3, 5, b7',
  goal: 'Du landest auf Schlag 1 und 3 jedes Takts auf einem Ton des gerade klingenden Akkords und weißt, welches Intervall es ist.',
  explanation: [
    'Ein Solo klingt "richtig", wenn auf den betonten Schlägen Akkordtöne liegen. Dazwischen darfst du frei durch die Pentatonik laufen.',
    'Intervalle sind die Namen der Töne relativ zum Grundton des Akkords. Bei Am7 (A C E G): A = 1 (Grundton), C = b3 (kleine Terz), E = 5 (Quinte), G = b7 (kleine Septime).',
    'Dm7 = D F A C, Em7 = E G B D. Alle drei Akkorde stammen aus A-Moll – deshalb passt die A-Moll-Pentatonik über alles.',
    'Tipp: Schalte im Griffbrett auf "Intervalle" und wähle den Akkord. Dann siehst du, wo 1, b3, 5 und b7 in Lage 1 liegen.',
  ],
  howTo: [
    'Spiel den Tab langsam und sag auf Schlag 1 laut das Intervall: "Eins", "Eins", "Quinte", "kleine Terz".',
    'Takt 1 (Am7): A = 1, Schlag 3: E = 5.',
    'Takt 2 (Dm7): D = 1, Schlag 3: C = b7.',
    'Takt 3 (Am7): E = 5, Schlag 3: C = b3.',
    'Takt 4 (Em7): G = b3, Schlag 3: E = 1.',
  ],
  mistakes: [
    'Nur die Finger merken, nicht den Klang: Halte auf Schlag 1 kurz inne und hör, wie der Ton zum Akkord passt.',
    'Intervalle raten statt wissen – nimm das Griffbrett zu Hilfe, bis du sie auswendig findest.',
  ],
  key: { root: 'A', scale: 'minorPent' },
  harmony: ['Am7', 'Dm7', 'Am7', 'Em7'],
  check: 'scaleChordOnStrongBeats',
  positions: [1],
  tempo: { start: 60, target: 80 },
  criterion: '3 Durchgänge bei 80 BPM, dabei das Intervall auf Schlag 1 jedes Takts richtig benennen.',
  application:
    'Über die Folge Am7 – Dm7 – Am7 – Em7 eigene Phrasen spielen, die auf Schlag 1 einen Akkordton treffen. (Backing Tracks kommen in Phase 2.)',
  polyphonic: false,
  listenCheck: true,
  tex: `
\\ts 4 4
7.4.4{ch "Am7"} 5.3.8 7.3.8 5.2.4 8.2.8 5.2.8 |
7.3.4{ch "Dm7"} 5.3.8 7.4.8 5.3.4 7.3.4 |
5.2.4{ch "Am7"} 8.2.8 5.1.8 8.1.4 5.1.8 8.2.8 |
8.2.4{ch "Em7"} 5.2.8 7.3.8 5.2.2
`,
}

export default exercise
