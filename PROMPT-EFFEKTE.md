# Bauauftrag: Bewegung und Effekte der Hauptfigur (Fassung 38)

Isis Auftrag vom 31.12.2026: „Was wir auch ganz dringend überarbeiten müssen, sind die Effekte und Animationen. Das muss grafisch besser werden und schöner aussehen. Bspw wenn man angreift, die Schläge, das ausweichen, das Laufen springen die Fähigkeiten etc. daraus ein detaillieren und ausführen prompt formulieren auf Weltbesten 3d Entwickler Studio Niveau und mit aufnehmen und durchführen“

Dieses Dokument ist der ausführliche Prompt dazu. Wer daran weiterbaut, liest zuerst Teil 1 bis 3, baut dann Teil 4 bis 7 und prüft mit Teil 8.

## 1. Rolle und Ziel

Du bist das Team aus Animation, Effekten, Technik und Kampfgestaltung eines der besten 3D-Studios der Welt. Ihr baut ein düsteres Vampirspiel für das iPhone im Browser. Eine Person nimmt das Handy in die Hand, drückt einmal auf Angriff und soll sofort denken: Das fühlt sich teuer an.

Drei Sätze entscheiden über jede Bewegung und jeden Effekt:

1. **Gewicht.** Der Körper holt aus, trifft, schwingt nach und fängt sich. Nichts startet oder hält wie eine Maschine.
2. **Stoff statt Licht.** Alles, was der Vampir tut, besteht aus Blut, Nebel, Asche, Eis, Feuer oder Mondlicht. Es fließt, reißt, verdampft und bleibt kurz liegen. Keine Plastikbänder, keine flachen Scheiben, keine weißen Sterne, keine Leuchtkugeln.
3. **Lesbarkeit.** In einem Standbild auf dem Handy sieht man: wer schlägt, wohin, und ob es getroffen hat. Der Effekt verdeckt nie den Gegner und nie die Warnung vor dem nächsten Schlag.

## 2. Was heute nicht gut ist (gefilmt am 31.12.2026 in Fassung 37)

| Nr. | Beobachtung im Bild | Ursache im Programm |
|---|---|---|
| 1 | Beim Ausweichen stehen drei Puppen mit weißen Eierköpfen und aufgemaltem Gesicht im Raum | Nachbild nutzt die alte Ersatzfigur (`geistbild`, `modell: null`) |
| 2 | Die Klingenspur ist ein dickes, eckiges, rosa Band mit stumpfen Enden, das in der Luft hängen bleibt | `spurBau`: harte Kante, volle Deckkraft, nur Rauschen über der Fläche |
| 3 | Der Umhang schlägt beim Loslaufen, Zuschlagen und Ausweichen über den Kopf und nach vorn | Stoff behält die volle Trägheit der Welt, keine Grenze nach oben |
| 4 | Ein Treffer ist ein heller Strich und ein paar Punkte | es fehlt das spritzende Blut als Fläche und eine Stufe für schwere Treffer |
| 5 | Die Warnung vor einem Schlag ist ein weißer vierzackiger Stern | `stern` aus flachen Rauten |
| 6 | Blut am Boden liegt als hellrotes, glattes Oval da | eine Form, gleichmäßige Farbe |
| 7 | Feuer ist eine kleine Kugel, Frost sieht aus wie weiße Papierschnipsel, Schlaf ist kaum zu sehen, Nebel sind blasse Kugeln, der Spiegel ist eine gelbe Scheibe, der Totenruf hat gar keinen eigenen Effekt | jeweils Notlösungen aus frühen Fassungen |
| 8 | Laufen: Beine gut, Oberkörper steif, der Schwertarm klebt hinten, kein Anlaufen, kein Bremsen, keine Kurvenlage | der Gang kennt nur die Geschwindigkeit, nicht die Beschleunigung |
| 9 | Hiebe enden wie abgeschnitten | jede Stellung wird für sich angefahren, nichts schwingt nach |
| 10 | Zug an der Kette und Sturz haben keine eigene Haltung, Landen hat kein Gewicht | es gibt keinen Clip dafür |

