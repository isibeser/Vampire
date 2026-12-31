# Aufbau des Codes

## Grundlagen

- **Three.js 0.170** und sonst nichts. Klassische `<script>`-Dateien, kein Bundler, kein TypeScript, keine Module. Jede Datei legt eine Funktion oder Tabelle an `window` ab, `spiel.js` setzt alles zusammen.
- `spiel.js` lädt Three.js von `cdn.jsdelivr.net`. `starten.js`, die Tests und die Bauwerkzeuge ersetzen das durch die Kopie in `web/vorlage/`.
- Alles wird im Code erzeugt: Figuren und Orte aus Grundkörpern, Texturen auf Canvas, Klänge und Musik mit WebAudio. Es gibt keine Bild- und Tondateien. Einzige eingebettete Dateien sind drei Schriften in `schrift.css` (Patrick Hand als „Nacht Hand“, Caveat Brush als „Nacht Pinsel“, Grenze Gotisch), alle unter der SIL Open Font License. Die Lizenztexte liegen in `web/vorlage/lizenzen/`.
- Namen im Code sind deutsch und kurz. Ein `_` am Ende vermeidet Zusammenstöße mit anderen Namen.
- Das Spiel braucht einen Webserver. Nur `web/nachtsiegel.html` läuft per Doppelklick.

## Die Dateien in Ladereihenfolge

