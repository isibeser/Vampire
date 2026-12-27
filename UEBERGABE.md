# Nachtsiegel: Übergabe

**Diese Datei zuerst lesen.** Sie reicht, damit eine andere KI oder ein anderer Mensch sofort weiterarbeiten kann. Sie wird bei jeder Sicherung erneuert. Der genaue Zwischenstand steht ganz unten unter „Stand der Arbeit“.

## Was das ist

Ein düsteres 3D-Vampir-Horror-Abenteuer mit Burg- und Reichsaufbau für den Browser (Handy und Computer), auf Deutsch. Three.js 0.170, reine Skriptdateien, kein Bauschritt. Alle Namen im Code sind deutsch.

- Gespielt wird es hier: https://isibeser.github.io/Vampire/
- Zweig `main`: die fertige Webseite. GitHub Pages zeigt genau diesen Zweig.
- Zweig `quelle` (dieser hier): der Quellcode mit Tests, Bauwerkzeugen und Wissen. **Hier wird entwickelt.**

## In fünf Minuten arbeitsfähig

```
git clone -b quelle https://github.com/isibeser/Vampire.git nachtsiegel
cd nachtsiegel
node starten.js                  # Spiel unter http://localhost:8080
cd tests && npm install          # einmalig, holt Playwright
node tuercheck.js                # schneller Test, baut alle Räume
```

Danach lesen: `CLAUDE.md` (Regeln), `PROMPT.md` (der große Bauauftrag, daran wird gerade gearbeitet), `wissen/code.md` (Aufbau des Codes), `tests/LIESMICH.md`.

## Was der Auftraggeber will

1. **Neuester Auftrag (27.12.2026, gilt vor allem anderen):** das ganze Spiel noch einmal stark aufwerten.
   - Grafik in **allen** Sequenzen hervorragend. Beispiel für schlecht: beim erzwungenen Bluttrinken waren die Tropfen Dreiecke.
   - Atmosphäre, Dialoge und Geschichte wie ein Vampir-Horror-Kinofilm.
   - Mechanik mit großer Tiefe: Vampire erschaffen, Zusammenhänge der Parteien (Menschen, Werwölfe, Vampire, Heiliger Krieg), Ausbau, Handel, Erschaffen.
   - Schreckmomente viel gruseliger, vor allem die erste Begegnung mit dem Vampir (erst am Fenster, dann kommt er herein).
   - Erst ein ausführlicher Prompt, dann danach durchführen. Der Prompt ist `PROMPT.md`.
2. **Tempo:** Die Handlung läuft immer auf Hochtouren. Höchstens vier Sätze, dann steuert oder antwortet man wieder.
3. **Look:** genau wie die Grafikprobe unter https://isibeser.github.io/Vampire/grafikprobe/ . Blut muss flüssig aussehen, nicht wie Würste. Runde Formen, nichts Kantiges.
4. **Vorbilder nur im Geist:** Vampires Dawn 2 und 3, die Urvampir-Familie aus Vampire Diaries, Zelda (Ocarina of Time, Breath of the Wild). Nichts kopieren, nur eigene Namen, Figuren, Bilder und Klänge.
5. Kamera hinter der Figur. Keine Krallen, der Held kämpft mit der Blutklinge.
6. Nach dem Ende der Geschichte muss man weiterspielen können.
7. Blut ja. Keine Folter, nichts Sexuelles, keine Gewalt an Kindern, keine Tierquälerei.
8. Gespräche mit ihm: Deutsch, einfache ganze Sätze, Ergebnis zuerst. Keine Wendungen der Geschichte im Chat verraten. Er spielt meistens im Safari auf dem Handy.

## Eine neue Fassung veröffentlichen

1. `FASSUNG` in `web/seite.py` um eins erhöhen. Neue Skripte in `spiel/index.html` eintragen und `ANZAHL` in `web/einzeln.py` und `web/seite.py` anpassen.
2. `python3 web/kulissenliste.py`, dann `python3 web/seite.py /tmp/seite --adresse https://isibeser.github.io/Vampire/`
3. Zweig `main` auschecken, den Inhalt von `/tmp/seite` darüber kopieren. **Stehen lassen:** `grafikprobe/`, `lizenzen/`, `.nojekyll`, `README.md`.
4. Committen und auf `main` schieben. Nach etwa einer Minute ist es online.
5. Alte Spielstände (`v: 5`) müssen weiter laden: `node tests/alte-staende.js 5 12 15 18 20`.

## Tests für einzelne Szenen

`tests/szenen/NAME_*.js` spielt eine Szene und legt Bilder nach `tests/ausgabe/`. Davor gehört jeweils die Datei `NAME_kopf.js`:

```
cd tests
cat szenen/finale_kopf.js szenen/finale_enden.js > /tmp/x.js
node szenen.js probe /tmp/x.js 430 800
```

Auf der Titelseite gibt es Knöpfe für Kostproben (`probe` bis `probe9`), die direkt in spätere Kapitel springen.

## Was wo gebaut ist