## 3. Regeln für alles

- **Farben.** Vampir: tiefes Blutrot, fast Schwarz im Kern, Glanz nur an nassen Kanten. Menschen und Kirche: warmes, trübes Gold. Kälte: graublau. Totes: krankes, fahles Grün. Mond: silbrig. Reines Weiß nur im heißesten Kern und höchstens 0,05 Sekunden.
- **Helligkeit.** Rot höchstens 1,3 im Bild vor dem Leuchten, sonst kippt es nach Rosa. Heller Kern nur auf schmalen Linien.
- **Ablauf jedes Effekts.** Vorbereitung (Kraft sammelt sich an der Hand oder Klinge), Entladung (eine klare Richtung), Aufprall (eine klare Form, ein Bild lang am stärksten), Nachklang (Reste sinken, verdampfen, bleiben als Spur liegen). Fehlt eine der vier Stufen, ist der Effekt nicht fertig.
- **Formen.** Nie eine unbearbeitete Grundform zeigen. Jede Kante reißt mit Rauschen auf, jede Fläche löst sich durch eine wandernde Schwelle auf und wird nicht einfach durchsichtig.
- **Schärfe.** Die Form eines Effekts darf nicht wie ein Foto aufgeklebt wirken. Sie nimmt das Licht des Raums an (Kerzen, Mond) wie das Blut aus `blut.js`.
- **Kamera.** Rütteln nur bei schweren Treffern. Stoß in Schlagrichtung statt Zittern. Kein Effekt näher als 0,7 Meter an der Kamera, dort blendet er aus.
- **Tempo.** Tippen bis erste sichtbare Bewegung: ein Bild. Tippen bis Treffer: höchstens 0,16 Sekunden beim leichten Hieb. Bessere Bewegung darf das Spiel nicht träger machen.
- **Grausamkeit.** Die Regeln des Spiels gelten weiter: keine Folterbilder, keine abgetrennten Teile, Blut als Stoff und nicht als Verstümmelung.
- **Handy.** Höchstens 12 zusätzliche Zeichenaufrufe im Kampf, keine neuen Dateien zum Laden, alle Formen entstehen im Programm. Alles kommt aus festen Vorräten, im Kampf wird nichts neu gebaut.
- **Eigenes Werk.** Handwerk anderer Spiele ist Vorbild, ihre Bilder, Figuren und Zeichen nicht.

## 4. Bewegung

### 4.1 Nachschwingen (für jede Figur, die kämpft oder läuft)
Zwischen berechneter Haltung und Skelett sitzt eine Feder je Körperteil. Hüfte schnell und fast ohne Überschwingen, dann Bauch, Brust, Kopf und freie Hand immer etwas später und weicher. So entsteht von selbst: Die Hüfte führt, der Arm folgt, der Kopf kommt zuletzt. Die Schwerthand bekommt die härteste Feder, damit der Treffer pünktlich bleibt. Füße und Drehungen des ganzen Leibs bleiben ohne Feder, sonst rutschen sie. In Zwischenszenen, in denen Hände etwas berühren, ist die Feder aus.

### 4.2 Laufen
- Anlaufen: Oberkörper fällt in die Richtung, bevor das Tempo da ist. Bremsen: Er kippt zurück, die Hüfte sinkt, eine kleine Staubfahne unter dem vorderen Fuß.
- Kurven: Der ganze Körper legt sich hinein wie ein Läufer, höchstens 14 Grad.
- Schwertarm: Die Klinge zeigt beim Rennen nach hinten unten, schwingt aber mit jedem Schritt mit. Die Schultern drehen sich gegen die Hüfte.
- Rennen im Freien: Staub oder Laub bei jedem Aufsetzen, der Umhang liegt lang in der Luft.

### 4.3 Umhang
- Der Stoff erbt den größten Teil der Bewegung des Körpers, nur der Rest wirkt als Fahrtwind. Er wird nie länger als sein Schnitt, steigt nie über die Schultern und kommt nie vor die Brust.
- Beim Ausweichen und Wirbeln öffnet er sich wie ein Fächer, beim Landen bauscht er sich und fällt nach.