| Datei | Aufgabe |
| --- | --- |
| `texte.js` | Bewohner, ihre Gedanken und Sätze, Hausregeln, Kasimirs Sprüche, Ereignisse |
| `klang.js` | Alle Geräusche und die Musik (`Klang`, im Code meist `K`). Drei Busse (Musik, Umgebung, Geräusche) und ein Hauptregler, gesetzt mit `K.pegel({laut, musik, umgebung, effekte})` |
| `einstellungen.js` | Einstellungen des Geräts und Vollbild. Eigener Schlüssel `nachtsiegel-einstellungen`, nicht im Spielstand. Neue Einstellung: Vorgabe in `VOR`, Zeile in `SEITEN`, Wirkung in `wirke()`. In `spiel.js` heißen die Werte `OPT`, Vibration läuft über `EI.rumms()` |
| `effekt.js` | Nachbearbeitung: Tuschekanten, Rasterpunkte, Papier, Farbe je Ort |
| `koerper.js` | Körpergerüst und Bewegungen der Figuren |
| `zeug.js` | Figurentypen `W.TYP`, Baukasten `Bau`, Materialien, Himmel, Licht, Schreckgesichter |
| `karten.js` | Alle Orte als Textkarten. Ein Zeichen ist ein Feld von 2,2 Metern, die Zeichen sind oben in der Datei erklärt |
| `bauten.js` | Häuser, Türme, Burg |
| `kampf.js` | Blutklinge, Schlagfolge, Wirbel, Todesbiss, Zeitlupe |
| `ort.js` | Der Motor für Orte: Räume bauen, Türen, Rätsel, Gegner, Bosse, Fallen |
| `speichern.js` | Automatischer Stand, drei Plätze, Code für ein anderes Gerät |
| `schreine.js` | Die Künste (`KUENSTE`) und die fünf Blutschreine (`SCHREINE`) |
| `erinnerung.js` | Sieben Erinnerungen, drei Träume, Namen im letzten Kampf, die drei Enden |
| `stimmung.js` | Wetter, Nebel, Gegnerlager, Blutmond |
| `geschichte.js` | Hauptaufgaben (`SCHRITT`), Kapitel (`KAP`), Szenen, Nebenaufgaben |
| `erstenacht.js`, `verwandlung.js`, `erwachen.js`, `vorspann.js` | Die gefilmten Szenen vom Vorspann bis zur eigenen Tür. Jede Datei gibt ihre Bilder einzeln zurück (`G.ersteNacht`, `G.verwandlung`, `G.wiederkehr`, `G.vorspann`) und bekommt eine Funktion, mit der es danach weitergeht |
| `flug.js` | Flug als Fledermausschwarm (`G.flug`): Dornhag, erste Jagd, Ankunft im Burghof |
| `rueckblick.js` | Miras Geheimnis als Film (`G.rueckblick`): `kueche`, `daheim`, `wein`, `handspiegel(x, y, z, ry)`. `gemaelde(ganz, fertig)` malt aus vier Figuren ein Ölbild, mit zerkratztem Gesicht oder heil |
| `rabenfurt.js` | Kapitel 5, Nachtbericht, Dorfbrett, Hunde und Fieber |
| `wahrheit.js` | Miras Geheimnis: Hinweise, Enthüllung, Wiedersehen, letzte Tür |
| `blick.js` | Ducken, Lichtkegel, Auge, Grund jeder Entdeckung. `wache(e, dt, {...})` für Wachen auf Runde, `auge(e, dt, {...})` für alle anderen |
| `lehre.js` | Reihenfolge der Möglichkeiten in Rabenfurt, `frei(was)`, goldenes Zeichen, Seite im Buch |
| `leute.js`, `beute.js`, `grauen.js`, `fenster.js` | Nächtliche Jagd, siehe eigener Abschnitt unten |
| `angst.js` | Angstregisseur: Druck, kleine Vorzeichen, wiederkehrende Hiebe, große Schrecken, Humorsperre |
| `erstesblut.js`, `wiedersehen.js` | Zwei Schlüsselszenen. Beide bekommen ihre Hilfen von `geschichte.js`, geben ihre Schritte einzeln zurück und laufen über `schritt(dt, t)`. Die Tür im Moor kommt aus `klopfen.js` (`letzteTuer` mit `um` und `luke`) |
| `einlass.js` | Nachts an fremden Haustüren klopfen und hineingebeten werden. Nutzt Tür, Riegel und Kerze aus `klopfen.js` |
| `muster.js`, `moritat.js`, `fahndung.js`, `ermittlerin.js` | Was das Dorf glaubt, siehe eigener Abschnitt unten |
| `puls.js`, `werbetexte.js`, `werben.js` | Nähe, siehe eigener Abschnitt unten |
| `kerkertexte.js`, `kerker.js`, `glocke.js` | Hinter Gittern, siehe eigener Abschnitt unten |
| `musse.js`, `theater.js`, `uhr.js`, `chemie.js`, `pfade.js`, `fremde.js` | Die offene Nacht, siehe eigener Abschnitt unten |
| `letzte.js` | Gefilmte Enden der ersten zwei Bosse (`LW.kuester`, `LW.spinne`), gerufen aus `G.bossTot(art, wer)` |
| `knochen.js` | Die Grubenmutter: Schädelkopf, Gelenkbeine, Panzer zum Aufklappen, Haltung `leer` |
| `burg.js` | Gebäude, Diener, Aufgaben, Eroberungen, Schlachten |
| `wege.js`, `stimmen.js`, `geflecht.js`, `wagen.js` | „Das Blut erinnert sich“, siehe eigener Abschnitt unten |
| `spiel.js` | Steuerung, Kamera, Menschen, Biss, Künste, Oberfläche, Menü, Hauptschleife. Stellschrauben oben in `REGEL` und `ZAUBER` |

`index.html` enthält außerdem die ganze Oberfläche als HTML und CSS.

## Die wichtigsten Kurznamen

| Name | Was es ist |
| --- | --- |
| `A` | Gemeinsame Werkzeuge des Spielkerns, an alle Teile weitergereicht |
| `G` | Geschichte und alle Haken, an denen sich andere Dateien einhängen |
| `O()` oder `A.ort` | Der aktuelle Ort |
| `B` | Burg und Schlachten |
| `W` | Welt: Szene, Kamera, Licht, Figurentypen |
| `P` | Die Spielfigur (`x`, `z`, `ry`, `fig`) |
| `K` | Klang |
| `S` oder `S()` | Der Spielstand |
| `cv` | Zustand der Kamera |

Alle vorhandenen Funktionen je Kurzname listet `nachschlagewerk.md`.

