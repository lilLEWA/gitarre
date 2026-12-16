import type { Exercise } from '../types'

const exercise: Exercise = {
  id: 'technik-01-hammer-pull',
  path: 'technik',
  order: 1,
  title: 'Hammer-on und Pull-off in Lage 1',
  goal: 'Du spielst Hammer-ons und Pull-offs so, dass der gebundene Ton fast genauso laut klingt wie der angeschlagene.',
  explanation: [
    'Beim Hammer-on schlägst du nur den ersten Ton an. Den zweiten erzeugst du, indem ein Finger der Greifhand kräftig auf den höheren Bund "hämmert". Im Tab: Bogen mit H.',
    'Beim Pull-off ist es umgekehrt: Beide Finger liegen schon, du schlägst den höheren Ton an und ziehst den Finger seitlich leicht nach unten ab – wie ein kleines Zupfen. Im Tab: Bogen mit P.',
    'Zusammen heißt das Legato: weniger Anschläge, fließendere Linien. Das ist die Grundlage für schnelle Pentatonik-Licks.',
    'Auf der Akustik brauchst du etwas mehr Kraft als auf der E-Gitarre. Wenn es hier sauber klingt, wird es auf der E-Gitarre leicht.',
  ],
  howTo: [
    'Hammer-on: Zeigefinger auf Bund 5, anschlagen, dann den Ringfinger (oder kleinen Finger) mit der Fingerkuppe senkrecht und schnell direkt hinter den Bundstab setzen.',
    'Pull-off: Beide Finger aufsetzen, anschlagen, dann den oberen Finger seitlich Richtung Boden abziehen, sodass er die Saite leicht anzupft. Der Zeigefinger bleibt fest.',
    'Erst jedes Paar einzeln wiederholen, dann den ganzen Tab.',
    'Leise Saiten: Die nicht gespielten Saiten mit dem Handballen der Anschlagshand und den freien Fingern der Greifhand abdämpfen.',
  ],
  mistakes: [
    'Der zweite Ton ist viel leiser: Finger hämmert zu langsam oder zu weit weg vom Bundstab.',
    'Beim Pull-off klingt eine andere Saite mit: Du ziehst zu stark ab – weniger Kraft, mehr Richtung.',
    'Ein zweiter Ton "rutscht" zu früh: Hammer-on im Rhythmus lassen, also genau auf die Achtel.',
  ],
  key: { root: 'A', scale: 'minorPent' },
  check: 'scale',
  positions: [1],
  tempo: { start: 50, target: 80 },
  criterion: '3 Durchgänge bei 80 BPM, bei denen jeder gebundene Ton deutlich hörbar ist und der Rhythmus gleichmäßig bleibt.',
  application:
    'In einer Improvisation über A-Moll jede Phrase mit mindestens einem Hammer-on oder Pull-off beginnen. (Backing Tracks kommen in Phase 2.)',
  polyphonic: false,
  listenCheck: false,
  tex: `
\\ts 4 4
:8 5.6{h} 8.6 5.5{h} 7.5 5.4{h} 7.4 5.3{h} 7.3 |
5.2{h} 8.2 5.1{h} 8.1 8.1{h} 5.1 8.2{h} 5.2 |
7.3{h} 5.3 7.4{h} 5.4 7.5{h} 5.5 8.6{h} 5.6 |
7.5{h} 5.5 7.5{h} 5.5 7.4.2
`,
}

export default exercise
