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

Danach lesen: `CLAUDE.md` (Regeln), `PROMPT-SZENEN.md` (der laufende Bauauftrag für Geschichte und Schlüsselszenen), `PROMPT-ANGST.md` (der Bauauftrag davor, geht danach weiter), `PROMPT.md` (der große Bauauftrag davor, ganz gebaut), `wissen/code.md` (Aufbau des Codes), `tests/LIESMICH.md`.

Weiteres Wissen: `wissen/bauplan.md` (der ganze Bauplan, zwölf Teile, **enthält alle Auflösungen der Geschichte**), `wissen/wuensche.md` (alle Wünsche und was daraus wurde), `wissen/verlauf.md` (Entscheidungen, Lehren, Schwächen), `werkzeug/LIESMICH.md` (wie Räume und Figuren entstehen), `tests/werkbank/` (schnelle Bildproben).

## Was der Auftraggeber will

0. **Das Ziel über allem (27.12.2026, 13:41 Uhr):** eine Vampir-Version von Zelda mit echter Freiheit, in der man auch ein böser Vampir sein darf, der jagt und seine Macht missbraucht. Ausgearbeitet in `PROMPT.md`, Abschnitt „Die große Vision“ (Fassungen 26 bis 30). Gebaut wird das **nach** den Fassungen 21 bis 25.
1. **Laufender Auftrag (27.12.2026):** das ganze Spiel noch einmal stark aufwerten.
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
7. Blut ja, keine Gewalt an Kindern, keine Tierquälerei. Seit dem 27.12.2026 gewünscht: Gefangene und Verhör, Verführung, freie Jagd, ein böser Weg. Wie weit das geht, steht in `PROMPT.md` unter „Feste Grenzen“ (Schmerz und Nähe werden angedeutet, das Bild blendet vorher aus, alle Beteiligten sind erwachsen).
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
| erstenacht.js, vorspann.js, verwandlung.js, erwachen.js, flug.js, rueckblick.js | die gefilmten Szenen | |
| einstellungen.js | Einstellungen und Vollbild | eigener Schlüssel |
| stimmen.js, wege.js | Blutstimmen, Gläser, Labor, Ritual, zwei Wege je Haus | `S.bs`, `S.hof[…].weg` |
| geflecht.js, wagen.js | die fünf Mächte, Handel zwischen ihnen | `S.gf` |
| finale.js | Särge, Endkampf in drei Formen, sechs Enden | `S.fn` |
| leute.js, beute.js, fenster.js | „Du bist das Monster“: nächtliche Jagd in Rabenfurt | `S.lt`, `S.mu.taten` |
| muster.js, moritat.js, fahndung.js, ermittlerin.js | „Was das Dorf glaubt“: Erklärung, Lied, Häscher, Henrike Vogt | `S.mu`, `S.fa` |
| puls.js, werbetexte.js, werben.js | „Nähe“: Umwerben, Puls, Tanz, Verrat, Gefährten | `S.wb` |
| kerker.js, kerkertexte.js, glocke.js | „Hinter Gittern“: Verhör, Tafel, Geheimnisse, Glockenturm, Rückkehr | `S.ke`, `d.weiss`, `d.zur` |
| blick.js | Ducken, Lichtkegel, das Auge über dem Kopf, der Grund jeder Entdeckung (`G.blick`) | `S.f.ducken`, `S.bf` |
| lehre.js | was wann dazukommt: `G.lehre.frei('markt')`, goldenes Zeichen, „Was ich kann“ im Buch | `S.lp` |
| musse.js, theater.js, uhr.js, chemie.js, pfade.js, fremde.js | „Die offene Nacht“: Karten, Gräber, Beichte, Theater, Turmuhr, Nachtchemie, vier Wege, Jagd in drei weiteren Dörfern | `S.ms`, `S.ch`, `S.pf`, `S.fd` |
| erstesblut.js, wiedersehen.js | Schlüsselszenen 6 und 8 aus `PROMPT-SZENEN.md`: Ott und der Schal, die Tür im Moor (`G.wieder`) | `S.f.schal`, `S.f.moorwort`, `S.f.verz` |
| hohl.js | Verlies „Die hohle Alte“: Hand, Weinende, Krone, Wurzelmutter, alle Szenen dort | `S.f.hohlDa`, `S.f.hedwig`, `S.f.herzholz` |
| tiefwald.js | „Der tiefe Wald“: Jagd vom Ast, Reisende, Kohlenmeiler, Köhlerhütte, Galgen, Glockenbäume, Hochsitz (`G.tiefwald`) | `S.tw`, `S.f.da_tiefwald` |
| letzte.js, knochen.js | gefilmte Enden von Küster und Grubenmutter, der Bau der Grubenmutter | |

Szenen setzen am Anfang `G.fest = true` und müssen es am Ende wieder auf `false` setzen, sonst hängt das Spiel. Abläufe immer mit `spaeter(sekunden, f)` oder `folge(...)`, nie mit `setTimeout`.

## Stand der Arbeit

- **Online ist Fassung 39** (31.12.2026, `main` Commit `1ec0237`, Isis Ja vom selben Abend). Als Nächstes kommt 41 (Rabenfurt wird groß). Reihenfolge und Einzelheiten stehen in `PROMPT.md` und `PROMPT-ANGST.md`. Die zweite KI arbeitet nicht mehr mit (Isi, 29.12.2026), es gibt nur noch den Zweig `quelle`.
- **Neu in Fassung 40** (31.12.2026; Isi: Anzeige beim Trinken bei Rupert nicht zu sehen, danach Kamera und Steuerung kaputt):
  - Ursache der kaputten Steuerung: Beim Halten setzt `grauen.js` eine Nahkamera, eine Lampe und die Klasse `handbiss`. Aufgeräumt hat das nur der Zeitschritt der Jagd (`beute.js`). Im Krug, im Wald und überall ohne Jagd blieb alles stehen: Bild fest, Laufrichtung falsch, Texte unsichtbar. Jetzt ruft `bissWeg` in `spiel.js` immer `G.bissFrei()`, und `G.grauen.schritt` läuft auch ohne Jagd.
  - Die Anzeige liegt waagerecht zwischen Zuruf (`#bissRuf`) und Knopf und bewegt sich beim Halten nicht. `#bissGold` nutzt `left` und `width`, `#bissFuell` nutzt `width` (früher `bottom` und `height`). Im Gold ein Ton, „Jetzt loslassen!“ und ein goldener Knopf.
  - Nur der Finger, der den Knopf hält, beendet den Biss (`bissId`). Nimmt das Handy ihn weg (`pointercancel`, `blur`), wartet der Biss (`bissPause`).
  - Bei großem Durst (unter 15 Blut) trinkt er eine halbe Sekunde weiter. Wer im Gold loslässt, bleibt jetzt im Gold.
  - Beim Beißen steht die Figur auf, auch wenn man geduckt war.
  - Die Kamera beim Beißen und Verwandeln sucht sich einen freien Winkel (`sicht` in `spiel.js`). Vorher stand sie fest 2,3 bis 3 m entfernt: Im Krug lag sie bei 15 von 104 Stellungen hinter der Wand, an Betten oft hinter einem Balken. Quer rücken beide Figuren nach links, weil rechts die Anzeige liegt. Die alte Nahkamera in `grauen.js` war beim Beißen nie zu sehen (`spiel.js` nimmt `G.kam` dann nicht) und ist weg, nur ihr Bildwinkel `G.fov` gilt noch.
  - Test: `node tests/bisstest.js krug|jagd|wald|finger`.