## Szenen schreiben

```js
G.fest = true;                                   // Steuerung einfrieren
kamera({ p: () => [x, y, z], z: () => [zielX, zielY, zielZ], f: 40, atem: .02, weich: 4 });
szene([                                          // Gespräch, Satz für Satz
  { w: 'Mira', an: figur, t: 'Es klopft.', f: () => K.knock(3, P) },   // f läuft beim Anzeigen
  { w: S().name, t: 'Das war der Wind.' }
], () => {                                       // danach
  kamera();                                      // Kamera zurückgeben
  G.fest = false;                                // immer freigeben!
  A.speichern();
});
```

- `spaeter(sekunden, f)` und `folge([sekunden, f], …)` für Abläufe, nie `setTimeout`. Sonst laufen die Tests und die Pause nicht richtig.
- `denkt(text)` ist ein Gedanke ohne Unterbrechung, `A.erz(text)` ein Erzählsatz, `kasimir(text)` ein Hinweis, `sag(text)` eine kurze Meldung.
- `A.tat(aufschrift, f, gross)` zeigt einen Szenenknopf wie „NEIN!“.
- `wahl(titel, text, [[knopf, erklärung, 'red'], …], k => …)` ist eine Entscheidung. `A.blatt` und `A.opt` bauen freie Fenster, `fundBlatt` zeigt einen Fund.
- `A.schreck(art, grund, 1)` ist ein Jumpscare. Arten: `bleich`, `stein` (auch unter dem alten Namen `schrei`), `mira`, `fremder`, `tot`. Der Grund erscheint kurz danach als Erzählsatz. Ohne die `1` kommt höchstens alle 12 Sekunden ein Schreck.
- Bild: `A.finster` (abdunkeln), `A.weh` (Schmerz), `A.rot`, `A.ruettel`, `A.blitz`, `A.negativ`, `A.zustand('bleich' | 'doppel' | 'adern', stärke, tempo)`.
- `mk(±n)` ändert Menschlichkeit, `A.verdacht(±n)` den Verdacht, `G.hinweis('teller')` trägt einen Hinweis zu Mira ein.

### Der Spieler sagt die Sätze des Helden

- Ein Satz mit `w: 'Du'` (in den Dateien meist `du('…')`) erscheint nicht von selbst. Er wartet als goldene Antwort (`#rede.antwort`), der Spieler tippt sie an, dann spricht der Held, und nach gut einer halben Sekunde geht es weiter.
- Steht der Satz direkt nach einer Entscheidung (`wahl`) oder einem Szenenknopf (`A.tat`), spricht der Held sofort. Der Spieler hat ja gerade schon gewählt.
- In Szenen mit `tafel` oder `mono` bleibt alles wie früher.
- Darum gilt beim Schreiben: spätestens nach vier fremden Sätzen kommt einer vom Helden.

### Die Gesprächskamera

- Ohne eigene `kamera(...)` filmt `spiel.js` jedes Gespräch selbst. `seite()` wählt je Satz die Seite mit freier Sicht, `abstand()` hält den Helden 1,35 Meter vor der Person, `kasSicht()` sucht den Platz für Kasimir.
- `O().kamera(x, h, z, sx, sy, sz, weite)` gibt die freie Strecke bis zur nächsten Wand. `O().blickFrei(ax, az, bx, bz)` sagt, ob Gräber, Möbel oder ein Tor im Weg stehen. `frei_(x, z, a, w, weite)` in `geschichte.js` gibt den ersten freien Winkel zurück.
- Startet eine Szene, während eine andere läuft, wartet sie auf deren Ende.
- `tuerKamera(d)` filmt Gespräche durch eine geschlossene Tür von der Seite.
- `aussortieren()` nimmt vor jedem Bild Leute heraus, die nicht zu sehen sind. Es benutzt `layers`, nicht `visible`. Szenen dürfen `visible` also weiter selbst setzen.

## Orte und Figuren

