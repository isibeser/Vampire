# Tests

Alle Tests öffnen das Spiel in Chrome ohne Fenster und steuern es über `window.nachtsiegel`. Sie halten die Schleife des Spiels an und schalten die Zeit selbst weiter, darum laufen sie schneller als in Echtzeit.

**Einrichten:** `npm install` in diesem Ordner (holt Playwright). Gibt es kein Chrome auf dem Rechner, danach `npx playwright install chromium`. Ein anderer Browserpfad geht mit `CHROME=/pfad/zu/chrome`, ein anderer Spielordner mit `DIR=/pfad/`. Für `szenen.js` braucht es zusätzlich Python mit Pillow.

Ergebnisse landen in `ausgabe/`.

| Befehl | Was er prüft | Dauer |
| --- | --- | --- |
| `node tuercheck.js` | Baut alle 84 Räume und meldet Türen, vor denen etwas steht | Sekunden |
| `node namencheck.js` | Findet Namen im Code, die es nicht gibt (Fassung 36: `nachtigall` hielt die Geschichte beim Bürgermeister an). Nach jedem Umbau laufen lassen | 10 Sekunden |
| `node einstellungstest.js [android iphone computer]` | Einstellungen und Vollbild auf drei nachgestellten Geräten, mit Bildern | 1 Minute |
| `node speichertest.js` | Speichern, Laden, drei Plätze, Code für ein anderes Gerät | unter 1 Minute |
| `node alte-staende.js [2 3 5 …]` | Lädt 17 Stände aus Version 5. Wartet je Stand auf alle Figuren, darum am besten auf drei gleichzeitige Läufe verteilen | bis 10 Minuten |
| `node leistung.js` | Zählt Zeichenaufrufe und Dreiecke je Ort | unter 1 Minute |
| `node spieltest.js <von> <bis>` | Testspieler spielt die Geschichte ab Aufgabe `<von>`, bis die Nummer größer als `<bis>` ist. `0` beginnt neu | je Abschnitt 2 bis 15 Sekunden |
| `BILDER=/tmp/x node spieltest.js <von> <bis> [hoch]` | Dasselbe, legt aber von jeder Textzeile ein Bild ab. Lädt vorher alle Räume, das dauert eine gute Minute. Danach `python3 werkbank/szenenbogen.py /tmp/x /tmp/bogen [spalten zeilen]` für Bögen mit Text | je Abschnitt 2 bis 10 Minuten |
| `node schlachten.js <was> <skelette> <krieger> <vampire> <läufe>` | Schlachten: `ueberfall`, `kraehenfels`, `moorwacht`, `hohenfahl`. Hier kann der Testspieler verlieren | wenige Sekunden je Lauf |
| `node handeltest.js [bildordner]` | Handel: Einkommen, Preise, Silberfolgen, Bauen mit Münzen, Speichern. Mit Ordner legt er elf Bilder im Handyformat ab | unter 1 Minute |
| `node geflechttest.js [nächte]` | Die fünf Mächte über viele Nächte in vier Spielweisen, jeder eigene Zug, Überfälle, Wagen und Lügen | unter 1 Minute |
| `node haengertest.js [sekunden]` | Bricht Kämpfe mittendrin ab, wechselt den Raum und prüft, ob der Held noch laufen kann | 1 Minute |
| `node angsttest.js 10` | Eine Stunde im Zeitraffer an sechs Orten, listet jedes Vorzeichen und jeden Schreck. Meldet zu dichte Schrecken und Fehler | 20 bis 90 Sekunden |
| `node tuertest.js` | Klopft an allen fünf Haustüren, je vier Ausgänge, meldet Hänger | 2 Minuten |
| `node bisstest.js krug\|jagd\|wald` oder `finger [390 780]` | Biss mit jedem Ausgang, danach Kamera, Laufprobe und Anzeige. `finger` nutzt echte Berührungen: früh, gold, zweiter Finger, Unterbrechung. Meldet `FALSCH` | je 1 Minute |
| `node jagdtest.js 12 [hoch]` | Jagt zwölfmal hintereinander im nächtlichen Dorf mit vier Launen. Meldet `HÄNGT`, `ZU LANG` und Fehler |
| `node mustertest.js [datei.json]` | Was das Dorf glaubt: fünf Spielweisen über zehn Nächte ergeben fünf verschiedene Lieder. Dazu Lied, Karte, alle Antworten an Henrike Vogt, Verfolgung in allen Stufen, Falle, alte Stände | 1 Minute |
| `node werbetest.js [weg\|ende\|folgen]` | Nähe: sieben Menschen von Blick bis Vertrauen, einmal klug und einmal arglos (muss hereinfallen), jede Absicht mit jeder Antwort, Tanz, Befehl, Versetzen, Eifersucht, Zeitung, Gefährte, alte Stände, Textlängen. Die drei Teile können gleichzeitig laufen | je 1 Minute |
| `node kerkertest.js [raetsel\|fort\|rueck]` | Hinter Gittern: 400 Fälle auf Eindeutigkeit, zwei Spielweisen im Verhör, alle Mittel und Schicksale, Zuschlagen an fünf Orten, Geheimnisse, drei Nächte, Glockenturm auf drei Wegen, Tausch, alle vier Arten der Rückkehr, Überfall, alte Stände | 1 Minute |
| `node nachttest.js [musse\|uhr\|chemie\|pfade\|orte]` | Die offene Nacht: Karten mit jedem Ausgang, acht Gräber, Beichte, Theater, Turmuhr, zwölf Regeln der Nachtchemie, vier Bildnisse und Künste, Jagd in Dornhag, Salzbrunn und Moorbach. Die fünf Teile dürfen gleichzeitig laufen | je Teil unter 1 Minute |
| `WEG=0 node neulingstest.js dornhag geht 90` | Ein Neuling läuft stur zum Pfeil und tippt den angebotenen Knopf. Ort `dornhag` oder `rabenfurt`, Laune `rennt`, `geht` oder `duckt`, `WEG` 0 bis 3 ist die Antwort auf „Wie soll diese Nacht enden?“. Meldet, wann er entdeckt wurde, wie lange das Auge vorher zu sehen war, Kampfzeit, Schaden und jeden gezeigten Satz | unter 1 Minute |
| `node anfangstest.js /tmp/seite [390 760]` | Spielt den Anfang im gebauten Ordner (`python3 web/seite.py /tmp/seite`) mit echten Fingern: Fenster, Tür, hinaus ins Dorf. Bilder in `ausgabe/` ansehen | 1 bis 2 Minuten |
| `node tuerbilder.js /tmp/seite [390 760]` | Geht durch jede Tür der Welt und meldet schwarze Bilder. Hochkant und quer laufen lassen | 1 bis 2 Minuten |
| `node kampfprobe.js "knecht;ghul,ghul" 3 .7` | Kampf gegen einzelne Gegner: Gruppen, Läufe, Können von 0 bis 1 | Sekunden |
| `node szenen.js <name> szenen/<datei>.js [breite höhe]` | Spielt eine Szene und legt einen Bilderbogen nach `ausgabe/<name>_0.jpg` | unter 1 Minute |
| `node waldtest.js alles` | Der tiefe Wald (Fassung 37): spielt alle sieben Szenen durch und meldet Hänger. `abbruch` lädt in jeder Szene mittendrin neu. Einzeln mit Bildern: `ast`, `jagd`, `meiler`, `koehler`, `galgen`, `glocken`, `sitz`, danach `[Sekunden je Bild] [ab] [bis]`. Umgebung: `BREIT`, `HOCH`, `VORSATZ` (Name der Bilder), `WAHL` (0 bis 2), `ZU=frueh`, `BAUM`, `Q` | 1 bis 2 Minuten |
| `node schluesselszene.js blut\|wiedersehen [ab] [bis] [Ausgang] [dicht]` | Spielt eine der beiden Schlüsselszenen durch, misst Sekunden, Sätze und Wörter und meldet Hänger. Bilder nur zwischen `ab` und `bis`, danach `python3 werkbank/bogenszene.py ziel.jpg wiedersehen_` | 10 Sekunden, mit Bildern 1 Minute |
| `node werkbank/standbild.js anfang.js bis.js blicke.js name` | Hält eine Szene an einer Stelle an und macht dort Bilder aus mehreren Blickwinkeln | 1 Minute |
| `node nachschlagewerk.js` | Schreibt `wissen/nachschlagewerk.md` neu | Sekunden |

