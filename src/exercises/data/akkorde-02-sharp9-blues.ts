import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'akkorde-02-sharp9-blues',
  path: 'akkorde',
  order: 2,
  title: 'Dominant-7 und 7#9 im Blues in E',
  goal: 'Du spielst E7#9, A7 und B7 im synkopierten Rhythmus und wechselst ohne Unterbrechung.',
  explanation: [
    'E7#9 ist der "Hendrix-Akkord". Er enthält die große Terz G# und gleichzeitig ein G (das #9). Dur und Moll reiben sich – deshalb klingt er rau und bluesig. Klassisch für Rock, Funk und Blues-Rock.',
    'Eigentlich heißt das #9 von E "Fisis" (F##). Auf der Gitarre schreibt man es fast immer als G – so auch hier.',
    'A7 und B7 sind die anderen beiden Akkorde im Blues in E. Alle drei sind Dominant-Septakkorde: Im Blues darf jeder Akkord ein 7er sein.',
    'Der Rhythmus ist synkopiert: Einige Anschläge liegen auf dem "und" zwischen den Schlägen. Das gibt den Funk.',
  ],
  howTo: [
    'E7#9 (x-7-6-7-8-x): Mittelfinger A-Saite Bund 7, Zeigefinger D-Saite Bund 6, Ringfinger G-Saite Bund 7, kleiner Finger B-Saite Bund 8. Tiefe und hohe E-Saite abdämpfen.',
    'A7 (5-x-5-6-5-x): verschobene E-Form ohne Quinte. A-Saite und hohe E-Saite abdämpfen.',
    'B7 (x-2-1-2-0-2): der offene Griff. Die leere B-Saite klingt mit.',
    'Rhythmus zählen: "1 – und 2 und – 3 und 4" mit Anschlag auf 1, und-von-2, und-von-3 und 4 (siehe Tab).',
    'In den Pausen Greifhand kurz lockern, damit der Akkord abreißt.',
  ],
  mistakes: [
    'Bei E7#9 klingt die hohe E-Saite mit: Kleiner Finger liegt flach und dämpft sie mit ab.',
    'Rhythmus wird gerade: Die Anschläge auf "und" nicht auf die Zählzeit ziehen. Langsam mit Metronom.',
  ],
  key: { root: 'E', scale: 'mixolydian' },
  harmony: ['E7#9', 'A7', 'E7#9', 'B7'],
  grips: { 'E7#9': 'x-7-6-7-8-x', A7: '5-x-5-6-5-x', B7: 'x-2-1-2-0-2' },
  check: 'chord',
  heldShapes: true,
  tempo: { start: 70, target: 100 },
  criterion: '4 Durchgänge bei 100 BPM mit sauberen Wechseln und gleichmäßigen Synkopen (Selbsteinschätzung).',
  application:
    'Über einen Rock-Blues in E den Rhythmus 2 Takte lang begleiten, dann 2 Takte ein Pentatonik-Fill in E spielen. (Backing Tracks kommen in Phase 2.)',
  polyphonic: true,
  listenCheck: true,
  tex: `
\\ts 4 4
(7.5 6.4 7.3 8.2).4{ch "E7#9" sd} r.8 (7.5 6.4 7.3 8.2).8{su} r.8 (7.5 6.4 7.3 8.2).8{su} (7.5 6.4 7.3 8.2).4{sd} |
(5.6 5.4 6.3 5.2).4{ch "A7" sd} r.8 (5.6 5.4 6.3 5.2).8{su} r.8 (5.6 5.4 6.3 5.2).8{su} (5.6 5.4 6.3 5.2).4{sd} |
(7.5 6.4 7.3 8.2).4{ch "E7#9" sd} r.8 (7.5 6.4 7.3 8.2).8{su} r.8 (7.5 6.4 7.3 8.2).8{su} (7.5 6.4 7.3 8.2).4{sd} |
(2.5 1.4 2.3 0.2 2.1).4{ch "B7" sd} r.8 (2.5 1.4 2.3 0.2 2.1).8{su} r.8 (2.5 1.4 2.3 0.2 2.1).8{su} (2.5 1.4 2.3 0.2 2.1).4{sd}
`,
}

export default exercise