- `O().starte(ort, raum, [i, j, blick])` wechselt den Ort, `O().betrete(raum, tür)` den Raum.
- `O().X(i)` und `O().Zz(j)` rechnen Felder in Meter um. `O().feld[j][i]`: 1 Boden, 2 Abgrund, 3 Gitter, 4 unsichtbarer Weg, 6 Wasser, 7 Eis.
- `O().person(typ, name, x, z, { stumm, fest, nurJetzt, ry })` stellt eine Figur auf, `O().gegner(art, x, z)` einen Gegner (`knecht`, `hund`, `ghul`, `puppe`, `jaeger`, `wache`, `vorarbeiter`, `fleder`, `beterin`).
- `G.stelle(i, j, aufschrift, f, { w, rid, wenn })` macht ein Feld anklickbar.
- `O().mesh(b => …, x, y, z)` baut Dinge. `b.k(art).box(farbe, x, y, z, breite, höhe, tiefe)` oder `.add(geometrie, farbe, …)`. Arten: 0 Stoff, 1 Stein, 2 Putz, 3 Holz, 4 Dach, 5 Erde, 6 Haut, 7 Haar, 8 Knochen und Metall, 10 Gras.
- `figur.fig.spiel(name, { neu: 1 })` spielt eine Bewegung, `figur.fig.los()` beendet sie.

## Haken der Geschichte

`rabenfurt.js`, `wahrheit.js`, `erinnerung.js`, `stimmung.js` und `schreine.js` hängen sich an Funktionen von `G`: `uebergang`, `eingang`, `verlassen`, `raum`, `bevoelkern`, `ding`, `aktion`, `schritt` (jeden Augenblick), `lade` (nach dem Laden), `person`, `look`, `musik`, `ziel` (Auftrag oben im Bild), `rat` (Kasimirs Hilfe). Eine neue Aufgabe braucht einen Eintrag in `SCHRITT`, bei einem neuen Kapitel auch in `KAP`, und jemand muss mit `auf(q)` dorthin weiterschalten.

## Das Blut erinnert sich

Vier Dateien, die alles verbinden: Eine Tat ändert das Blut, das Blut ändert die Vampire, und die fünf Mächte merken es.

**Die Jagd: `leute.js`, `beute.js`, `fenster.js`**

- `G.leben`: `WER` (Wesen je Name), `heute()` wählt die Leute der Nacht, `pfad(x0, z0, x1, z1)` sucht den Weg über Straßen, `merk(k)` ist das Gedächtnis `{ furcht, weiss, marke, narbe, mal, mittel, nacht, flucht, schreck, tot, gefunden }`.
- `G.beute(was)` ist etwas anderes: der Fund in einem Verlies (`geschichte.js`). Deshalb heißt die Jagd `G.pirsch`.
- `G.pirsch.n` gibt es nur nachts im Dorf ab Aufgabe 10. `n.l` sind die Leute, `n.e` die Beute, `e.j` ihr Zustand: `z` (geht, horcht, sucht, weicht, eilt, dreht, heim, flieht, faellt, versteckt, betet, zuendet, schluessel, starr, gepackt, tot), `furcht` 0 bis 100, `stufe` 0 bis 3, `licht`, `wissen` 0 bis 3, `kennt`.
- Neues Mittel: Eintrag in `MITTEL` und eine Zeile in `regie()`. `f` ist die Grundangst, `w.furcht` verdoppelt fast, dreimal hintereinander geht nicht.
- Der letzte Blick (`blick`) tauscht die Figur des Spielers aus und setzt `S.nichtSpeichern`. Wer dort etwas ändert, muss `zurueck()` und `blickAb()` mitziehen, sonst speichert das Spiel nie wieder.
- `fenster.js` lädt den echten Raum des Hauses und stellt Fensterkreuz und Glas (`G.ersteNacht.glas`) vor die Kamera. Haus und Fensterspalte stehen in `HAUS`.
- Figur mit Fackel: Typ mit `!` davor, zum Beispiel `person('!hanne', …)`.
- Text sofort statt der Reihe nach: `A.sofort(text, sekunden)`.