- **Neu in Fassung 39** (31.12.2026, `PROMPT-EINFUEHRUNG.md`; Isi: Dornhag nicht verstanden, ständig entdeckt, alles soll Stück für Stück kommen):
  - **`blick.js`**: Knopf „Ducken“ (Taste V). Wachen haben einen sichtbaren Lichtkegel, das Auge füllt sich mindestens eine Sekunde lang, danach sagt ein Satz, warum man entdeckt wurde. Der Kegel besteht aus zwei Netzen mit eigener Mischung, darum `material.userData.t = 1`, sonst überschreibt `W.tinte` sie. `G.leuchte = 'a1' | 'duck' | 'rat' | 'hit'` lässt einen Knopf golden pulsen.
  - **Dornhag in vier Teilen** (`dornhag.js`): `S.dh.teil` 1 Lene, 2 Cord, 3 die Wahl, 4 der Rest; `S.dh.weg` ist `vergessen`, `angst`, `feuer` oder `rausch`. Das Ziel zeigt immer nur diesen Weg. Gruppen vergessen gemeinsam. Alte Stände ohne `teil` fangen bei 4 an.
  - **`lehre.js`**: je Nacht höchstens eine neue Möglichkeit (ab Aufgabe 14 zwei), ab Aufgabe 16 alles. Wer eine neue Mechanik baut, trägt sie in `LISTE` ein und fragt `G.lehre.frei(...)`.
  - **Erste Jagd** (`beute.js`, `erste()`): Das Ziel nennt genau den nächsten Schritt. Am Anfang gibt es nur Flüstern und Auslöschen.
  - **Rote Bodenwelle** (`welle`, `lehreWelle` in `ort.js`; Isi, 31.12.2026: „wie weiche ich aus?“): Bis Fassung 38 half nur Weichen nach vorn, ohne Stick wich man rückwärts und wurde immer getroffen. Jetzt gilt Weichen in jede Richtung, wenn die Welle nah genug ist. Bis es einmal geklappt hat (`S.f.welleGut`), wird die Zeit kurz langsam (`A.zeitlupe`), der Knopf leuchtet und ein Satz sagt, was zu tun ist. Gilt für alle Endgegner mit dieser Welle.
  - **Anzeige**: „Gesucht“ mit fünf Fackeln statt Laternen. Vorräte stehen nur noch in Halle und Hof dauerhaft da, draußen sechs Sekunden lang, wenn sich etwas ändert. In Dornhag fehlen Dorf- und Burgzahlen ganz.
- **Neu in Fassung 38** (31.12.2026):
  - **Effekte** (`PROMPT-EFFEKTE.md`): `wirkung.js` (Klingenspur, Fahnen, Bodenwirkung, Schleier, Eis, Schattenbild). `W.wirkung.waerme(true, P.fig)` malt beim ersten Raum zwei Bilder lang alle Schwärme leer mit, damit der erste Hieb nicht ruckelt. `ren.compile` hilft dafür nicht, die Farbräume passen nicht.
  - **Leiter** (`karten.js` Türart `'leiter'`): kein Durchgang, Ausgang nach oben. `klettere` und `steige` in `ort.js`, gebaut in `raumbau.py` (`leiter`).
  - **Der Abgrund** (`stil_stein.py` `steg`): eingestürzter Steg mit Lager im Graben, Bordstein, Schienen. Der Block hat `nur: [6, 3]`, das einzige Feld ohne Bordstein. Schieben: `schiebe` und `blockZeit` in `ort.js`, man geht mit, der Stein kippt und fällt. Ist vorn kein Platz, heißt der Knopf „Ziehen“. Lampen unter y = -4 zählen nur beim Ausrechnen, nicht für bewegliche Dinge (`kulisse.py`).
  - **Gespräche** (`PROMPT-DIALOGE.md`): Anfang, Verwandlung und die späteren Schlüsselszenen als echte Streitgespräche. Liste in `wissen/dialogpruefung.md`.
- Vor jedem Hochladen auf `main` wird Isi gefragt, ein Ja gilt nur für die genannten Fassungen. Vor der nächsten Fassung `FASSUNG` erhöhen.
- **In 26 steckt auch die Reparatur des Spielanfangs** (Isi, 28.12.2026: kam nicht aus dem Haus, zu dunkel, Start blieb scheinbar stehen):
  - `handlungen()` in `spiel.js`: Eine Stelle aus `G.stelle` verschwindet nie mehr hinter Schrank, Uhr oder Person. Sie bekommt den zweiten Knopf, mit `erst: 1` den einzigen.
  - Erste Nacht: Ziel und Pfeil zeigen zum Fenster, Mira ruft von der Tür zurück (`ruf` in `erstenacht.js`), Stube und offene Haustür sind heller.
  - `kamera()` in `ort.js`: Die geschlossene Haustür zählt als Wand. Vorher steckte die Kamera hochkant hinter der Tür im Haus, und draußen war alles schwarz.
  - `anfangen()` in `spiel.js` zeigt „Lädt …“ (`#laedt`), bevor der erste Aufbau das Bild anhält. Geht der Start schief, kommt der Titel mit einer Meldung zurück.
  - `web/seite.py` setzt vor jedes Skript eine Wache: Passt die Startseite im Zwischenspeicher nicht zur Fassung, lädt sie sich einmal neu. `comic.js` und `bilder.js` bleiben dafür als leere Dateien online. **Eine Skriptdatei, die einmal online war, nie ersatzlos von `main` löschen.**
  - Hochkant stehen Gedanke und Hinweis untereinander (`msgPlatz`).
- **Vor jedem Push `git fetch`.** Es kann gleichzeitig jemand anderes am Repo bauen. Nie mit Gewalt schieben.
- Die Nummern in `PROMPT.md` sind um eins verschoben, weil die hellere Verwandlung als eigene Fassung 22 online ging.

### Neu in Fassung 37 (Schritt F, „Der tiefe Wald“; online seit 29.12.2026)