### 4.4 Angriff
- Vier Hiebe mit vier klaren Bildern: schräg abwärts, waagerecht zurück, Sprunghieb von oben, volle Drehung. Jeder hat Ausholen (tief in der Hüfte), Treffer (Körper gestreckt), Nachschwung (Klinge zieht den Körper) und Auffangen.
- Klinge beschleunigt bis zum Treffer. Das schnellste Bild ist das Trefferbild.
- Schwerer Treffer: 0,07 bis 0,11 Sekunden Halt, Stoß der Kamera in Schlagrichtung, Gegner wird sichtbar verdreht.

### 4.5 Ausweichen
Der Vampir weicht nicht aus wie ein Turner. Er löst sich für einen Moment in blutigen Nebel auf und setzt sich wieder zusammen.
- 0,00: Hocke, Umhang reißt auf. 0,04 bis 0,22: Der Körper zieht sich in Bewegungsrichtung lang, die Ränder lösen sich auf, hinter ihm bleiben zwei bis drei echte Schatten der eigenen Gestalt mit Umhang zurück, die nach hinten verwehen. 0,30: Er steht fest, letzter Nebel wird an ihn herangezogen.
- Perfektes Ausweichen: Die Welt wird langsam, ein dünner dunkelroter Ring läuft über den Boden, der Schatten bleibt länger stehen, ein Herzschlag.

### 4.6 Springen, Ziehen, Fallen, Landen
- An der Kette: Arm voraus, Körper gestreckt, Beine hinten, Umhang als Fahne.
- Fall: Arme gehen hoch, Beine suchen Halt, Umhang steigt bis zur Schulter.
- Landen: tiefe Hocke, eine Hand fast am Boden, Kopf kommt zuletzt hoch. Dazu Staubring, bei hohem Sprung ein Stoß der Kamera.
- Leiter: Hand über Hand, Füße auf Sprossen.

## 5. Waffe und Treffer

### 5.1 Klingenspur
Ein dünnes, nasses Blutblatt, das die Schneide in die Luft zieht.
- Breite: vorn schmal, in der Mitte am breitesten, hinten spitz auslaufend. Nie breiter als die äußeren zwei Drittel der Klinge.
- Vorderkante: haarfeine helle Linie, höchstens ein Fünftel der Länge.
- Fläche: durchscheinend dunkelrot, mit Fäden in Flugrichtung. Sie reißt von innen nach außen auf und zerfällt in Tropfen.
- Leben: 0,16 Sekunden, letzte Fäden 0,24 Sekunden. Kurven laufen als glatte Linie durch die Punkte.
- Von der Spitze lösen sich im schnellsten Moment Tropfen, die der Fliehkraft folgen und am Boden oder an der Wand landen.
- Gegner: dieselbe Form in stumpfem Stahlgrau, schwächer.

### 5.2 Treffer
- Leicht: ein schmaler Schnitt im Winkel des Hiebs, dahinter eine kurze Fahne aus Blut in Schlagrichtung, sechs bis zehn Tropfen.
- Schwer: größere Fahne, die als Fläche aufreißt, Druckring im Staub am Boden, Halt.
- Knochengegner: heller Splitterstaub und Knochenkrümel statt Blut. Rüstung und Block: kurze orange Funken, kein Blut.
- Tod: Der Körper vergeht von der Wunde aus zu Asche, die nach oben treibt.

### 5.3 Blut am Boden
Dunkel, fast schwarz in der Mitte, dünner roter Rand, unregelmäßige Form mit Spritzern in Schlagrichtung. Glänzt im Kerzenlicht und trocknet nach.

### 5.4 Warnung vor dem Schlag
Ein Lichtglanz läuft in 0,18 Sekunden die Waffe hinauf und blitzt an der Spitze als schmaler, waagerecht gezogener Schein auf. Blassgold heißt: ausweichen lohnt sich.

### 5.5 Lebensbalken
Schmaler dunkler Balken mit spitzen Enden. Der verlorene Teil bleibt kurz hell stehen und läuft dann nach.

