import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'technik-02-bending',
  path: 'technik',
  order: 2,
  title: 'Bending mit Zielton',
  goal: 'Du ziehst eine Saite genau auf die Tonhöhe des Zieltons – erst einen Halbton, dann einen Ganzton – und hältst ihn ruhig.',
  explanation: [
    'Beim Bending drückst du die Saite quer zum Hals, dadurch wird der Ton höher. Wichtig ist nicht das Ziehen, sondern das Treffen: Ein Bending, das zu tief landet, klingt schief.',
    'Der Trick: Erst den Zielton normal greifen und anhören, dann denselben Ton per Bending erreichen. So lernt dein Ohr, wohin du ziehst.',
    'Takt 1–2: Halbton-Bending auf der G-Saite von D nach Eb (Bund 7 auf die Tonhöhe von Bund 8). Eb ist die Blue Note in A – deshalb klingt das so bluesig.',
    'Takt 3–4: Ganzton-Bending auf der B-Saite von G nach A (Bund 8 auf die Tonhöhe von Bund 10). Auf der Akustik ist das schwer. Wenn es nicht geht, zieh erst nur halb – aber G# klingt in A-Moll falsch, also lieber langsam auf den vollen Ganzton hinarbeiten.',
    'Im Tab: Pfeil nach oben mit "½" (Halbton) oder "full" (Ganzton).',
  ],
  howTo: [
    'Drei Finger auf die Saite: Ringfinger auf dem Bund, Mittel- und Zeigefinger direkt dahinter helfen mitzuschieben.',
    'Die Kraft kommt aus dem Handgelenk (Drehen wie beim Türknauf), nicht aus den Fingern. Der Daumen hakt sich oben am Hals ein.',
    'G-Saite und B-Saite nach oben schieben (Richtung Decke).',
    'Hören: Klingt der gezogene Ton genauso wie der gegriffene Zielton davor? Wenn es "schwebt", bist du daneben.',
    'Am Ende des Tabs: Vibrato auf dem A (Bund 5, hohe E-Saite) – kleine, gleichmäßige Bewegungen.',
  ],
  mistakes: [
    'Zu tief gezogen – der häufigste Fehler. Lieber ein bisschen zu weit üben und zurück, um das Ziel zu spüren.',
    'Andere Saiten klingen mit: Die Finger hinter dem Bending dämpfen die tieferen Saiten ab.',
    'Der gezogene Ton wackelt: Handgelenk ruhig halten, wenn das Ziel erreicht ist.',
  ],
  key: { root: 'A', scale: 'blues' },
  check: 'scale',
  tempo: { start: 50, target: 70 },
  criterion: '4 Bendings hintereinander, die genauso hoch klingen wie der gegriffene Zielton, bei 70 BPM.',
  application:
    'Über einen langsamen Blues in A je Runde ein Halbton-Bending auf die Blue Note setzen. (Backing Tracks kommen in Phase 2, der Bending-Trainer mit Mikrofon in Phase 5.)',
  polyphonic: false,
  listenCheck: true,
  tex: `
\\ts 4 4
8.3.2{txt "Ziel"} 7.3{b bend (0 2 2)}.2 |
7.3{b bend (0 2 2)}.4 5.3.4 7.4.2 |
10.2.2{txt "Ziel"} 8.2{b bend (0 4 4)}.2 |
8.2{b bend (0 4 4)}.4 5.2.4 5.1{v}.2
`,
}

export default exercise