| Datei in `spiel/` | Inhalt | Spielstand |
| --- | --- | --- |
| geschichte.js | Hauptaufgaben, Anfang, Szenen, Regie (`kamera`, `folge`, `szene`) | `S.q`, `S.f` |
| ort.js | Räume, Gegner, Rätsel | |
| kampf.js, magie.js | Blutklinge, Effekte, Zauber beider Seiten | |
| modell.js, figuren/ | echte 3D-Menschen an 17 Knochen, Aussehen in `LOOK` | |
| kulisse.js, kulissen/ | Räume mit ausgerechnetem Licht (gebaut mit `werkzeug/kulisse.py`, Blender) | |
| effekt.js | Bild nach dem Bild: Glühen, Dunst, Schärfe, Farben | |
| klang.js | alle Töne, im Code erzeugt | |
| handel.js | Markt, Mine, Silber, Bluthandel | `S.muenzen` |
| dornhag.js | Lehrer Raban, das Dorf Dornhag | `S.dh` |
| brut.js | eigene Vampire: Treue, Durst, Wesen, Verrat | `S.hf`, `S.diener` |
| krieg.js | Heiliger Krieg, Uhr 0 bis 12 | `S.kg` |
| reich.js | vier Dörfer, zweite Burg, Reichskarte | `S.rk` |
| rudel.js | Werwölfe | `S.ru` |
| turm.js, besuch.js | Turm des Uhrmachers, Besuch am Tag | `S.tu`, `S.be` |
| jaegerin.js, mahl.js | Nacht als Jägerin, Festmahl | `S.jn`, `S.ml` |
| finale.js | Särge, Endkampf in drei Formen, sechs Enden | `S.fn` |

Szenen setzen am Anfang `G.fest = true` und müssen es am Ende wieder auf `false` setzen, sonst hängt das Spiel. Abläufe immer mit `spaeter(sekunden, f)` oder `folge(...)`, nie mit `setTimeout`.

## Stand der Arbeit

- **Online ist Fassung 20** (27.12.2026, 12:25 Uhr): die ganze Geschichte bis zum Finale mit sechs Enden.
- **In Arbeit: Fassung 21, „Blut und Grusel“.** Reihenfolge und Einzelheiten stehen in `PROMPT.md`.

### Erledigt an Fassung 21

- Durchsicht des Anfangs. Gefunden: alle Spritzer im Spiel (Blut, Staub, Funken, Wasser) sind Vierflächner aus `spritz` in `spiel/ort.js`. Alle Schreckgesichter (`skK` in `spiel/zeug.js`, gezeigt von `schreck` in `spiel/spiel.js`) sind noch alte Comic-Fratzen.
- `G.szenen` in `geschichte.js`: einzelne Szenen für Tests direkt starten.
- Großer Prompt für Fassung 21 bis 24 fertig (`PROMPT.md`). Er ist der Arbeitsplan.
- `spiel/blut.js`: neues flüssiges Blut für das ganze Spiel (`W.blut`). Runde Tropfen, Fäden (`faden`), hängende Tropfen (`reift`), Lachen, Wandspritzer, Funken, Staub. Dazu Blut auf der Haut (`rinnsal`, `stelle`, `biss`), das noch nicht im Bild geprüft ist.
- Bühnenlicht: `A.buehne({karte, lampe, mond, umgeb}, tempo, jetzt)` dimmt das gebackene Licht je Szene, `A.buehne()` setzt zurück. `A.finster(v)` wirkt jetzt auch in gebackenen Räumen.
- `spiel/schreck.js` (`W.sk`): fünf echte Schreckgesichter aus den 3D-Figuren (fremder, mira, bleich, stein, tot). Aufruf weiter über `A.schreck(art, ...)`. `W.sk.grausig(fig)` verzerrt eine Figur, `W.sk.miene(fig, {...})` steuert Kiefer, Lächeln, Lider. Die gezeichneten Fratzen sind weg.
- `spiel/klang.js`: neue raue Schreckklänge (Schrei, Glas, Laden, Riegel, Zunder, Flamme). Prüfen mit `node tests/klangprobe.js`.
- `spiel/erstenacht.js`: die erste Nacht ist ganz neu inszeniert, vom Abendessen bis „Ihr nach!“. Jede Szene lässt sich einzeln starten: `G.ersteNacht.abend()`, `.fenster()`, `.amGlas()`, `.umdrehen()`, `.klopfen()`, `.gast()`, `.tisch()`, `.leererStuhl()`, `.leer()`. Bilder quer und hoch geprüft. Ablauftests: `tests/szenen/nacht_ablauf.js` und `nacht_fenster.js` (hilf.js davor, `node tests/szenen.js`).
- `spiel/modell.js`: lange Frauenhaare haben jetzt Strähnen und Glanz statt einer glatten Haube (`straehnen`, `haarM`).
- `spiel/kulisse.js`: `W.kulisse.flamme` ist eine einzelne Kerze mit eigener Helligkeit. Szenenlampen gehen bei gedimmtem Bühnenlicht vor.

### Als Nächstes

1. Verwandlung in `geschichte.js` (`griff`, `trink`, `seinBlut`, `lauf`, `boden`) in neun Einstellungen neu bauen, mit `W.blut.faden/reift/rinnsal/biss`. Drehbuch in `PROMPT.md`. Alte Teile raus: `faeden`, `klecks`, Comicwörter, `A.comic`.
2. Dann Ott (erster Biss), Schwelle, Erwachen im Sarg genauso prüfen: keine Comicseiten, keine Comicwörter mehr.
3. Kampf, alte Spielstände (`tests/alte-staende.js`) und Seite testen, `FASSUNG` auf 21, hochladen.
4. Danach Dialoge (22), Mechanik (23), Feinschliff (24), siehe `PROMPT.md`.