**Gut zu wissen**

- `tuerbilder.js` meldet hochkant `DUNKEL heimweg λ`. Das ist kein Fehler: Durch diese Tür kommt im Spiel niemand herein, sie führt nur hinaus.
- Nach `p.reload()` immer `await p.geladen()` aufrufen. Es hält das Titelbild an, bis alle Figuren da sind. Ohne das dauert jedes Laden etwa 45 Sekunden länger.
- Alle Abschnitte der Geschichte liefen am 28. Dezember 2026 (Fassung 28 bis 30) mit `klar 1` durch.
- Höchstens drei Browser gleichzeitig. Bei fünf auf vier Kernen lädt ein Abschnitt länger als drei Minuten und bricht mit `Timeout 180000ms` ab. Das ist kein Fehler im Spiel.
- `spieltest.js 9 11` und `12 13` nicht gleichzeitig laufen lassen. Der erste schreibt `ausgabe/st6_12.json` mitten im Verlies, der zweite endet dann sofort mit `klar 0`.
- Der Testspieler der Geschichte (`bot6.js`, `plan6.js`) **kann nicht sterben** und bekommt für die Burgkämpfe genug Diener. Er beweist, dass alles schaffbar ist, nicht dass es richtig schwer ist.
- Die ganze Geschichte läuft am besten in Abschnitten: `0 2`, `3 8`, `9 11`, `12 13`, `14 14`, `15 16`, `17 18`. Am 26. Dezember 2026 kam der Testspieler in allen durch. Steht am Ende `klar 1`, hat alles geklappt. `klar 0` heißt, er kam nicht weiter, der Grund steht darüber.
- Abschnitte `0 4`, `5 8`, `9 11`, `12 13`, `14 14`, `15 16`, `17 18` liefen am 27. Dezember 2026 (Fassung 24) alle mit `klar 1` durch, auch die vier Särge. `20 30` (freies Spiel nach dem Ende) kennt der Testspieler noch nicht. Auf Fassung 25 liefen am 28. Dezember alle außer `15 16`, der Abschnitt ist noch offen.
- `15 16` und `17 18` scheitern manchmal am Zufall, weil Gegner den Weg versperren (`KAMPF UNENTSCHIEDEN`, `ZU LANGE`). Dann denselben Abschnitt noch einmal laufen lassen. Steht `HAENGT` im Protokoll, zeigt die Zeile, was die Figur festhalten könnte. Erst wenn er zweimal an derselben Stelle stehen bleibt, ist es ein Fehler im Spiel.
- Bleibt `12 13` sofort stehen („Verlies schon fertig“), ist der Stand `ausgabe/st6_12.json` erst im Verlies gespeichert worden. Datei löschen, dann nimmt der Test den aus `staende/`. Das neue Ritual kennt der Testspieler, er tippt im Takt.
- Der Testspieler gibt dem Browser keine Zeit zum Laden. Szenen, die auf eine Kulisse warten, dauern bei ihm darum bis zu 30 Spielsekunden länger.
- Hohenfahl verliert der Testspieler oft mehrmals, bevor er gewinnt. Das ist normal. Mit dem kleinsten Heer (4 Skelette, 2 Krieger) gewann er am 27. Dezember 2026 nur 4 von 50 Schlachten (Fassung 23: 1 von 50). Steht am Ende `ZU LANGE … feld … steht 7,22` nach mehreren verlorenen Schlachten, ist das kein Hänger.
- `staende/st6_<q>.json` sind Stände aus Version 6 am Anfang jeder Aufgabe, `st6_9…` die Unterschritte von Kapitel 5, `st5_<q>.json` stammen aus Version 5. Selbst erspielte Stände in `ausgabe/` haben Vorrang. `umgebung.js` `stand(name)` öffnet alle Möglichkeiten (`lp.alles`), damit jede Mechanik prüfbar ist. `stand(name, 1)` lässt den Stand, wie er ist.
- Im Speichertest zeigt die Zeile „erwartet B“ den Stand A. Das ist kein Fehler: Im Dorf läuft in diesem Augenblick eine Szene, und mitten in einer Szene speichert das Spiel nicht von selbst (`sicherJetzt` in `spiel.js`).
- `w5_gruft.js`, `w5_mine.js`, `w5_brunnen.js`, `w5_altar.js` sind die Lösungswege der Verliese. Sie sind zugleich die Komplettlösung.
- `szenen/`: r1b Abend und Nacht, r2b Fenster, r3b erzwungenes Blut, r4b Erwachen, r5b Grab und Ott, r6b Sonne und Brücke, r7b Burg und Bernd, r8 Spiegel und Tante, r9 Enthüllung und Wiedersehen, r10 bis r12 Finale, r13 Handyformat, r14 Dorfbrett und Hunde.

## Werkbank: eine Szene schnell als Bild ansehen

`tests/werkbank/lauf.sh nacht_klopfen 480 320 3 640` startet eine einzelne Szene und legt die Bilder als Bogen nach `ausgabe/bogen_nacht_klopfen.jpg`. Hochformat: `lauf.sh nacht_klopfen 400 700 4 700`. In den Skripten heißt `S(1.5)` anderthalb Sekunden weiter, `B('titel')` Bild, `bis(f)` warten bis f wahr ist, `T()` die große Taste drücken, `K(0)` erste Antwort wählen. Dazu gibt es `haare`, `schreck_quer`, `schreck_hoch` und die ganze erste Nacht in acht Teilen (`nacht_*`). Ohne Grafikkarte dauert ein Lauf ein bis zwei Minuten.