**Hinter Gittern: `kerkertexte.js`, `kerker.js`, `glocke.js`**

- `S.ke = { auf, st, z, fall, karten, strich, siege, wort, rock, losung, haupt, weg, raub, heilt, luege, post, … }`. `z` sind die Gefangenen mit Zelle `c` (0 bis 2, die Spiegelzelle ist 3), Willen, Angst und Vertrauen. `weg` ist der eigene Vampir in Gefangenschaft, er steht so lange nicht in `S.diener`.
- Ein Fall ist `{ art, ort, zeit, o, z, bis }`. `o` und `z` sind die Merkmale, die zusammen genau einen Ort und eine Stunde übrig lassen. Neuer Ort: Eintrag in `KERKERTEXTE.ORT` mit allen Merkmalen, danach `kerkertest.js raetsel` laufen lassen, er rechnet die Eindeutigkeit nach.
- `buehne(ort, bau)` lädt einen vorhandenen Außenraum als Schauplatz. `gesicht(e, {a, w, d})` filmt ein Gesicht: `a` ist die Blickrichtung, `w` der Winkel daneben, `d` der Abstand. Danach zeigt `G.kam.an` auf die Figur, damit die Schärfe dort bleibt.
- In `glocke.js` beginnt jede Reise mit `hin(raum, platz, los)`. `los.bau` stellt den Raum zu, solange er schwarz ist, `los` läuft danach. Zurück geht es immer mit `zurueck(f)`. `nah(e)` filmt mit warmem Licht, `ruhig()` räumt Kamera, Licht und `G.fest` auf.
- `heim(g, art)` bringt jemanden zurück und setzt `d.zur = { art, n, … }`. `abendZur()` zählt die Nächte, `ZEICHEN` enthält die kleinen Hinweise.
- `deckel(x, z)` baut die Sicht aus dem Sarg weit über dem Raum auf und gibt die Funktion zurück, die sie wieder abräumt.

**Nähe: `puls.js`, `werbetexte.js`, `werben.js`**

- `S.wb = { abs, p, gef, post, eifer, plan, fort, … }`. `abs` ist die Absicht je Name, `p[name]` der Stand `{ st, ver, tag, spur, hat, geheim, treff, aus }`. `aus` ist leer, solange die Geschichte läuft, sonst: liebt, feind, schont, dieb, doppel, vampir, weg, freund, verboten, bruch, tot.
- Jede Szene beginnt mit `anfang(e, art)` und endet mit `ende(f)`, am Tisch mit `hinaus(f)`. Beide räumen Kamera, Puls, Spiegelbild, Licht und `G.fest` auf.
- Der Puls läuft in `takt()` mit, das ist eine Hülle um `G.kam`. Wer die Kamera neu setzt, ruft danach `takt()` auf, sonst steht der Faden still. `PU.n.hand = 1` überlässt den Schlag dem Aufrufer, so macht es der Tanz.
- Verabredungen: `treffen(k, was)` setzt den Tag, `warten()` stellt die Leute nachts ins Dorf, `G.person` macht daraus den Knopf. Solange jemand verabredet ist, geht er nicht auf die Straße (`G.werben.trifft` in `leute.js`).
- Im Großbild ist der Held ausgeblendet (`ich: 1`), sonst steckt die Kamera im Mantel. `dimme(e)` dämpft Lampen, die dem Gesicht zu nahe sind.
- `G.werben.probe` gibt Tests und Bildern direkten Zugang zu Tisch, Spiegel und Nadel.

**Was das Dorf glaubt: `muster.js`, `moritat.js`, `fahndung.js`, `ermittlerin.js`**