Ein neuer großer Außenort (`tiefwald`, 84 Räume insgesamt). Er liegt links vom Krähenwald und verbindet ihn mit Heimweg, Burghof und Dornhag. Offen ab Aufgabe 9. Alles Neue steht in `spiel/tiefwald.js`, die Kulisse in `werkzeug/stil_wald.py`.

- **Schlüsselszene am Ast** (`ersteNacht`): Der Held hängt zum ersten Mal kopfüber neben dem Fremden (ab Aufgabe 18 neben der Bleichen) und wartet auf ein Licht auf dem Weg.
- **Jagd von oben** (`hinauf`, `wartSchritt`, `greifen`, `nah`, `ende`): Fünf Äste. Man sieht nur das Licht der Reisenden und greift im richtigen Moment zu. Danach drei Antworten: trinken, alles, absetzen. Zu früh zugreifen erhöht den Verdacht. Hüte der Opfer bleiben am Ast hängen (`trophaeen`).
- **Fünf Plätze:** Meiler, Köhlerhütte, Galgen, Glockenbäume, Hochsitz. Jeder hat ein Bild, das bleibt, und höchstens zwei Sätze.
- **Kopfüber:** `P.kopf` ist der Drehwinkel der Figur, `P.py` die Höhe am Ast. `boden()` und `abbruch()` setzen beides zurück. Laden oder Raumwechsel mitten in einer Szene ruft `abbruch()`.
- **Wege:** `G.wegZu` in `tiefwald.js` entscheidet, welcher Ausgang wann offen ist. Dornhag vom Heimweg aus nur während der Dornhag-Geschichte (`S.dh.st` 5 oder 6).
- **Helligkeit:** `ORT_G` in `kulisse.js` hellt Krähenwald, tiefen Wald und Moor auf. Eine Lampe zeigt an ihrem Ort immer eine kleine Dunstscheibe, darum Hilfslichter hinter die Kamera stellen.
- **Leistung:** Außenorte bestehen aus Kacheln, gezeichnet wird nur, was im Blick liegt. Fünf Orte (Krähenwald, tiefer Wald, Heimweg, Dornhag, Salzbrunn) zeichneten immer alles, weil `werkzeug/netzbau.py` die Kachel inzwischen als vierte Zahl in `gruppen` schreibt. `kacheln()` in `kulisse.js` liest jetzt beide Formen. Zusätzlich lässt `weite` in `kulisse.js` in den drei Wäldern nachts weg, was weiter als 52 oder 62 Meter weg ist. Gemessen an neun Stellen: tiefer Wald höchstens 539.000 Dreiecke hochkant und 752.000 quer (Rabenfurt quer: 755.000), Krähenwald an einer Stelle 609.000 hochkant. Die Grenze von 550.000 ist im Querformat also auch in Rabenfurt nicht eingehalten.
- **Bekannt und noch nicht am Handy gemessen:** die Bildrate im tiefen Wald.
- **Tests:** `node tests/waldtest.js alles`, `abbruch` oder eine einzelne Szene mit Bildern (`tests/LIESMICH.md`).
- **Nicht geprüft:** echtes Handy, echter Ton.

### Neu in Fassung 36 (zwei Schlüsselszenen; online seit 29.12.2026)

Damit sind alle neun Schlüsselszenen aus `PROMPT-SZENEN.md` neu gebaut oder bestätigt.

- **„Das erste Blut“** (`spiel/erstesblut.js`): 60 statt 95 Sekunden, 14 Sätze. Bild, das bleibt: Ott hält dem Helden seinen Schal hin, und die Hand nimmt nicht den Schal. Stirbt er, sieht man ihn von oben. Lebt er, sagt er denselben Satz noch einmal und sucht seinen Schal. `S.f.schal`: 0 tot, 1 der Held hat den Schal, 2 zurückgegeben (später auf dem Friedhof, `EB.zurueck`, einmal, Mensch +4).
- **„Das Wiedersehen“** (`spiel/wiedersehen.js`): 35 statt rund 50 Sätze. Bild, das bleibt: Mitten im Moor steht eine Tür ohne Haus, diesmal klopft der Held, und ihre zwei Hände halten den Riegel zu. Regel: Wer „Bitte“ sagt, dem machen ihre Hände auf. Verzeiht er ihr, öffnet sie von selbst und kommt heraus. Danach bleibt die Tür offen im Moor stehen (`WS.raum`).
- **Eine Tür für drei Szenen:** `letzteTuer(x, z, { um, luke })` in `klopfen.js` baut sie frei stehend, in beide Richtungen und mit Spalt in den Brettern. `T.haende(f)` ist der Blick auf die Hände, bei dem kein Ärmel im Weg ist. Das Finale benutzt ihn jetzt auch.
- **Kamera nach einem Schnitt:** Figuren stehen erst im nächsten Bild am neuen Ort. `erstesblut.js` setzt die Kamera darum kurz danach noch einmal an, `wiedersehen.js` stellt die Figur sofort (`da`).
- **Tests:** `node tests/schluesselszene.js blut|wiedersehen [ab] [bis] [Ausgang] [dicht]` spielt durch, misst Länge und Sätze und macht nur im Zeitfenster Bilder (ohne Fenster 10 Sekunden). `tests/werkbank/standbild.js` hält eine Szene an und zeigt mehrere Blickwinkel nebeneinander.
- **Nicht geprüft:** echtes Handy, echter Ton.

### Neu in Fassung 35 (Schritt E, „Die hohle Alte“; online seit 29.12.2026 mit Fassung 36)

Das Verlies in der Eiche ist von Anfang bis Ende spielbar. Eingang: Krähenwald, im Osten, hinter Dornen (Feuer nötig). Vier neue Räume: `decke`, `nest`, `krone`, `herz`. Alles Neue steht in `spiel/hohl.js` (`G.hohl`), die Kulissen in `werkzeug/stil_wurzel.py` und `werkzeug/stil_krone.py`.