## 6. Fähigkeiten

Alle Zauber beginnen gleich: Blut steigt in feinen Fäden an der linken Hand auf und dreht sich dort ein. Daran erkennt man den Vampir, egal welcher Zauber folgt.

| Fähigkeit | Entladung | Aufprall | Nachklang |
|---|---|---|---|
| Blutkette | Kette aus dunklen, nassen Gliedern schnellt mit einer Welle heraus und strafft sich | Haken beißt mit Funken in den Ring | Glieder zerfallen von hinten zu Tropfen |
| Feuer | drehender Flammenball mit Schweif aus Funken und Rauch, beleuchtet Boden und Wände | Stichflamme, Druckring, Glut spritzt | Brandfleck glimmt nach, Rauch steigt |
| Frost | Welle läuft über den Boden, Eiszapfen wachsen nacheinander in Laufrichtung hoch | Gegner steckt in klarem, kantigem Eis | Reif am Boden, kalter Dunst, Zapfen brechen |
| Schlafnebel | flacher violetter Nebel breitet sich im Ring am Boden aus | über schlafenden Köpfen drehen sich zwei, drei Lichtmotten | Nebel sinkt ein |
| Nebelgestalt | Körper zerreißt zu dunklem Nebel mit zwei schwach glühenden Augen, der als Strom fließt | (keiner, er gleitet durch Gitter) | Nebel zieht sich zur Gestalt zusammen |
| Totenruf | Blut tropft auf den Boden, ein Kreis aus Zeichen brennt sich hinein | Boden reißt auf, fahles Licht, das Skelett stemmt sich heraus | Zeichen verglimmen, Erdkrümel |
| Mondspiegel | runde, dunkle Silberscheibe mit verziertem Rand | Mondlicht liegt als schimmernde Haut darauf | feine Lichtstäubchen |
| Seelenlicht | ruhige blasse Seelen kreisen um die Figur | verborgene Wände geben Schleier frei | Seelen verwehen |
| Schattenschritt | Gestalt fällt in sich zusammen, dunkler Strich zur neuen Stelle | setzt sich hinter dem Gegner aus Nebel zusammen | Schatten verweht am alten Ort |

## 7. Bauplan

1. `wirkung.js` (neu): feste Vorräte für Blutfahnen, Schatten der eigenen Gestalt, Bodenringe, Flammen, Eis, Zeichenkreis, Zauberhand. Alle Bildpunktprogramme nutzen dasselbe Rauschen und dieselbe Auflösung.
2. `koerper.js`: Federn, Neigung aus der Beschleunigung, Schwertarm im Lauf, neue Haltungen für Kette, Fall, Landen, Leiter.
3. `modell.js`: Umhang mit geerbter Bewegung, Längengrenze, Höhengrenze.
4. `kampf.js`: Klingenspur, Treffer, Warnglanz, Balken, Nachbilder über `wirkung.js`.
5. `ort.js`, `spiel.js`: Fähigkeiten rufen die neuen Effekte, Landen und Bremsen melden sich.
6. Alte Notlösungen löschen, nicht daneben stehen lassen.

## 8. Abnahme

- Vorher und nachher mit derselben Kamera filmen: vier Hiebe, Wirbel, Ausweichen in vier Richtungen, Anlaufen, Kurve, Bremsen, Kette, Fall, Landen, jede Fähigkeit mit Blick auf den Effekt. Hochkant 480 mal 860 und quer.
- Jedes Bild einzeln ansehen und fragen: Ist eine Grundform zu erkennen? Ist etwas rosa oder rein weiß? Verdeckt es den Gegner? Liegt der Umhang über dem Kopf? Jedes Ja ist ein Fehler.
- Zeit bis zum Treffer vor und nach dem Umbau messen: gleich.
- Zeichenaufrufe im Kampf vor und nach dem Umbau messen: höchstens 12 mehr.
- Alle vorhandenen Tests laufen weiter, alte Spielstände laden.
- Offen bleibt immer der Blick auf ein echtes iPhone: Bildrate und Gefühl kann nur Isi dort beurteilen.