- Jede Tat steht in `S.mu.taten` (schreibt `tat` in `beute.js`): Art, Ort, Uhrzeit, Mittel in der Reihenfolge des Gebrauchs. `spuren()` nimmt die letzten zehn Tage und je Mensch und Nacht das Schlimmste, `werte()` rechnet fünf Punktzahlen, `deute()` wählt. Das passiert jeden Morgen (`morgen`).
- Neue Erklärung: Eintrag in `werte`, `WORT`, `MACHT`, `RUHE`, `KOPF`, `REDE`, dazu Strophen und Melodie in `moritat.js` und eine Obergrenze in `fahndung.js` (`deckel`).
- `lenke(th, k, most)` legt eine falsche Fährte für vier Tage. Sie gewinnt heute, jede neue Tat arbeitet gegen sie.
- Die Mächte heißen in `G.geflecht` wie bisher. `G.muster.kennt(mittel)`, `betrifft(k)` und `koederNacht()` fragt die Jagd ab.
- `G.fahndung.steige(wer, viel)` und `senke(x, text)` sind die einzigen Wege, die Laternen zu ändern. Häscher stehen in `n.l`, ihr Zustand in `e.h.z`: runde, stutzt, jagt, sucht, schlaeft, fort.
- `G.gast = 1` hält andere Ereignisse aus der Halle fern, solange dort jemand sitzt (gesetzt in `mahl.js`).
- `H.teil` und Freunde kommen nur an, wenn `geschichte.js` sie beim Aufruf mitgibt. Fehlt eines, stürzt erst die Kamera ab, nicht der Aufbau.
- Eine Leinwand in einem Blatt braucht `position: static; height: auto`, sonst füllt sie den ganzen Schirm.

**Die offene Nacht (`musse.js`, `theater.js`, `uhr.js`, `chemie.js`, `pfade.js`, `fremde.js`)**

- Alle vier Stände (`S.ms`, `S.ch`, `S.pf`, `S.fd`) entstehen erst beim ersten Zugriff. Alte Spielstände brauchen nichts.
- Neues Grab: Eintrag in `GRAB` (`musse.js`). Neue Tat im Theater: Eintrag in `ZWEI` (`theater.js`), Schlüssel ist `art` aus `S.mu.taten`.
- `G.chemie.zuend(x, z, ding, stufe)` legt Feuer, `frost()` wirkt vor dem Helden, `lache(x, z)` macht eine Blutlache, `strahl(ding)` den Blitz. Neue Regel: Eintrag in `REGEL` und ein `lerne('…')` an der Stelle, an der sie passiert. Regen gibt es nur bei `S.wetter === 'sturm'`.
- `G.pfade.tust(weg, wert)` zählt eine kleine Tat für `bestie`, `schatten`, `hirte` oder `koenig`. Große Taten zählt `zaehle()` am Morgen aus `S.mu.taten`. Eine Kunst wirkt über `G.pfadKunst[name]()`, Kosten stehen in `KOSTEN` in `ort.js`.
- Menschen in anderen Dörfern heißen `fd_<ort>_<nummer>`. Wer nur Rabenfurter meint, prüft auf `/^(neu|fd_)/`. `G.fremde.dorf(ort)` ist der Stand des Dorfs, `tat(art, e)` ändert Leute, Angst und Gunst auf der Reichskarte.
- `G.fahndung.n.dunkel` (Sekunden) dämpft alle Laternen der Wachen und kürzt ihre Sicht. `e.kniet` lässt einen schlafenden Gegner knien statt liegen.
- Lampen haben das Feld `range`, nicht `reich`. Ein falscher Name fällt nicht auf, die Lampe leuchtet nur zu weit.

**`stimmen.js`, Stand `S.bs`**

- `G.stimmen.stimme(l, p)` sagt, was ein Bewohner gerade fühlt (`zorn`, `angst`, `trauer`, `liebe`, `schuld`). `setze(l, k)` ändert es bis morgen.
- `BS().glas[k]` sind die vollen Gläser, `platz()` ist die Obergrenze. `schenke(k)` gibt eines dazu, wenn Platz ist. `BS().wissen` zählt Geheimnisse.
- `BS().im` ist die Stimme im eigenen Blut, `BS().kl` die Stimme in der Klinge, `BS().el` sind wirkende Elixiere. Rezepte stehen in `REZ`.
- Ein Vampir merkt sich `stim`, `stim2` und `klar` (wie gut das Ritual gelang).