- **Gebaut nach `PROMPT-SZENEN.md`:** Jede der fünf Szenen hat ein Bild, das bleibt, und fast keinen Text. Ankunft (`ankunft`, 5 s, ein Satz), erstes Aufwecken im Nest (`schreiNah`, 2,8 s, kein Satz), Sturz (`springen`, 4 s, kein Satz), Auftritt der Endgegnerin (`auftrittKam`, 9 s, beim zweiten Versuch 3 s), Ende (`ende`, eine Frage, zwei Antworten). In allen fünf schweigt Kasimir (`halt(1)` blendet ihn aus).
- **Gegner:** Hand von oben (drei Vorzeichen, dann schlägt sie zu), die Weinenden im Nest (glatte Haut statt Gesicht, `glattBauen`), Wurzelmutter mit drei Abschnitten.
- **Abläufe** laufen über `film` (jeden Rechenschritt), die Kamera zeichnet nur. So hängt nichts, wenn das Bild stockt. Ausnahme: der Sturz.
- **Belohnung:** ein Herz, zwei Phiolen, je nach Antwort das Herzholz (`S.f.herzholz`, die Klinge schneidet tiefer).
- **Röhren in `wuchs.js`** haben jetzt runde Enden. Vorher sah man in offene Rohre.
- **Harz** ist dunkler Bernstein statt Lava (`kulisse.js`, Stoff `harz`).
- Tests: `node tests/hohltest.js [von] [bilder|ohne] [bis]`, zum Beispiel `BREIT=480 HOCH=860 node tests/hohltest.js nest bilder nest`. Der ganze Weg: `node tests/hohltest.js wald`.
- Der Testspieler kommt jetzt auch durch die Zeit **nach dem Finale** (`node tests/spieltest.js 20 20 hoch`): Krieg im Tal, letzter Kampf, Ende, Weiterspielen. Geprüft ist das Ende „Der Hut“, die fünf anderen noch nicht neu.
- **Nicht geprüft:** echtes Handy, echter Ton.

### Neu in Fassung 33 (Schritt D, jedes Wort; online seit 28.12.2026, 19:45, `main` 0a747f9)

- Dornhag: drei ruhige Begegnungen in der Nacht (`TREFF` in `dornhag.js`, gemerkt in `S.dh.treff`). Test: `tests/szenen/dornhag_treff.js` mit `dornhag_kopf.js` davor.
- Alle Spieldateien mit Texten gelesen, rund 140 Zeilen neu. Vor allem Kasimirs Witze, die eine düstere Szene brachen, und Gedanken und Gerede im Dorf. Bewusst heiter blieben Stirnkarte im Krug, Wandertheater und Tauschkette (Luft zwischen den Schrecken).
- `nachttest.js pfade`: Der Test maß das Blut erst nach zehn Sekunden Heilung und schlug zufällig fehl. Er misst jetzt sofort.
- Einzelszenen `reich_saal`, `rudel_runa`, `turm_elf`, `finale_*`: Die Testskripte selbst sind veraltet (gleiche Meldung schon bei Fassung 32).
- Witze an ernsten Stellen gestrichen in `mahl`, `krieg`, `geschichte` (Überfall). Liste: `wissen/dialogpruefung.md`, Hilfe: `node tests/satzliste.js`.

### Neu in Fassung 32 (online zusammen mit 33)

- **An der Haustür klopfen** `spiel/einlass.js` (`G.einlass`, Stand `S.tb`): der erste Besuch, umgekehrt. Sechs Menschen, fünf Haustüren in Rabenfurt. Dreimal klopfen im eigenen Takt, zwei Runden schmeicheln, „Bitte.“ genau in dem Augenblick, in dem der Atem angehalten wird, dann bittet der Mensch selbst herein. Danach trinken, zuhören oder gehen. Je Tür einmal in der Nacht. Die Tür, der Riegel und die Kerze kommen aus `klopfen.js` und gelten für jede Tür.
- **Zwei Wendungen** an der Tür (`wendung()`, frühestens beim dritten Besuch, höchstens einmal in sechs Tagen): `leer` und `falle`.
- **Hiebe** in `angst.js` (`HIEB`, `G.angst.hieb('blitz')`): plötzliche Schrecken, die sich wiederholen, etwa sechs je Stunde in der Dunkelheit. Davor wird es still, bei jedem vierten Mal kommt der Schreck erst, wenn man aufatmet.
- **Die Toten gehen mit**: In der Halle flüstert jede Nacht der letzte Satz eines Toten (`halle()` in `grauen.js`).
- **Jagd früher**: `offen()` in `leute.js` gilt jetzt schon in Aufgabe 9, sobald der erste Diener da ist.
- **Behoben:** Der Morgen brach laufende Szenen ab. Er wartet jetzt, solange `G.fest` gilt oder ein Besuch an der Tür läuft.
- Tests: `node tests/tuertest.js` (alle Türen, je vier Ausgänge), Bilder: `angst_einlass`, `angst_wendung`, `angst_hieb` in der Werkbank.

### Neu in Fassung 31 (28.12.2026, abends)

„Die Angst kommt zurück“, erster Teil: der erste Besuch des Fremden, ganz neu gebaut in `spiel/klopfen.js` (`window.baueKlopfen`, benutzt von `erstenacht.js`, erreichbar über `G.ersteNacht.tuer`).

- 14 Bilder: Er klopft, der Held kommt nicht hoch, die Stimme vor der Tür schmeichelt Mira, sie löst sich aus dem Griff, nimmt das Licht, schiebt den Riegel auf (sieben Sekunden), öffnet, er bleibt auf der Schwelle und fragt, der Held sagt dreimal Nein und nickt trotzdem, sie bittet ihn herein. Dann drei Lidschläge, der Tisch, der leere Stuhl, der leere Platz.
- Neuer Knopf zum Halten: `A.halten(label, an, aus)`. Ein kurzer Tipp zählt als 1,2 Sekunden.
- Gemerkt wird: `S.f.antwort` (a fragt, b weist ab, c schweigt) und `S.f.band` (1 gefunden, 2 zurückgegeben). Darauf antworten die Gruft (`geschichte.js`), der erste Traum (`erinnerung.js`) und Miras Treffen im Moor (`wahrheit.js`). Alte Stände ohne diese Felder überspringen die Zeilen.
- Ansehen: `tests/werkbank/lauf.sh nacht_klopfen`, in der Datei mit `VON` und `BIS` einen Teil wählen.

Zweiter Teil: **der Angstregisseur** `spiel/angst.js` (`G.angst`, Stand `S.an`). Ein unsichtbarer Druck von 0 bis 100 steigt im Dunkeln und fällt bei Licht, Menschen und nach Kämpfen.

- Vierzehn kleine Vorzeichen ohne Text (`ZEICHEN`): Schritte, die einen zu viel haben, eine Gestalt, eine Tür, die aufgeht, nasse Spuren und mehr. Kein Zeichen zweimal hintereinander.
- Vier große Schrecken, jeder genau einmal: Miras Lied im Wald, alle Türen im Dorf, das Schlüsselloch der Schmiede, der Sarg. Danach mindestens neun Minuten Ruhe.
- `G.ernst` ist die Humorsperre: Solange es ernst ist, schweigt Kasimir und sein Licht wird schwächer.
- Dosierung prüfen: `node tests/angsttest.js 10` (eine Stunde im Zeitraffer, zuletzt 11 Vorzeichen und 1 großer Schreck je Stunde, **große sind noch selten**).

