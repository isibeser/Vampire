# Entscheidungen, Lehren, Schwächen

Was man nicht aus dem Code lesen kann.

## Entscheidungen

- **Kein Unreal, kein Baukasten.** Three.js 0.170, reine Skripte, kein Bauschritt.
- **Echte Menschen statt gebauter Puppen:** MakeHuman-Figuren an den alten 17 Knochen (`modell.js`). Dadurch passen alle alten Bewegungen weiter.
- **Licht wird vorher ausgerechnet** (Blender, `werkzeug/kulisse.py`) und als Lichtkarte geladen. Lampen im Spiel kommen obendrauf.
- **Szenen dimmen das gebackene Licht** mit `A.buehne(...)`. Regel: eine Lichtquelle mit Grund, zwei Drittel des Bildes dunkel.
- **Keine Comicseiten mehr.** Seit Fassung 23 ist alles gefilmt, `comic.js` und `bilder.js` sind gelöscht.
- **Der Spieler sagt die Sätze des Helden selbst** (Fassung 23). So bleibt niemand lange nur Zuschauer.
- **Alles hängt am Blut** (Fassung 24). Neue Systeme werden an Blutstimmen und Geflecht angeschlossen, nicht daneben gestellt.
- **Eigene Namen:** Raban Scharlach (Lehrer), Jorinde Kern, Abel Zwölf, Theoderich, Adelgund, Runa Grauwinter, Thekla Amsel, Florentin Beer. Dörfer Rabenfurt, Dornhag, Salzbrunn, Moorbach.

## Lehren aus der Arbeit

- **Bilder ansehen, nicht nur Tests laufen lassen.** Fast alle groben Fehler (Dreiecke, verdeckte Gesichter, Requisite vor der Kamera) sah man nur im Bild. Immer quer und hoch prüfen.
- **Das Textfeld verdeckt im Querformat das untere Drittel.** In Dialogen das Blickziel der Kamera etwa 15 cm unter das Gesicht legen.
- **Kopffreiheit:** Kamera knapp unter Augenhöhe, dann stehen Gesicht und Fenster dahinter auf gleicher Höhe.
- **Eine Figur wirkt am stärksten als Umriss.** Der Fremde in der offenen Tür funktioniert, weil hinter ihm Nebel und Blitz liegen und auf ihm nichts.
- **Stille vor dem Schreck** (`K.stille(0)`), der Schrei mit rauer Lautstärke zwischen 30 und 150 Hz und hart abgeschnitten.
- **`G.stelle(...)`** braucht die Raumkennung `rid`. Seit 27.12. wird sie von selbst gesetzt.
- **Lampen mit `O().lampe`** gelten nur, solange der Raum steht. Beleuchtet werden höchstens zehn gleichzeitig. Mehr Kraft als gedacht nehmen: 8 bis 9 für ein Gesicht aus 1,5 Metern.
- **Farbwerte in eigenen Shadern** laufen durch die Nachbearbeitung. Zu dunkel gewählte Werte verschwinden ganz.
- **Durchsichtige Ebenen hinter Türen** müssen vor x = 7 liegen, dahinter steht eine unsichtbare Sperre.
- **Nach jedem Umbau `node tests/tuercheck.js`.** Ein gelöschter Rest brach unbemerkt die Turmuhr im Brunnen.
- **Der Testspieler findet Hänger, die man auf Bildern nicht sieht.** Nach Miras Enthüllung blieb die Steuerung eingefroren. Gemerkt hat es nur er.
- **Namen an `G` vorher suchen.** Eine neue Funktion `G.gabe` überschrieb eine alte aus `schreine.js` und brach vier Kapitel später das Spiel.
- **Szenen, die ein Ort von selbst startet,** platzen in andere hinein. Vor dem Raumwechsel einen Merker setzen, nicht danach.
- **Bei Sätzen, die jede Nacht kommen können,** braucht es zwei bis drei Fassungen. Über 60 Nächte simuliert fällt sofort auf, was sich wiederholt.
- **Ein seltener Hänger ist selten Zufall.** Brach man einen Hieb durch Ausweichen ab, schob sein Schwung die Figur endlos weiter. Der Testspieler blieb nur in einem von fünf Läufen stehen, der Fehler war aber in jedem Kampf möglich. `haengertest.js` findet so etwas in einer Minute.
- **Tests sind langsam,** weil ohne Grafikkarte gerechnet wird. Kurze Skripte schreiben, zwei bis drei gleichzeitig. Spiegel im Test abschalten (`spiegel.male = () => {}`).
- **Zwei Szenen zugleich** waren die Ursache eines echten Hängers: Das Ende der ersten lief nie. Seit Fassung 25 wartet die zweite in der Reihe. Trotzdem gilt: vor `szene()` prüfen, ob gerade eine läuft.
- **Eine frisch aufgestellte Figur** hat erst nach dem ersten Zeichnen einen Platz in der Welt. Kameras, die auf Knochen zielen, schauten im ersten Bild ins Leere. `person()` rechnet den Platz jetzt sofort aus.
- **Grabkreuze, Torpfosten, Kellerluke:** `O().kamera` kennt nur Wände und Säulen. Für alles andere `O().blickFrei(ax, az, bx, bz)` fragen oder `frei_` in `geschichte.js` nehmen.
- **Bilder von jeder Textzeile** finden in einer Stunde mehr Fehler als zehn Durchläufe ohne Bilder.

