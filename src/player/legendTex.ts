/** Mini-Tab, der jedes Technik-Zeichen genau so zeigt, wie es in den Übungen erscheint. */
export const LEGEND_TEX = `
\\tempo 80
\\ts 4 4
5.3{h}.4{txt "1"} 7.3.4 7.3{h}.4{txt "2"} 5.3.4 |
7.3{b (0 4)}.4{txt "3"} 7.3{b (0 2)}.4{txt "4"} 7.3{v}.4{txt "5"} 5.3{sl}.4{txt "6"} |
7.3.4 0.3{x}.4{txt "7"} 5.6{pm}.4{txt "8"} (5.3 5.2 5.1).4{sd txt "9"} |
(5.3 5.2 5.1).4{su txt "10"} r.4{txt "11"} 7.3{g}.4{txt "12"} r.4 |
5.3.2{txt "Halbe"} 5.3.4{txt "Viertel"} 5.3.8{txt "Achtel"} 5.3.16{txt "16tel"} 5.3.16 |
5.3.4{d txt "Viertel mit Punkt"} 5.3.8 5.3.8{tu 3 txt "Triole"} 5.3.8{tu 3} 5.3.8{tu 3} r.4
`

export const LEGEND_ITEMS: [string, string, string][] = [
  ['1', 'Hammer-on (Bogen mit H)', 'Nur den ersten Ton anschlagen, den zweiten mit dem Finger „aufhämmern“.'],
  ['2', 'Pull-off (Bogen mit P)', 'Höheren Ton anschlagen, Finger seitlich abziehen – der tiefere klingt.'],
  ['3', 'Bending „full“', 'Saite einen Ganzton hochziehen: Klingt wie 2 Bünde höher.'],
  ['4', 'Bending „½“', 'Saite einen Halbton hochziehen: Klingt wie 1 Bund höher.'],
  ['5', 'Vibrato (Wellenlinie)', 'Ton gleichmäßig leicht hoch und zurück bewegen.'],
  ['6', 'Slide („sl.“ und Linie)', 'Mit dem Finger auf der Saite zum nächsten Ton gleiten, ohne neu anzuschlagen.'],
  ['7', 'Dead Note (x)', 'Saite nur locker berühren und anschlagen: perkussives „Tschk“ ohne Tonhöhe.'],
  ['8', 'Palm Mute (P.M.)', 'Handballen der Anschlagshand am Steg leicht auf die Saiten legen.'],
  ['9', 'Abschlag (⊓-Zeichen)', 'Von oben nach unten anschlagen (Richtung Boden).'],
  ['10', 'Aufschlag (V)', 'Von unten nach oben anschlagen.'],
  ['11', 'Pause (Zeichen auf der Mittellinie)', 'Nichts spielen, aber weiterzählen.'],
  ['12', 'Ghost Note (Zahl in Klammern)', 'Sehr leise gespielter Ton.'],
]