Dritter Teil: **die eigene Jagd** `spiel/grauen.js` (`G.grauen`, hängt an `beute.js`).

- Eigene Sätze für neun Menschen und die Zugezogenen, in sechs Lagen (`SATZ`, `JEDER`). `satz()` wiederholt erst, wenn alles gesagt ist (`merk(k).gesagt`).
- `ausAugen(e)`: Bis zu dreimal je Jagd sieht man sich selbst durch die Augen der Beute, nach einem Lidschlag steht man näher.
- Wer in Panik rennt, hämmert an fremde Türen. Drinnen macht jemand das Licht aus.
- **Laufen lassen** und **Vor ihm da sein** (Handlungstaste): falsche Hoffnung. Wer zu lange wartet, verliert die Beute, und sie kennt sein Gesicht. **Freundesstimme** ist das siebte Regiemittel, erst nach dem Belauschen.
- Beim Trinken sieht man die Hände, der letzte Satz bricht ab, nach einem Tod sind sieben Sekunden nichts. Unter 15 Blut lässt der Held eine halbe Sekunde zu spät los (`gier`), beim ersten Mal nie tödlich.
- Kasimirs Witze auf der Jagd sind weg.
- Ansehen: `TEIL=augen tests/werkbank/lauf.sh angst_jagd 390 700` (auch `tuer`, `hoffnung`, `freund`, `biss`, `ende`), Vorzeichen mit `angst`.

**Nicht geprüft:** echtes Handy, echter Ton. Nasse Fußspuren im Wald sind schwach zu sehen.

### Neu in Fassung 30

„Die offene Nacht“: Dinge, die man einfach so tun kann. Nichts davon gehört zur Hauptgeschichte, und nur zwei Zeilen stehen im Aufgabenbuch.

- `spiel/musse.js` (`G.musse`, `S.ms`): **Stirnkarte im Krug** (jeder sieht die Karte des anderen, nur die eigene nicht; an manchen Abenden sitzt ein Vierter am Tisch), **acht Gräber** (eins je Nacht, jedes anders), **die Beichte** (Benedikt hört, was man wirklich getan hat), **der eigene Steckbrief**: mit dem Finger bemalen, danach hängt genau dieses Bild am Brett.
- `spiel/theater.js` (`G.theater`): **Wandertheater Sperling**, jede sechste Nacht am Markt. Es spielt die letzte echte Tat des Spielers nach. Der Darsteller trägt den Steckbrief als Maske, auch den selbst bemalten. Auf der Bühne gibt es drei Schlüsse, und sie verändern das nächste Stück.
- `spiel/uhr.js` (`G.turmuhr`): **Turmuhr**. Man dreht den Zeiger mit dem Finger. Vor: Alle gehen heim, die Wache löst ab. Zurück: Alle bleiben draußen. Anhalten: Niemand löst ab. Dreizehn: Ausprobieren.
- `spiel/chemie.js` (`G.chemie`, `S.ch`): **Nachtchemie**, zwölf Regeln für Feuer, Wind, Regen, Frost, Blut, Nebel und Blitz. Sie gelten draußen überall. Man entdeckt sie, danach stehen sie im Aufgabenbuch.
- `spiel/pfade.js` (`G.pfade`, `S.pf`): **Vier Arten zu leben**: Bestie, Schatten, Hirte, König. Kein Punktestand, sondern ein Bild in der Halle (Südwand, links neben dem Tor), das sich nach den eigenen Nächten selbst weitermalt. Wird es eindeutig, lernt man daraus eine Kunst: `nachtruf`, `faden`, `segen`, `nieder`. Das Dorf redet je nach Weg anders.
- `spiel/fremde.js` (`G.fremde`, `S.fd`): **Jagd in den anderen drei Dörfern.** Dornhag geht zu zweit am Seil und fragt mit Rucken nach (das Zeichen erlauscht man). In Salzbrunn zieht nachts ein Zug aus sechs Sängern, und der Kantor zählt an jeder Ecke. In Moorbach laufen Lichter, denen die Menschen folgen. `beute.js` arbeitet jetzt auch außerhalb von Rabenfurt.
- **Alte Fehler, die dabei auffielen:** Wer hinter einem Haus vorbeiging, stand plötzlich darin (`ort.js`, die Tür reichte nach hinten unendlich weit). Beschriftungen von `G.stelle` dürfen jetzt auch eine Funktion sein.
- Neuer Test: `node tests/nachttest.js [musse|uhr|chemie|pfade|orte]`.
- Geprüft am 28.12.2026: Testspieler von Aufgabe 0 bis 18, 79 Räume, 59 Türen hoch und quer, Speichern, 16 alte Spielstände, Einstellungen, Handel, Geflecht, Muster, Nähe, Jagd, Kerker, Hänger, Geschwindigkeit, der Spielanfang im gebauten Ordner. Alle neuen Szenen hoch und quer angesehen. **Nicht geprüft: ein echtes Handy.**

### Neu in Fassung 29

„Hinter Gittern“: Ab Aufgabe 10 öffnet Kasimir die Klappe in der Halle. Darunter liegt ein Kerker, und bald sitzt auch einer der Eigenen hinter fremden Gittern. Keine Aufgabe der Hauptgeschichte hängt daran.