- **Ein Testspieler mit Launen** (`jagdtest.js`) zeigt, ob ein System trägt: Vor der Abstimmung brauchte eine Mutige 35 Regieanweisungen bis zur Panik, jetzt fünf bis zwölf. Auf Bildern sieht man das nicht.
- **Auswahlringe neben die Gesichter stellen** (`#ring.seite`), nicht darüber. Die Gesichter sind der Grund für die Entscheidung.
- **Ein Fenster braucht keinen Außenraum.** Kamera in den Raum, Kreuz und Glas davor, dunkle Bretter drum herum: Es sieht aus, als stünde man draußen.
- **Ein Test ohne Bild übersieht Abstürze der Kamera.** `mustertest.js` lief fehlerfrei, obwohl die Kamera im Dorfchor abstürzte, weil er nie zeichnete. Seitdem ruft er bei jeder Einstellung `n.bild` auf.
- **Wer eine Szene beim Betreten eines Ortes startet, wartet erst zwei ruhige Sekunden.** `spaeter` wird verworfen, sobald eine andere Szene anfängt. So verschwand der Gesang des Dorfes lautlos.
- **Eine gekaufte Lüge muss am nächsten Morgen wirken.** Mit fester Stärke gewann trotzdem das alte Muster, und das Geld war weg.

- **Eine gesperrte Antwort muss wirklich gesperrt sein.** `wahl()` nahm den vierten Wert einer Antwort an und tat nichts damit. Der Testspieler merkte es nicht, weil er immer die erste Antwort nimmt.
- **Ein Spiegelbild braucht keinen Spiegel.** Die Kamera steht dort, wo das Wasser wäre, und sieht zurück. Der Held ist ausgeblendet, ein runder Rahmen darüber, fertig. Kostet nichts und wirkt stärker als ein echter Spiegel.
- **Das Titelbild bremst das Laden.** Ohne schnelle Grafik dauerte es 48 Sekunden, bis alle Figuren da waren, mit angehaltenem Titelbild 4,5. Seit Fassung 28 macht `lauf()` in `spiel.js` beim Laden nach jedem zähen Bild eine Pause, und alle Tests halten das Bild sofort an (`p.geladen()` in `tests/umgebung.js`).
- **Im Großbild stört der eigene Mantel.** Steht die Kamera zwischen Held und Gegenüber, muss der Held ausgeblendet sein (`ich: 1`).
- **Eine Folter, die immer dasselbe Ergebnis hat, ist eine Belohnung.** Der erste Schmerz sagte wegen einer geraden Nummer immer die Wahrheit. Erst der Test mit zwölf neuen Spielen zeigte es. Seit Fassung 29 ist die erste Antwort immer falsch und danach jede zweite, ohne dass man es merkt.
- **Wer schleichen soll, braucht einen Platz zum Zusehen.** Am Einstieg in den Glockenturm lief nach 17 Sekunden eine Laterne vorbei. Wer stehen blieb, um die Wege zu lernen, wurde bestraft. Jetzt ist das Schallloch sicher.
- **Sitzt jemand in der Halle, sitzt er vor einer hohen Lehne.** Kam der Spieler von hinten, zeigte das Großbild nur Holz. `auf(e)` in `glocke.js` lässt aufstehen und stellt den Spieler nach vorn.
- **Ein falscher Ton kann eine Szene einfrieren.** `K.step('holz')` statt `K.step(1, 'holz')` wirft einen Fehler, und alles danach fällt aus. Das Theater blieb so auf der Bühne stehen, aber nur mit eingeschaltetem Ton. Der Test mit Ton hat es gefunden.
- **Zwei, die zusammengehören, brauchen denselben Start.** Die Paare am Seil begannen vor zwei verschiedenen Haustüren. In zwei von fünf Nächten war das Seil gerissen, bevor man dort war.
- **Eine Tür braucht eine Tiefe.** Türen von Häusern galten nach hinten unbegrenzt. Seit in Moorbach Lichter hinter den Häusern schweben, geriet man beim Greifen ins Haus.
- **Ein Knopf, den man nie sieht, fehlt nicht im Protokoll.** Das Bildnis hing zuerst neben dem Labor, und dessen Knopf lag immer darüber. `nachttest.js` prüft darum die Beschriftung, nicht nur die Funktion.

## Bekannte Schwächen

- Hohenfahl ist mit kleinem Heer kaum zu gewinnen (Testspieler: 4 von 50). Seit Fassung 25 sagt der Kriegstisch vorher, wie stark das Heer sein muss, und jede Niederlage macht den nächsten Versuch leichter.
- Vorbereitet, aber ohne Folgen: `S.tu.weg.stunde`, `S.f.miraUhr`, `S.f.bolzen`, `S.f.zettel`, `S.f.rabanZu`, Diener `verrat` und `verziehen`.
- Der Testspieler spielt die Aufgaben 0 bis 20. Kapitel danach (Aufgabe 20 bis 30, freies Spiel) kennt er im Wald nicht.
- Vollbild und Einstellungen sind nur an nachgestellten Geräten geprüft, nicht auf echten Handys.
- Geschwindigkeit auf echten Handys nur geschätzt. `node tests/leistung.js` zählt Zeichenaufrufe und Dreiecke.
