import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'rhythmus-02-ska',
  path: 'rhythmus',
  order: 2,
  title: 'Ska-Upstrokes auf jedem "und"',
  goal: 'Du spielst bei schnellem Tempo auf jedem "und" einen kurzen Aufschlag, während die Hand gleichmäßig in Achteln durchschwingt.',
  explanation: [
    'Ska ist schneller und hüpfender als Reggae: Die Gitarre spielt auf jedem "und" zwischen den Zählzeiten, immer als Aufschlag (von unten nach oben).',
    'Die Anschlagshand bewegt sich durchgehend auf und ab wie bei Achteln. Auf der Zählzeit geht sie nach unten, ohne die Saiten zu treffen, auf dem "und" trifft sie nach oben.',
    'Akkorde: C – Am – F – G, die klassische Folge aus vielen Ska- und Pop-Songs. Gegriffen als Barré, angeschlagen werden nur die oberen vier Saiten. Barré kannst du schon, hier geht es nur um die rechte Hand.',
  ],
  howTo: [
    'Griffe (siehe Griffbilder): C = x-3-5-5-5-3, Am = 5-7-7-5-5-5, F = 1-3-3-2-1-1, G = 3-5-5-4-3-3.',
    'Erst bei 90 BPM: Hand schwingt in Achteln, trifft nur auf dem Weg nach oben die oberen 3–4 Saiten.',
    'Akkord nach jedem Anschlag kurz abdämpfen (Druck der Greifhand lösen) – das gibt den typischen "Tschak"-Klang.',
    'Tempo langsam steigern. Ska liegt oft zwischen 130 und 160 BPM.',
  ],
  mistakes: [
    'Die Hand bleibt zwischen den Anschlägen stehen: Dann wackelt das Timing. Immer durchschwingen.',
    'Tiefe Saiten klingen mit: Der Aufschlag trifft nur die oberen Saiten, kurzer, kleiner Bewegungsbogen.',
  ],
  key: { root: 'C', scale: 'major' },
  harmony: ['C', 'Am', 'F', 'G'],
  grips: { C: 'x-3-5-5-5-3', Am: '5-7-7-5-5-5', F: '1-3-3-2-1-1', G: '3-5-5-4-3-3' },
  check: 'chord',
  heldShapes: true,
  tempo: { start: 90, target: 140 },
  criterion: '4 Durchgänge bei 140 BPM mit gleichmäßig durchschwingender Hand und kurzen Anschlägen (Selbsteinschätzung).',
  application:
    'Über einen Ska-Groove in C Upstrokes spielen und nach 4 Takten ein kurzes Fill auf der hohen E-Saite einbauen. (Backing Tracks kommen in Phase 2.)',
  polyphonic: true,
  listenCheck: true,
  tex: `
\\ts 4 4
:8 r (5.4 5.3 5.2 3.1){ch "C" su} r (5.4 5.3 5.2 3.1){su} r (5.4 5.3 5.2 3.1){su} r (5.4 5.3 5.2 3.1){su} |
r (7.4 5.3 5.2 5.1){ch "Am" su} r (7.4 5.3 5.2 5.1){su} r (7.4 5.3 5.2 5.1){su} r (7.4 5.3 5.2 5.1){su} |
r (3.4 2.3 1.2 1.1){ch "F" su} r (3.4 2.3 1.2 1.1){su} r (3.4 2.3 1.2 1.1){su} r (3.4 2.3 1.2 1.1){su} |
r (5.4 4.3 3.2 3.1){ch "G" su} r (5.4 4.3 3.2 3.1){su} r (5.4 4.3 3.2 3.1){su} r (5.4 4.3 3.2 3.1){su}
`,
}

export default exercise