- `spiel/kerker.js` (`G.kerker`, `S.ke`), Texte in `spiel/kerkertexte.js`. Drei neue gebackene Räume: `kerker`, `glockefuss`, `glockestube`.
- **Das Verhör ist ein Rätsel.** Der Orden plant alle paar Nächte etwas, an einem von fünf Orten und zu einer von fünf Stunden. Jeder Gefangene weiß Teile davon, lügt anders und hat eine eigene Angst. Aussagen landen als Karten auf der Tafel mit Karte und Uhr. Zwei Karten, die sich widersprechen, kann man vorhalten. Jeder Fall ist eindeutig lösbar (400 Fälle gerechnet).
- **Schmerz bringt immer eine Antwort, aber in der Hälfte der Fälle die, die man hören will.** Beim allerersten Mal ist sie immer falsch. Man sieht dabei nichts: Tür zu, Kerze flackert, Schnitt.
- **Gefangene holen:** im Wald auflauern, taumeln lassen, „Fesseln“. Danach vier Heimwege. Wer im Dorf im Hinterhalt „Mitnehmen“ wählt (`beute.js`), bringt auch Dorfleute hinunter.
- **Zuschlagen** (`zuschlagen(ort, stunde)`): richtig, falscher Ort oder falsche Stunde, jeweils mit eigener Szene an fünf Orten.
- `spiel/glocke.js` (`G.glocke`, `S.ke.weg`, `d.weiss`, `d.zur`): **Geheimnisse.** Man kann einem Vampir eines von fünf anvertrauen: wovor man sich fürchtet, wer die anderen sind, das zweite Tor, den Sarg, oder etwas Falsches. Er wird treuer und hilft damit.
- **Wer etwas weiß, wird irgendwann geholt** (Orden, Aurel oder Henrike Vogt). In der Halle stehen dann drei Kerzen. Jede Nacht geht eine aus, und man hört durch das Blutband, wie die eigenen Worte wiederholt werden, Wort für Wort. Jedes verratene Geheimnis hat eine Folge.
- **Zurückholen:** Glockenturm leise (Klöppel zuerst festbinden), laut (alle neun Sekunden schlägt die Glocke, hinter Säulen ist man sicher) oder verkleidet (Losung aus dem Verhör), Tausch auf der Brücke, Abendessen bei Aurel, ein Geständnis bei Henrike Vogt, eine vorbereitete Falle, oder das Band zuziehen.
- **Wer zurückkommt, ist nicht derselbe:** dankbar, gebrochen, voll Hass oder umgedreht. Drei kleine Zeichen in drei Nächten verraten, was es ist. Umgedrehte zeigen in der vierten Nacht den Sarg.
- Spiegelzelle: Aurels Bote als Dauergast, der ausbrechen kann, und der Ort, an dem Umgedrehte in zwei Nächten wieder zu sich kommen.
- Bilder im Großformat bleiben jetzt auch bei Gedanken scharf (`G.kam.an` in `spiel.js`).
- Neuer Test: `node tests/kerkertest.js [raetsel|fort|rueck]`.
- Bewusst später: zwei Bauwege für den Kerker (Plan aus 24).
- Geprüft am 28.12.2026: Testspieler von Aufgabe 0 bis 18 (Aufgabe 15 und 16 blieb beim ersten Mal an Eis hängen, beim zweiten Mal nicht), 79 Räume, 59 Türen hoch und quer, Speichern, 17 alte Spielstände, Einstellungen, Handel, Geflecht, Muster, Nähe, Jagd, Hänger, Geschwindigkeit. Alle Szenen hoch angesehen, die meisten auch quer. **Nicht geprüft: ein echtes Handy.**

### Neu in Fassung 28

„Nähe“: Ab Aufgabe 10 kann man sieben Erwachsene in Rabenfurt umwerben, dazu Zugezogene. Jeder will selbst etwas, und einer von fünf meint es immer gut. Niemand muss es tun, und keine Aufgabe hängt daran.

- `spiel/werben.js` (`G.werben`, `S.wb`): Sieben Stufen, eine je Tag: Blick, Wort, Geschenk, Spaziergang, Geheimnis, Einladung, Vertrauen. Im Ring am Menschen steht „Ansehen“, „Umwerben“, „Beschenken“, danach wartet der andere nachts am Brunnen, an der Kirchenmauer oder an seiner Tür.
- **Sechs Absichten:** liebt, verkauft dich, jagt dich, will unsterblich werden, will fliehen, ist gebunden (Hanne und Konrad). Die ersten fünf werden bei jedem neuen Spiel neu auf Barbara, Veit, Korbinian, Adelheid und Rupert verteilt. Der Spieler erfährt es nur über den Puls und über ertappte Lügen (`spur`).
- `spiel/puls.js`: der rote Faden oben im Bild, dazu der Herzschlag. Freude schlägt schnell und rund, Angst schnell und dünn, Trauer langsam, bei einer Lüge fehlt ein Schlag. Die richtige Antwort hängt am Puls, nicht am Satz.
- `spiel/werbetexte.js`: alle Sätze. Neue Person: Eintrag in `P`. Neue Lüge: Eintrag in `ABS`.
- **Ausreden** muss man sich merken. Wer sich am Tisch verspricht, verliert Vertrauen.
- **Spiegelbilder** (`imWasser`, `imSpiegel`): Die Kamera steht im Wasser oder im Spiegel und sieht zurück. Der Held fehlt darin wirklich.
- **Tanzabend** im Krug, jede fünfte Nacht (`tanzNacht`): Man tippt zum Herzschlag des anderen, nicht zur Musik. Eigener Walzer `tanz` in `klang.js`.
- **Folgen** (`morgen`, `abend`): verkaufte Geheimnisse stehen im Boten, eine Nadel steckt im Sarg, Eifersüchtige suchen dich nachts, wer zweimal versetzt wird, geht. Zwei Verabredungen in einer Nacht vergleichen ihre Notizen. Der Gefährte gibt jede zweite Nacht freiwillig Blut und warnt vor Ködern.
- **Befehl statt Zuneigung** ergibt nur eine leere Puppe, und alles beginnt von vorn. Das ist eine der festen Grenzen.
- **Behoben, war auch online:** `wahl()` in `spiel.js` zeigt gesperrte Antworten jetzt wirklich gesperrt. Vorher konnte man sie trotzdem antippen, etwa Blut geben, das man nicht hat, oder ein Ende wählen, dessen Bedingung fehlt.
- **Lädt auf langsamen Geräten viel schneller:** `lauf()` in `spiel.js` macht am Titel Pausen, solange noch Figuren geladen werden. Gemessen ohne Grafikkarte: 48 Sekunden vorher, 4,5 nachher.
- Neuer Test: `node tests/werbetest.js [weg|ende|folgen]`.
- Wer einen Gefährten hat, bekommt Neid unter den eigenen Vampiren (Treue −3). Mira sagt nie etwas dazu, sie fragt nur nach der Musik.
- Bewusst später: dass andere Vampire den Gefährten angreifen. Andere Dörfer kommen in 30.

### Neu in Fassung 27

„Was das Dorf glaubt“: Aus den Taten wird eine Erklärung, aus der Erklärung ein Lied, und das Dorf benimmt sich danach. Alles gilt ab Aufgabe 10 in Rabenfurt. Kein Teil davon hält die Hauptgeschichte auf.

