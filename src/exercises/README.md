# Neue Übung anlegen

1. Eine vorhandene Datei in `data/` kopieren und umbenennen, z. B. `freestyle-03-mein-lick.ts`.
2. `id` ändern (gleich wie der Dateiname), `path`, `order`, Texte und `tex` anpassen.
3. `npm test` ausführen. Die Tests prüfen automatisch Töne, Taktlängen, Griffe und Spielbarkeit
   und sagen genau, welcher Takt und welcher Schlag nicht stimmt.
4. Die App lädt alle Dateien in `data/` von selbst. Sonst ist nichts zu tun.

## alphaTex in Kürze

| Schreibweise | Bedeutung |
|---|---|
| `\ts 4 4` | 4/4-Takt |
| `5.3` | Bund 5 auf Saite 3 (Saite 1 = hohe E-Saite) |
| `5.3.8` | dasselbe als Achtel (`.1` ganze, `.2` halbe, `.4` Viertel, `.8` Achtel, `.16` Sechzehntel) |
| `:8` | ab hier sind alle Töne Achtel, bis eine andere Dauer kommt |
| `r.4` | Viertelpause |
| `(5.3 5.2 5.1).4` | Akkord: drei Töne gleichzeitig |
| `\|` | Taktstrich |
| `5.3{h} 7.3` | Hammer-on (bzw. Pull-off, wenn der zweite Ton tiefer ist) |
| `7.3{b (0 2)}` | Bending einen Halbton (`4` = Ganzton), `{b bend (0 2 2)}` = ziehen und halten |
| `7.3{v}` / `5.3{sl}` / `0.3{x}` / `5.6{pm}` | Vibrato / Slide / Dead Note / Palm Mute |
| `5.3.4{ch "Am7"}` | Akkordname über dem Schlag |
| `(…).8{su}` / `{sd}` | Aufschlag / Abschlag |
| `5.3.4{d}` | punktiert |
| `5.1.8{tu 3}` | Triole |

Wichtig: Effekte am Ton (h, b, v, sl, x, pm) stehen **vor** der Dauer, Effekte am Schlag (ch, su, sd, d, tu, txt) **danach**.