**`wege.js`, Stand `S.hof[platz].weg`**

- `G.raumWeg('kapelle')` gibt `'a'`, `'b'` oder nichts. Häuser und Wirkungen stehen in `WEG`, das Aussehen in `hofweg(b, k, h)` in `zeug.js`.

**`geflecht.js`, Stand `S.gf`**

- `G.geflecht.GF()` legt den Stand an. `m[macht] = { h: Haltung, k: Kraft, w: Wissen }`, `bz` sind die Beziehungen untereinander (Schlüssel wie `mensch+orden`).
- `zu(m, x)`, `kraft(m, x)`, `weiss(m, x)` ändern Werte, `seite(m)` gibt 1, 0 oder -1. Neue Taten, die eine Macht betreffen sollen, rufen diese Funktionen auf.
- Züge stehen in `ZUG`: `w` ist die Wahrscheinlichkeit, `plan` der Hinweis der Raben, `f` die Folge mit dem Satz für den Abend. Mehrere Sätze als Liste, dann wechselt er sie ab.
- `folgen()` vergleicht jeden Abend Tote, Silber, neue Vampire und eroberte Burgen mit dem Vorabend.
- Abendsätze aus anderen Dateien: eine Funktion in `G.geflecht.mehr` ablegen, sie gibt `[[Gewicht, Satz], …]` zurück. Gezeigt werden die drei schwersten.
- Während eines Überfalls ist `G.geflecht.U` gesetzt. Szenen, die im Wald von selbst starten, müssen das abfragen.

**`wagen.js`**

- `sicher(macht, begleiter)` ist die Wahrscheinlichkeit, dass ein Wagen ankommt. Sie wird erst bei der Ankunft gewürfelt, ein Geschenk unterwegs hilft also noch.
- `S.gf.lug` zählt Lügen über die Herkunft. Je Lüge fliegt man jeden Abend mit 14 Prozent auf.

## Der Spielstand

`S` ist ein flaches Objekt, das als JSON in `localStorage` liegt: `nachtsiegel-5-auto`, `-1`, `-2`, `-3`, Form `{ v: 5, zeit, info, S }`. Wichtige Felder:

| Feld | Bedeutung |
| --- | --- |
| `q`, `sub` | Hauptaufgabe und Unterschritt |
| `f` | Merker aller Art |
| `mensch` | 1, solange der Held noch Mensch ist |
| `werk` | gelernte Künste |
| `hof`, `diener`, `rang`, `dorf` | Gebäude, Diener, Burgstufe, Bauten im Dorf |
| `not` | laufende Bedrohung (Hunde, Fieber) |
| `leute`, `neu`, `ein` | Bewohner, Zugezogene, erteilte Einladungen |
| `mk`, `verdacht` | Menschlichkeit und Verdacht |
| `hw` | gefundene Hinweise zu Mira |
| `vl` | Zustand der Verliese |
| `burgen` | eroberte Burgen |
| `bs`, `gf` | Blutstimmen und Geflecht, siehe oben |

Beim Laden wird der Stand mit `neuesSpiel()` gemischt, neue Felder bekommen dadurch ihren Vorgabewert. Merker, die ältere Stände nicht haben, repariert `G.lade`.

## Stolperfallen aus der Entwicklung