- `spiel/muster.js` (`G.muster`, `S.mu`): Fünf Erklärungen: Wölfe, Fieber, „Alle laufen davon“, ein Mörder mit eigenem Namen („der Laternenmann“, „der Rufer“, „der Schneider“ …) und der Herr von der Burg. Jede verändert Straßen, Gespräche, Bote, Verdacht und die fünf Mächte. Wen das Muster trifft, der geht zu zweit und trägt Silber. Eine Methode, von der alle singen, wirkt nur halb.
- `spiel/moritat.js`: Philine Zeisig singt am Tag auf dem Markt. Strophen, sechs Melodien und 28 Holzschnitte setzen sich aus den echten Taten zusammen. Man kann das nächste Lied kaufen, lachen oder ihr die Stimme nehmen. Dann singt am nächsten Tag das ganze Dorf (`chor`).
- **Theklas Karte** hängt im Krug. Einmal je Nacht steckt man für 6 Blut eine Nadel um oder zieht eine heraus.
- `spiel/fahndung.js` (`G.fahndung`, `S.fa`): Fünf Laternen links oben. Ab zwei laufen Häscher, ab drei hängt der Steckbrief, ab vier kommen Netz und Armbrust, bei fünf läutet die Glocke. Entkommen: Sicht brechen, Nebel, Häuser, der fremde Mantel auf der Leine. Wie hoch es steigt, hängt von der Erklärung ab (`deckel`). Ab und zu ist die Beute ein Köder.
- `spiel/ermittlerin.js` (`G.vogt`): Henrike Vogt kommt, wenn das Muster zu deutlich wird, und sitzt nachts an deinem Tisch. Drei Fragen aus echten Taten, drei Ausgänge (`S.mu.vg.st`: freund, offen, feind). Sie kommt erst nach einem ruhigen Aufenthalt in der Halle (`S.mu.ruhig`), sonst stößt sie mit einer Szene der Hauptgeschichte zusammen.
- Test: `node tests/mustertest.js`.
- Bewusst später: der Nachahmer, die Hexe, der falsche Schuldige, die Menschenhändler, Dächer und Fluss als Fluchtweg. Andere Dörfer kommen in 30.

### Neu in Fassung 26

Ab Aufgabe 10 gehört dem Spieler jede Nacht in Rabenfurt. Es zwingt ihn niemand, und keine Aufgabe hängt daran.

- `spiel/leute.js` (`G.leben`, `S.lt`): Neun Bewohner und alle Zugezogenen haben Ziel, Wunsch, Furcht, zwei Freunde, ein Geheimnis und ein Gedächtnis. Jede Nacht gehen drei mit der Fackel vor die Tür, wer Angst hat, nimmt jemanden mit. Wer dein Gesicht sieht, erzählt es morgens zwei Freunden. Walburga geht jede vierte Nacht und fürchtet nichts.
- `spiel/beute.js` (`G.pirsch`): Die Jagd auf der Straße. Folgen, drei Dinge erlauschen, sechs Regieanweisungen über den großen Knopf (antippen nimmt die passende, halten zeigt alle), zupacken, entscheiden. Fünf Ausgänge: loslassen, vergessen lassen, zeichnen, trinken, töten. Jede Tat steht in `S.mu.taten`, das braucht Fassung 27.
- **Der letzte Blick:** Wer jemanden ganz leert, läuft dessen letzte halbe Minute noch einmal aus dessen Augen und sieht sich selbst kommen. Man kann unterwegs etwas finden.
- `spiel/fenster.js` (`G.scheibe`): Wer nach Hause entkommt, ist noch wach. An der Haustür steht dann „Ans Fenster“. Man steht draußen hinter dem Glas und bringt jemanden dazu, selbst zu öffnen.
- Die Kamera rückt während der Jagd über die Schulter (`G.schulter`). Wer getötet wird, liegt schon während der Szene am Boden (`O().lege`).
- Neuer Test: `node tests/jagdtest.js 12 [hoch]` jagt zwölfmal hintereinander mit vier Launen.
- Bewusst später: Kirchenfenster, Dächer, die übrigen fünf Ausgänge und das fremde Gesicht. Die anderen Dörfer kommen in 30.

### Neu in Fassung 25

- **Jede Textzeile der Kapitel 0 bis 14 und 17 bis 20 wurde als Bild angesehen**, quer und hoch (`BILDER=…`, siehe `tests/LIESMICH.md`). Die Kapitel 15 und 16 nur im Querformat der Fassung 24 und das Treffen im Moor.
- **Hänger behoben, der auch in Fassung 22 online ist:** Auf dem Friedhof konnten zwei Szenen gleichzeitig beginnen, dann blieb die Steuerung für immer stehen. `szene()` reiht sich jetzt hinter einer laufenden Szene ein.
- `spiel/letzte.js`: gefilmte Enden für den Küster und die Grubenmutter. Aufruf aus `G.bossTot(art, wer)`.
- Grubenmutter neu gebaut (`spiel/knochen.js`), Kasimir mit echtem Schädel und geschmiedeter Laterne, Küster mit Kerzenkrone (`krone` in `ort.js`), rundes Geschirr beim Festmahl, klares Harz.
- **Gesprächskamera** (`spiel.js`): sucht die freie Seite, zeigt das Gesicht des Helden, wenn er spricht, hält Abstand, weicht Grabkreuzen, Torpfosten und Wänden aus. Gespräche durch eine Tür werden von der Seite gefilmt.
- **Schneller:** Leute außerhalb des Bildes werden nicht gezeichnet. Dorf 408.000 Dreiecke, Halle 447.000, alle Orte unter der Grenze von 550.000.
- „Weiterspielen“ wartet bis zu acht Sekunden, bis alle Figuren geladen sind.
- Der Kriegstisch sagt, wie stark das Heer sein muss. Jede verlorene Schlacht macht den nächsten Versuch leichter.
- Geprüft am 28.12.2026: Testspieler 0 bis 14 und 17 bis 20, 76 Räume, Speichern, 17 alte Spielstände, Einstellungen, Handel, Geflecht, Hänger. **Nicht geprüft: Kapitel 15 und 16 mit dem Testspieler auf dem Stand 25, ein echtes Handy.**

### Neu in Fassung 24

- `spiel/stimmen.js` (`G.stimmen`, `S.bs`): **Blutstimmen.** Zorn, Angst, Trauer, Liebe, Schuld. Das Herz zeigt sie vor dem Biss, drei Knöpfe ändern sie. Gläser abfüllen, Labor in der Halle mit zehn Elixieren, getränkte Klinge, neues Ritual im Takt des Herzens.
- `spiel/wege.js` (`G.raumWeg`, `S.hof[platz].weg`): Sechs Häuser haben ab Stufe drei **zwei Wege**, die sich ausschließen. Jeder verändert das Haus sichtbar.
- `spiel/geflecht.js` (`G.geflecht`, `S.gf`): **Fünf Mächte** mit Haltung, Kraft und Wissen. Jede macht jeden Abend einen Zug, der Spieler hat einen je Nacht. Fadentisch in der Halle, Überfall im Wald, Zeichen im Dorf und im Hof, Folgen am zwölften Schlag.
- `spiel/wagen.js` (`G.wagen`, `S.gf.wagen`, `S.gf.lug`): Gläser an Florentin Beer verkaufen, er fragt nach der Herkunft. Eigene Wagen über vier Straßen schicken, jede gehört einer Macht.
- Neuer Test: `node tests/geflechttest.js` rechnet 60 Nächte in vier Spielweisen durch und probiert jeden Zug.
- Behoben: Ein durch Ausweichen abgebrochener Hieb schob die Figur endlos weiter, bis sie irgendwo feststeckte (auch in Fassung 22 online). Raumwechsel beenden jetzt jeden Hieb und Sprung. Neuer Test: `node tests/haengertest.js`.
- Vom Plan weggelassen: der Kerker mit zwei Wegen (kommt mit den Gefangenen in 29) und Schulden als Waffe.
- Geprüft am 27.12.2026: Testspieler von Aufgabe 0 bis 20 (in Abschnitten), 76 Räume, Speichern, 17 alte Spielstände, Einstellungen, Handel, 60 Nächte Geflecht. Bilder hoch und quer angesehen. Nicht geprüft: ein echtes Handy.

