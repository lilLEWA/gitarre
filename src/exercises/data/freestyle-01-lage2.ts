import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'freestyle-01-lage2',
  path: 'freestyle',
  order: 1,
  title: 'Pentatonik: Lage 2 an Lage 1 anschließen',
  goal: 'Du wechselst in der A-Moll-Pentatonik flüssig zwischen Lage 1 (Bund 5) und Lage 2 (Bund 7–10), ohne nachzudenken.',
  explanation: [
    'Die Box, die du kennst, ist Lage 1. Lage 2 liegt direkt rechts daneben und teilt sich mit Lage 1 die Töne auf Bund 7 und 8. Diese gemeinsamen Töne sind die Brücke.',
    'Der Wechsel passiert hier auf der G-Saite: Bund 7 gehört zu beiden Lagen. Von dort rutscht die Hand zwei Bünde höher und spielt Lage 2.',
    'Wer zwei Lagen verbinden kann, hat eine Oktave mehr zum Erzählen und klebt nicht mehr in einer Box. Das ist der erste Schritt zum ganzen Griffbrett.',
  ],
  howTo: [
    'Öffne die Griffbrett-Ansicht mit A-Moll-Pentatonik und blende nur Lage 1 und 2 ein. Präg dir die gemeinsamen Töne ein.',
    'Takt 1: Lage 1 aufwärts, Zeigefinger auf Bund 5.',
    'Takt 2: Auf der G-Saite Bund 9 mit dem Ringfinger – jetzt bist du in Lage 2 (Zeigefinger über Bund 7).',
    'Takt 3: Lage 2 abwärts bis zur tiefen E-Saite, Bund 8.',
    'Takt 4: zurück in Lage 1 und auf dem Grundton A landen.',
  ],
  mistakes: [
    'Beim Lagenwechsel springt die ganze Hand – besser: Daumen bleibt hinten am Hals und gleitet mit.',
    'Der Wechsel kommt zu spät und der Rhythmus stockt. Erst bei 50 BPM sauber, dann steigern.',
  ],
  key: { root: 'A', scale: 'minorPent' },
  check: 'scale',
  positions: [1, 2],
  tempo: { start: 60, target: 90 },
  criterion: '3 Durchgänge hintereinander sauber bei 90 BPM (Achtel), ohne Stocken beim Lagenwechsel.',
  application:
    'Über einen langsamen Groove in A-Moll improvisieren und dabei mindestens einmal pro Runde die Lage wechseln. (Backing Tracks kommen in Phase 2.)',
  polyphonic: false,
  listenCheck: false,
  tex: `
\\ts 4 4
:8 5.6 8.6 5.5 7.5 5.4 7.4 5.3 7.3 |
9.3 8.2 10.2 8.1 10.1 8.1 10.2 8.2 |
9.3 7.3 10.4 7.4 10.5 7.5 10.6 8.6 |
7.5 5.5 8.6 5.6 7.4.2
`,
}

export default exercise