- **Hänger:** Fast jeder schwere Fehler war ein vergessenes `G.fest = false` oder zwei Szenen, die gleichzeitig starteten. Vor dem Start einer Szene prüfen, ob schon eine läuft, und `G.fest` setzen, bevor eine Verzögerung beginnt.
- **Merker vor dem Fenster setzen,** nicht erst beim Schließen. Sonst ist der Fortschritt nach dem Neuladen weg.
- **Speichern beim Verlassen:** Die Seite speichert, wenn sie verdeckt wird. Tests, die einen Stand unterschieben und neu laden, müssen `Storage.prototype.setItem` vorher abschalten (siehe `tests/alte-staende.js`).
- **Schriften:** Manche Anbieter verbieten eingebettete Schriften (`data:`). Darum schreibt `web/seite.py` sie als eigene Dateien heraus.
- **Browser-Zwischenspeicher:** Ohne neue Zahl hinter `?v=` mischt der Browser alte und neue Dateien.
- **Kamera in engen Räumen:** Nach jeder neuen Kamerafahrt ein Bild machen, hoch und quer. Köpfe werden leicht abgeschnitten, Möbel stehen gern davor.
- **iPhone:** `navigator.audioSession.type = "playback"` soll den Stummschalter übergehen (ab iOS 17). Das iPhone kennt kein Vollbild für Webseiten (WebKit-Fehler 310661, Stand Dezember 2026). Der Knopf „Vollbild“ zeigt dort eine Anleitung für den Home-Bildschirm. Die App hat dort einen eigenen Speicher, darum bietet die Anleitung den Code des Spielstands an. Den ganzen Bildschirm füllt sie nur mit `viewport-fit=cover` und der Statusleiste `black-translucent`. Alles am Rand braucht darum `env(safe-area-inset-…)`.

## Gefilmte Szenen: was man wissen muss

- **Hände:** `W.sk.haende(fig, {naegel, detail})` gibt einer Figur Finger. Danach `fig.haende({griffR, griffL, zeigR, zeigL})` von 0 (offen) bis 1 (Faust).
- **Arm an einen Ort führen:** `fig.hin = { R: { o: [x, y, z], fi: Richtung der Finger, ha: Richtung der Handfläche, el: Richtung des Ellbogens, elle: Drehung 0 bis 1 } }`, für links `L`. Ist der Ort zu weit weg, bleibt der Arm gestreckt davor stehen. Am Ende `fig.hin = null`.
- **Umhang aus:** `fig.tuchAn = false`, sonst liegt er im Liegen als Fetzen herum. Danach `fig.tuch.neu()`.
- **Schärfe:** Unter 1,2 Metern stellt `kamera()` selbst auf das Blickziel scharf (`G.scharf`). Mit `scharf: 1.9` lässt sich die Entfernung vorgeben.
- **Szenenlampe:** Nur die zehn stärksten Lampen nahe am Helden leuchten. `lampe.wichtig = 9` setzt eine Lampe immer durch, danach `A.lichtNeu()`.
- **Laden abwarten:** Solange die Kulisse eines Raums noch lädt, ist das Bild schwarz. `geladen(f)` in `geschichte.js` wartet darauf, höchstens eine halbe Minute.
- **Kasimir spricht, die Kamera bleibt:** `bleib: 1` am Satz.
- **Beißhaltung des Helden:** `G.beisst = true` hält sie, sonst räumt `spiel.js` sie in jedem Bild weg.
- **Nicht speichern:** `S.nichtSpeichern = 1`, danach löschen. Der Vorspann nutzt das, weil er kurz in einem anderen Raum spielt.
- **Lampen gehen erst beim Zeichnen an.** Welche Lampen leuchten, entscheidet die Zeichenfunktion `bild()` in `spiel.js`, nicht der Zeitschritt. Wer eine Szene in eine Textur aufnimmt, muss nach dem Aufstellen der Lampen einige gezeichnete Bilder abwarten (`W.ren.info.render.frame`). Sonst sind die Figuren schwarz.
- **Knochen vor dem Messen erneuern:** `fig.g.updateMatrixWorld(true)`, sonst liefert `teil(fig, …)` die Stelle vom letzten Bild.
- **Raumwechsel mitten im Film:** Ein Film, der jeden Augenblick läuft, merkt sich den Raum (`O().gr`) und beendet sich, wenn er nicht mehr stimmt. Sonst hält er nach dem Laden eines anderen Stands die Figur fest.
- **Der Held schiebt sich an Figuren vorbei.** Auf schmalen Stegen hält man ihn während der Szene in jedem Zeitschritt an seinem Platz.
- **Waffe verstecken:** Bei Nahaufnahmen von Händen `P.fig.waffe` und die Klinge ausblenden, sonst ragt sie durchs Bild.