### Neu in Fassung 23

- **Alles ist gefilmt.** Es gibt keine Comicseiten und keine gemalten Lautworte mehr. `comic.js` und `bilder.js` sind gelöscht.
- `spiel/flug.js` (`G.flug`): Flug als Fledermausschwarm. Dornhag, erste Jagd und Burghof.
- `spiel/rueckblick.js` (`G.rueckblick`): Miras Geheimnis als Film. `gemaelde()` malt das alte Bild in der Halle aus vier 3D-Figuren als Ölgemälde.
- `spiel/wahrheit.js`: Enthüllung und das Gespräch im Nebel (`G.miraTreffen`) neu geschrieben, mit Fragen, die man selbst stellt. Neuer Merker `S.f.moorwort`.
- **Der Spieler sagt die Sätze des Helden selbst.** Sie warten als goldene Antwort zum Antippen. Erklärt in `wissen/code.md`.
- Gespräche in allen Kapiteldateien gekürzt: höchstens zwölf Wörter je Satz, höchstens vier Sätze am Stück.
- Untertitel in Filmszenen stehen im Hochformat jetzt unten.
- Behoben: Nach der Enthüllung blieb die Steuerung eingefroren. Filme beenden sich, wenn man mittendrin einen anderen Stand lädt.
- Der Testspieler kennt die vier Särge.
- Geprüft am 27.12.2026: Testspieler von Aufgabe 0 bis 20 (in Abschnitten), 76 Räume, Speichern, 17 alte Spielstände, Einstellungen auf drei nachgestellten Geräten. Nicht geprüft: ein echtes Handy, und das freie Spiel nach dem Ende (Aufgabe 20 bis 30) mit dem Testspieler.

### Aus den Fassungen 21 und 22, gut zu kennen

- `spiel/blut.js` (`W.blut`): flüssiges Blut. Runde Tropfen, Fäden (`faden`), hängende Tropfen (`reift`), Lachen, Wandspritzer. Blut auf der Haut mit `rinnsal`, `stelle`, `biss`, auf Stoff mit `kleid: 1`.
- Bühnenlicht: `A.buehne({karte, lampe, mond, umgeb}, tempo, jetzt)` dimmt das gebackene Licht je Szene, `A.buehne()` setzt zurück. `A.finster(v)` wirkt auch in gebackenen Räumen.
- `spiel/schreck.js` (`W.sk`): fünf Schreckgesichter aus den 3D-Figuren. Aufruf über `A.schreck(art, …)`. `W.sk.grausig(fig)` verzerrt eine Figur, `W.sk.miene(fig, {…})` steuert Kiefer, Lächeln, Lider, `W.sk.haende` gibt Finger.
- `spiel/erstenacht.js`: die erste Nacht. Jede Szene einzeln: `G.ersteNacht.abend()`, `.fenster()`, `.amGlas()`, `.umdrehen()`, `.klopfen()`, `.tisch()`, `.leererStuhl()`, `.leer()`.
- `spiel/verwandlung.js` (`G.verwandlung`): `liegt`, `kreis`, `hand`, `schnitt`, `trink`, `seinBlut`, `lauf`, `boden`. Der Spieler bestimmt, wann er schluckt.
- `spiel/erwachen.js` (`G.wiederkehr`): Sarg, Weg durch die Erde, erster Biss, die eigene Stube hinter der Schwelle.
- `spiel/vorspann.js` (`G.vorspann`): Man geht durch die Augen des Fremden auf das Haus zu.
- `spiel/einstellungen.js`: Bild, Ton, Steuerung, Spiel und Vollbild für Android, iPhone und Computer.
- `spiel/klang.js`: raue Schreckklänge. Prüfen mit `node tests/klangprobe.js`.
- `G.szenen` in `geschichte.js`: einzelne Szenen für Tests direkt starten.
- Rohdaten für Figuren und Räume liegen auf dem Zweig `werkstatt`.

### Hier genau weitermachen

Letzter Stand: 31.12.2026, abends. Online ist **Fassung 39**. Zuerst Isis Rückmeldung dazu abwarten. Danach Schritt G aus `PROMPT-ANGST.md`: Rabenfurt wird groß, Fassung 41. Nach jedem Umbau `node tests/namencheck.js` und alle Abschnitte von `spieltest.js` laufen lassen, auch `12 13`. Für alle Szenen gilt `PROMPT-SZENEN.md` (Isi, 28.12.2026: kürzer, klarer, beeindruckender; Qualität vor Länge), für die Reihenfolge der Bauschritte `PROMPT-ANGST.md`.

1. Rückmeldungen von Isi gehen immer vor.
2. **Fertig in Fassung 34:** neuer Gang (`gangMass`, `fuss`, `grund` in `koerper.js`), Vorspann um die Hausecke, „Die Schwelle“ (`klopfen.js`, 125 s, 27 Sätze), das eigene Haus (`geschichte.js` `schwelle`, `omaRede`), die Gruft (`inGruft`), die Enthüllung (122 s) mit der Rückblende `wein`, die letzte Tür (`wahrheit.js` `G.letzteTuer`). Überall dieselbe Nebelwand: `G.ersteNacht.tuer.wand(tür)`, im Finale `letzteTuer(x, z)`.
3. **Alle Tests liefen auf Fassung 34 fehlerfrei durch** (28.12.2026: Geschichte 0 bis 18, alte Stände, Türen, Anfang mit echten Fingern, Nacht, Kerker, Jagd, Angst). Szenenbilder immer mit mindestens 480x860 ansehen: In kleinen Bildern fallen Fehler wie der fleckige Umriss nicht auf. Vor jedem Hochladen Isi neu fragen. Szene filmen: `python3 tests/werkbank/film.py tuer|haus|gruft|letztetuer|enthuellung [--quer]` (dauert 1 bis 5 Minuten).
   Alle neun Schlüsselszenen aus Kapitel 7 sind seit Fassung 36 fertig.
4. Als Nächstes `PROMPT-ANGST.md`, Schritt C Rest und G bis I (E und F sind gebaut).
