# Nachtsiegel: Prompt „Die Angst kommt zurück“

Stand: 28.12.2026, abends, zweite Fassung dieses Prompts. Neu geprüft an Fassung 30 (`quelle` b12782e, online). Schritt A ist seitdem gebaut (Fassung 31). Dieser Prompt ergänzt `PROMPT.md`, er ersetzt ihn nicht. Wo sich beide widersprechen, gilt dieser hier, weil er Isis neueste Wünsche enthält. Die festen Grenzen aus `PROMPT.md` gelten unverändert.

**Hinweis für Isi:** Kapitel 3.3 bis 3.5 und 7 nehmen neue Schrecken vorweg, Kapitel 10 verrät Teile der Geschichte. Wer sich überraschen lassen will, liest nur die Kapitel 0 bis 2 und 9.

## 0. Auftrag in Kürze

Du baust das Browserspiel Nachtsiegel weiter. Isi hat vier Dinge gesagt:

1. **Es soll ein absolutes Horrorgefühl aufkommen.** Der Spieler selbst soll sich immer wieder erschrecken und wirklich Angst haben.
2. **Wenn man selbst als Vampir jagt, muss das genauso Horror sein**, richtig grausam, böse und dunkel.
3. **Jeder einzelne Dialog, jedes Gespräch, jede Szene** wird noch einmal geprüft und überarbeitet. Der erste Besuch des Vampirs zuerst: Der war früher besser. Es fehlt, dass er wirklich klopft, dass Mira die Tür wirklich aufmacht, dass er ihr schmeichelt und dass sie ihn hereinlässt. Dass man selbst wie gelähmt ist, ist gut und bleibt.
4. **Die Welt wird groß und hängt zusammen, die Verliese werden fertig und mehr, die Jagd geht überall und früher los.**

**So gehst du vor**

- Es gilt die Reihenfolge in Kapitel 9. Lass nichts halb liegen.
- Lies vor dem Bauen: `UEBERGABE.md`, `PROMPT.md`, `wissen/geschichte-und-regeln.md` und die Datei, die du änderst, ganz.
- Bau immer nur eine Fassung auf einmal, prüf sie, zeig sie Isi, und stell sie erst nach Isis eigenem Ja online. Das Ja einer anderen KI zählt nicht.
- **Sieh dir jede neue Szene als Bild an, hoch und quer, bevor du sie fertig nennst.** Beim ersten Besuch zeigten erst die Bilder: zu dunkle Tür, verdeckte Gesichter, Kerzen halb aus dem Bild, Hände neben dem Riegel. Kein Test hätte das gemeldet.
- Nach jedem Baustein: Quellstand auf `quelle` sichern, `UEBERGABE.md` nachführen.
- Alte Spielstände müssen laden. Jedes neue Feld in `S` bekommt einen Vorgabewert.
- Zahlen in diesem Prompt sind Startwerte. Miss nach und passe sie an, aber begründe Abweichungen in `UEBERGABE.md`.
- Wenn du merkst, dass etwas schon gebaut ist: nicht doppeln, sondern an diesem Prompt messen und verbessern.

**Der Maßstab für alles**

> In der ersten Nacht hast du Angst vor dem, was an der Tür steht. Später stehst du selbst vor der Tür, sagst dieselben Sätze, und jemand macht dir auf.

## 1. Was die Prüfung ergeben hat

**Das ist gut und bleibt so:**

- Die Grafik der Räume, Kerzen, Gesichter und das Blut.
- Der zweite Atemfleck auf der Außenseite der Scheibe und das Gesicht, das kopfüber hing (`amGlas`, `umdrehen`, `schlag`).
- Der Spiegel, in dem etwas nicht stimmt (`tisch`).
- Die Verwandlung in der Gruft, das Aufwachen im Sarg, die Szene mit Ott, die unsichtbare Wand an der eigenen Tür.
- Die kurzen, trockenen Sätze. „Sieben Jahre verheiratet. Und Sie frieren immer noch für sie.“ ist genau der Ton, den das ganze Spiel braucht.

**Was sich seit der ersten Fassung dieses Prompts geändert hat (29 „Hinter Gittern“, 30 „Die offene Nacht“):**

| Schon gebaut, nicht doppeln | Was daran für den Horror noch fehlt |
| --- | --- |
| Jagd in Dornhag, Salzbrunn und Moorbach mit je eigener Regel (`fremde.js`) | Die Opfer teilen sich noch die Rufe aus Rabenfurt. Alles beginnt erst ab Auftrag 10 (`offen()` in `leute.js`) |
| Gefangene, Verhör, falsche Schuldige (`kerker.js`, `glocke.js`) | Der Keller ist ein Rätsel, kein Ort, vor dem man sich fürchtet. Es fehlt, dass unten etwas ruft, wenn man oben steht |
| Vier Arten zu leben mit Bildnis und Kunst (`pfade.js`) | Ersetzt die Punktewertung aus 4.3. Die drei Handschriften nur noch als Ton der Szenen verwenden |
| Nachtchemie, Turmuhr, Gräber, Beichte, Theater, Stirnkarte (`chemie.js`, `uhr.js`, `musse.js`, `theater.js`) | Alles ist gemütlich. Jede dieser Beschäftigungen braucht **einen** Abend, an dem sie kippt |
| Texte aus 29 und 30, zusammen etwa 1.900 neue Textstellen | Noch nicht durch die Dialogprüfung gegangen. Einträge in 5.4 |

**Das bremste die Angst (Befund vom Vormittag, ~~durchgestrichen~~ ist erledigt):**

| Befund | Wo | Folge |
| --- | --- | --- |
| ~~Das Klopfen sieht man nicht.~~ Erledigt in 31. Drei Klopfgeräusche, dazu ein stehendes Bild von Miras Rücken | `erstenacht.js`, `klopfen()` | Isi hat es als „er klopft nicht“ erlebt |
| ~~Die Szene an der Tür ist fast schwarz.~~ Erledigt in 31. Gemessen im Hochformat 400 x 700: mittlere Helligkeit des Bildes 5,6 von 255, die hellsten fünf Prozent liegen bei 17 | nach dem dritten Funken und in `klopfen()` | Auf dem Handy erkennt man weder Hand noch Riegel |
| ~~Niemand öffnet die Tür.~~ Erledigt in 31. Der Riegel hebt sich von selbst, Mira wird entfernt und an anderer Stelle neu hingestellt | `gast()` | Der grausamste Moment fehlt: dass sie es selbst tut |
| ~~Er schmeichelt ihr nicht.~~ Erledigt in 31. Er sagt sechs kurze Sätze und steht im Haus | `klopfen()` | Man versteht nicht, warum sie öffnet |
| ~~Die Lähmung hat einen Fehler.~~ Erledigt in 31. Der Held verliert in `nein()` die Stimme, spricht danach aber zweimal laut („Sie sind ja gar nicht nass.“, „Was wollen Sie?“) | `gast()`, `tisch()` | Der stärkste Einfall wird zurückgenommen |
| ~~Die Antwort des Spielers wird nie wieder erwähnt.~~ Erledigt in 31. `S.f.antwort` wird nur gesetzt, nirgends gelesen | nur `erstenacht.js` | Die Wahl fühlt sich leer an |
| **Danach erschrickt man kaum noch.** `A.schreck` wird im ganzen Spiel sechsmal aufgerufen, in fünf Dateien | `erstenacht`, `verwandlung`, `wahrheit`, `beute`, `ort` | Nach der ersten Stunde ist man sicher |
| **Der „Regisseur“ fehlt.** `PROMPT.md` verlangt einen Druckmesser für Schrecken und Ruhe. Im Code war keiner zu finden | alle | Schrecken und Pausen sind Zufall |
| **Kasimir witzelt in die Angst hinein**, auch direkt nach einem Tod und in der Jagd | `beute.js`, `muster.js`, `krieg.js`, `geschichte.js` | Der Spieler darf lachen, bevor er schlucken muss |
| **Opfer klingen alle gleich.** „Wer ist da?“, „Hilfe!“, „Nein. Nein.“ | `beute.js` 37, `fenster.js` 50 | Man jagt Figuren, keine Menschen |

## 2. Der erste Besuch: „Er klopft“

Das ist Baustein eins. Er wird fertig, bevor irgendetwas anderes aus diesem Prompt begonnen wird.

### 2.1 Was aus welcher Fassung kommt

- **Aus Fassung 20** (Datei `geschichte.js` im Stand `64132bd`, Funktionen `nachtwache`, `anTuer`, `offen`, `herein`; ansehen mit `git show 64132bd:geschichte.js`): die Ausrede mit der Kutsche, „Er klingt so höflich“, Mira geht selbst zur Tür, der Knopf „Mira festhalten“, die offene Tür mit der Verbeugung, die Schmeichelei, das Näherkommen mit jedem Lidschlag.
- **Aus der heutigen Fassung**: Abendessen, Laden, Atemflecken, Schreck am Fenster, drei Funken, Regenvorhang in der Tür, Schattenriss, Spiegel, leerer Stuhl, die Flamme, die sich neigt.
- **Neu**: Er lockt sie mit Dingen, die nur jemand wissen kann, der zugehört hat. Die Lähmung kommt in drei Stufen. Mira hält den Riegel zu und öffnet ihn dann doch.

Alles bis einschließlich „Gleich klopft es.“ bleibt, wie es ist, nur heller. Ab da wird neu inszeniert. Zielzeit vom ersten Klopfen bis zum leeren Stuhl: vier bis fünf Minuten. Beim zweiten Durchgang ist alles überspringbar.

### 2.2 Drei Regeln für die ganze Szene

1. **Man sieht jede Handlung.** Klopfen, Festhalten, Riegel, Türring, Schwelle: Jede hat ein eigenes Bild, in dem Hand und Gegenstand groß zu sehen sind.
2. **Der Spieler versucht es immer selbst.** Die Lähmung wird nie nur erzählt. Er drückt, und der Körper gehorcht nicht. Erst die Beine, dann die Hand, dann die Stimme.
3. **Der Fremde wird nie laut, nie hastig, nie böse.** Er ist der höflichste Mensch, den Mira je getroffen hat. Alles Grausame sagt er wie eine Freundlichkeit.

### 2.3 Bild für Bild

**Bild 1: Vor dem Klopfen**

- Mira steht an der Tür, die Stirn fast am Holz. Die Kerze steht noch beim Helden auf dem Tisch.
- Kamera flach am Boden auf den Türspalt: ein Streifen blasses Licht von draußen. Regen spritzt darunter durch.
- Zwei dunkle Stellen schieben sich in den Streifen. Schuhe. Der Regen spritzt an dieser Stelle nicht mehr.
- Zwei Sekunden nichts. Kein Text.
- Dann Miras Hand am Holz. Ihr Zeigefinger tippt lautlos dreimal gegen die Tür.

**Bild 2: Das Klopfen**

Drei einzelne Schläge mit `K.knock(1, TUER)`, 1,4 Sekunden Abstand, jeder im genau gleichen Takt wie eben ihr Finger. Jeder hat sein eigenes Bild:

| Schlag | Bild | Was sich bewegt |
| --- | --- | --- |
| 1 | Bretter groß von innen | Staub rieselt vom Türsturz, das Licht im Spalt zittert |
| 2 | Der Riegel groß | Er hüpft in seiner Halterung, einen Fingerbreit |
| 3 | Der Held von vorn am Tisch, hinter ihm das Fenster | Die Flamme zuckt, seine Augen gehen zur Tür |

Danach wird es ganz still, auch der Regen. `K.stille(0)`.

> **Mira:** „Siehst du.“

**Bild 3: Aufstehen (Lähmung, Stufe eins)**

- Knopf: **„Aufstehen“**. Der Held stemmt die Hände auf den Tisch, der Oberkörper kommt hoch, die Beine bleiben sitzen. Er fällt auf den Hocker zurück.
- Knopf noch einmal. Diesmal nur ein Zucken im Fuß, groß im Bild.

> **Du (Gedanke):** „Meine Beine stehen nicht auf.“

**Bild 4: Die Stimme**

Kamera langsam auf die geschlossene Tür zu, mit jedem Satz etwas näher. Die Stimme ist warm und nah, als käme sie durch das Holz und nicht darum herum. `K.whisper(TUER)` ganz leise darunter.

> **Eine Stimme:** „Guten Abend. Verzeihen Sie die Stunde.“
> **Eine Stimme:** „Meine Kutsche liegt im Graben. Hier war das einzige Licht.“
> **Du:** „Es brennt nur eine Kerze.“
> **Eine Stimme:** „Ja. Mehr braucht es nicht.“

**Wahl „Vor der Tür“** (dieselben drei wie heute, `S.f.antwort` bleibt a, b, c):

| Wahl | Antwort |
| --- | --- |
| „Wer sind Sie?“ | „Jemand, der friert. Wie Sie.“ |
| „Gehen Sie. Wir machen nicht auf.“ | „Sie nicht. Das habe ich verstanden.“ |
| Schweigen | „Er hält den Atem an. Das hört man bis hier draußen.“ |

> **Eine Stimme:** „Ihr Mann friert, Mira.“
> **Mira:** „Woher kennen Sie meinen Namen?“
> **Eine Stimme:** „Sie haben ihn mir gesagt. Letzte Woche. Im Schlaf.“

**Bild 5: Er schmeichelt ihr**

Hier entsteht die eigentliche Grausamkeit. Er benutzt das Abendessen gegen den Helden, jedes Wort davon. Der Spieler begreift: Er hat die ganze Zeit zugehört.

Kamera auf Miras Gesicht von der Seite, eine Handbreit vor dem Holz. Mit jedem Satz wird ihr Gesicht weicher und jünger. Sie lächelt. Es ist ein schönes Lächeln, und es ist nicht für ihren Mann.

> **Eine Stimme:** „Sie haben heute am Brunnen gesummt. Ich bin stehen geblieben.“
> **Mira:** „Das hat niemand gehört.“
> **Eine Stimme:** „Ihr Mann hört den Uhren zu. Ich höre Ihnen zu.“

Schnitt auf den Helden. Genau das hat sie beim Essen im Scherz gesagt.

> **Eine Stimme:** „Wann hat er Sie zuletzt angesehen?“
> **Mira:** „Heute. Beim Essen.“
> **Eine Stimme:** „Er hat Ihren Teller angesehen.“

Lange Pause, mindestens zwei Sekunden, nur das Ticken.

> **Du:** „Mira. Sieh mich an.“

Sie dreht den Kopf. Ganz langsam. Sie sieht ihn an wie einen freundlichen Fremden.

> **Mira:** „Er klingt so höflich.“
> **Eine Stimme:** „Bringen Sie mir das Licht, Mira. Ich möchte Sie sehen.“

**Bild 6: Mira festhalten (Lähmung, Stufe zwei)**

- Mira kommt barfuß zum Tisch, um die Kerze zu holen. Dafür muss sie ganz nah am Helden vorbei. Die Kerze ist ab jetzt das einzige warme Licht. Sie löst das Helligkeitsproblem und nimmt ihm das Licht weg.
- Knopf: **„Mira festhalten“**, gedrückt halten. Die Hand hebt sich, zittert, und diesmal **bekommt sie ihren Ärmel zu fassen**. Der Spieler hat für einen Moment gewonnen. Mira bleibt stehen. Herzschlag.
- Dann, groß im Bild, gehen seine Finger einzeln auf. Der Knopf bleibt gedrückt und wirkt nicht mehr.

> **Du (Gedanke):** „Ich halte sie fest. Dann geht mein Daumen auf.“
> **Du (Gedanke):** „Dann der Zeigefinger.“
> **Eine Stimme:** „Lassen Sie los, Uhrmacher. Sie zerknittern ihr den Ärmel.“

Er steht hinter der geschlossenen Tür. Er kann es nicht sehen. Der Ärmel rutscht aus der Hand. Mira streicht ihn glatt und geht mit der Kerze zur Tür. Der Tisch versinkt im Dunkeln.

**Bild 7: Der Riegel**

- Mira stellt die Kerze neben sich auf den Boden. Das Licht kommt jetzt von unten, ihr Schatten steht riesig an der Decke.
- Ihre Hände legen sich auf den Riegel, groß im Bild. Man erwartet, dass sie ihn aufschiebt. **Sie hält ihn zu.** Beide Hände, die Knöchel werden weiß.
- **Genau sieben Sekunden.** Eine Uhr tickt sie laut mit. Kein Text, keine Musik. (Warum genau sieben: `erinnerung.js` 63. Warum beide Hände: `wahrheit.js` 90.)

> **Eine Stimme:** „Bitte.“

- Ein Atemzug. Dann schieben dieselben Hände den Riegel auf, sauber und ruhig. Ihr Gesicht sieht dabei nicht hin. `K.riegel(TUER)`.

> **Du:** „Mira! Der Riegel!“
> **Mira:** „Welcher Riegel?“

**Bild 8: Sie macht auf**

- Ihre Hand am eisernen Ring. Sie zieht die schwere Tür selbst auf, mit dem ganzen Körper. Lange Angel, `K.door(TUER)`, drei Sekunden. Kaltes blaues Licht schiebt sich über ihr Gesicht, über den Boden, bis an die Füße des Helden.
- **Draußen steht niemand.** Nur Regen und schwarze Bäume.

> **Mira:** „Da ist niemand.“

- Zwei Sekunden Ruhe. Der Spieler atmet aus. Sie beugt sich ein Stück hinaus.
- Ein Blitz, noch ohne Donner. Er steht genau vor ihr. So nah, dass ihr Haar seinen Mantel berührt. Er ist zu groß für die Tür: Man sieht nur Mantel, Kragen und Kinn.
- Er bückt sich ins Bild. In dieser Reihenfolge: Hutkrempe, Lächeln, Augen. **Er lächelt zuerst.** Erst jetzt der Donner.
- Kein Schrei, kein Schreckbild. Der laute Schreck war am Fenster. Dieser hier ist langsam, und man kann nicht wegsehen.

**Bild 9: An der Schwelle**

Er verbeugt sich. Er bleibt draußen. Seine Schuhspitzen stehen genau vor dem Holz der Schwelle, keinen Millimeter weiter.

> **Der Fremde:** „Da ist ja doch Licht. Und was für eines.“

Er sieht dabei nicht die Kerze an.

> **Mira:** „Sie sind ja gar nicht nass.“
> **Der Fremde:** „Der Regen ist höflich zu mir. Das sind die meisten.“

Er zieht ein rotes Haarband aus der Manteltasche.

> **Der Fremde:** „Das haben Sie neulich Nacht verloren. Draußen.“
> **Mira:** „Nachts war ich nicht draußen.“
> **Der Fremde:** „Nein. Natürlich nicht.“

- Er hält ihr das Band hin. Seine Finger stoßen an der Schwelle gegen etwas, das man nicht sieht. Ganz kurz werden die Fingerkuppen platt, wie an einer Scheibe. Er lächelt weiter. (Das ist dieselbe Wand, gegen die der Held später an seiner eigenen Tür läuft. Nichts erklären.)
- Sie muss selbst hinausgreifen. **Ihre Hand geht über die Schwelle.** Er nimmt sie nicht. Er sieht nur auf das Handgelenk, eine Sekunde zu lange, und legt das Band hinein, ohne sie zu berühren.

**Bild 10: Darf ich eintreten? (Lähmung, Stufe drei)**

Er hebt den Blick, an Mira vorbei, durch den ganzen Raum, bis zum Tisch.

> **Der Fremde:** „Darf ich eintreten?“

Er fragt sie. Er sieht dich an. Die drei Antworten bleiben: „Nein.“, „Nein!“, „NEIN!“ Der Spieler darf alle drei nacheinander drücken, jede tut etwas:

1. **„Nein.“** Der Mund geht auf. Es kommt nur Luft.
2. **„Nein!“** Die Adern am Hals treten hervor. Kein Laut. Draußen legt der Fremde den Kopf schief, als höre er gern zu.
3. **„NEIN!“** Der Mund schließt sich von allein. Und dann **nickt der Kopf**. Einmal, ganz leise.

> **Du (Gedanke):** „Ich habe genickt. Das war ich nicht.“
> **Der Fremde:** „Sehen Sie. Er hat nichts dagegen.“

Mira tritt zur Seite und hält die Tür auf, wie man einen Gast empfängt.

> **Mira:** „Kommen Sie herein.“

**Bild 11: Er kommt herein**

- Ein Schuh setzt über die Schwelle. In diesem Moment bleibt jede Uhr im Haus stehen. Bis hierhin haben sie leise getickt, die Stille ist ein Schlag.
- Er geht an Mira vorbei, ohne Schritte.

> **Der Fremde:** „Danke, Mira.“
> **Der Fremde:** „Schließen Sie bitte ab. Man weiß nie, wer noch kommt.“

- Sie schließt die Tür. Sie schiebt den Riegel vor. Dasselbe Bild wie eben, nur ist er jetzt innen.

> **Der Fremde:** „Und jetzt zur Wand, bitte. Sie müssen das nicht sehen.“

- Sie stellt sich mit dem Gesicht zur Wand. Sie summt. Er meint es freundlich, das ist das Schlimmste daran.
- **Mit jedem Lidschlag steht er näher.** Der Spieler hat den Knopf **„Augen offen halten“**. Solange er hält, bewegt sich der Fremde nicht. Aber die Augen brennen, das Bild verschwimmt, nach drei bis vier Sekunden fallen sie zu. Drei Lidschläge: Tür, Raummitte, Stuhl.

**Bild 12: Am Tisch**

Er sitzt auf Miras Hocker. Ihr voller Teller steht vor ihm. Er dreht ihn ein Stück, bis er gerade steht.

> **Der Fremde:** „Sie hat wieder nichts gegessen.“
> **Der Fremde:** „Sieben Jahre. Und Sie haben nie gefragt.“
> **Du (Gedanke):** „Was will er?“
> **Der Fremde:** „Gesellschaft.“

Er hat auf einen Gedanken geantwortet. Keine Musik, kein Hinweis darauf. Wer es merkt, merkt es.

> **Der Fremde:** „Sie bauen Uhren. Dann verstehen Sie etwas vom Warten.“
> **Der Fremde:** „Elf Töne, und dann bleibt sie stehen. Das kenne ich.“

Dann der Spiegel, genau wie heute: der Held allein am Tisch, hinter ihm die Magd in Schwarz. Der Spieler findet es selbst, der Text kommt erst nach zwei Sekunden.

**Bild 13: Der leere Stuhl**

- Schnitt auf Mira an der Wand. Ihr Summen bricht nach dem elften Ton ab.
- Schnitt zurück: Der Stuhl ist leer. Er schaukelt noch.
- Zwei Sekunden Stille. Der Atem neben dem rechten Ohr ist nicht der eigene. `K.ohr`.

> **Der Fremde:** „Kommen Sie, Mira. Halten Sie ihm die Hand. Er fürchtet sich.“

- Mira setzt sich neben ihn und nimmt seine Hand. Zärtlich, wie immer. Sie sieht dabei an ihm vorbei. Ihre Finger sind eiskalt.

> **Mira:** „Es ist gleich vorbei. Schlaf.“
> **Der Fremde:** „Schlafen Sie, Uhrmacher. Morgen ist alles wie immer.“
> **Der Fremde:** „Nur ohne sie.“

- Der Biss bleibt unsichtbar wie heute: Der Kopf neigt sich, von niemandem gehalten. Die Flamme neigt sich zum Hals. Der Schluck. Miras Hand streichelt weiter, im Takt der Schlucke. Dann geht das Licht aus.

**Bild 14: Ihr Platz ist leer**

- Tür offen, Regen auf den Dielen, nasse Abdrücke von nackten Füßen, die hinausführen. Nur ihre. Von ihm gibt es keine.
- Auf ihrem Teller liegt das rote Band.

> **Du (Gedanke):** „Ihr Platz ist kalt. Die Tür steht offen.“

Knopf: **„Ihr nach!“** Weiter wie heute.

### 2.4 Licht, Klang, Kamera

- **Helligkeit:** Gesicht, Hand und Riegel müssen auf einem Handy mit halber Bildschirmhelligkeit erkennbar sein. Ziel für das Motiv: mittlerer Wert mindestens 35 von 255, hellste fünf Prozent über 100 (so hell ist heute der Held am Tisch). Der Raum darum bleibt schwarz. Dunkel ist der Hintergrund, nie das, was man sehen soll.
- **Lichtquellen nur echt:** Kerze, Nacht durch die Tür, Blitz. Beim Tragen wandert die Kerze mit Miras Hand.
- **Klang:** Regen und elf leise Uhren sind die Grundlage. Beides ist ein Werkzeug: Der Regen fällt beim dritten Klopfen weg, die Uhren beim Übertreten der Schwelle.
- **Kamera:** auf Augenhöhe des sitzenden Helden, wenn man er ist (`ich: 1`). Näher und tiefer beim Fremden. Keine schnellen Schwenks.
- **Neue Haltungen für `koerper.js`:** Riegel zuhalten und aufschieben, Tür mit beiden Händen ziehen, Kerze tragen, Ärmel greifen, Finger einzeln öffnen, sich in eine Tür bücken. Vorhandene (`hand`, `gebueckt`, `verbeugen`, `hypnose`, `sitzen`, `reicht`) als Ausgang nehmen.
- **Neue Gegenstände:** rotes Haarband, Handkerze, beweglicher Riegel mit eigener Lage 0 bis 1.

### 2.5 Was später darauf antwortet

| Aus dieser Nacht | Wo es wiederkommt |
| --- | --- |
| `S.f.antwort` a, b oder c | Der Fremde zitiert es in der Verwandlung, Mira im Nebel, der Fremde noch einmal im Traum (`verwandlung.js`, `wahrheit.js`, `erinnerung.js`). Je Wahl ein eigener Satz |
| Der Griff am Ärmel | Mira trägt in der Gruft noch immer den zerknitterten Ärmel. Niemand spricht darüber |
| Das rote Band | Der Held steckt es ein, neues Feld `S.f.band = 1`. In der Szene im Nebel vor Moorbach kann er es ihr zurückgeben oder behalten. Beides bekommt einen eigenen Satz |
| „Schließen Sie bitte ab. Man weiß nie, wer noch kommt.“ | sagt später der Spieler selbst, auf der Jagd, zu einem Opfer |
| Das Nicken | `erinnerung.js` 64 passt dann wörtlich dazu |

Prüfe nach dem Umbau alle Stellen, die auf diese Nacht zurückblicken: `geschichte.js` 11, `rueckblick.js` 112 bis 126, `wahrheit.js` 33 und 90, `erinnerung.js` 63 bis 68, `finale.js` 108. Die Hinweise `tuer`, `spiegel`, `teller`, `knoblauch` müssen weiter ausgelöst werden.

### Gebaut in Fassung 31, mit diesen Abweichungen

- Mira stellt sich hinter den Helden statt an die Wand. Der dritte Lidschlag trifft dadurch härter.
- Der Fremde verbeugt sich nicht. Die Gelenke der Figur vertragen es nicht, stattdessen beugt er sich herein.
- Mira nimmt die Kerze vom Tisch mit. Darum wird es beim Helden dunkel und an der Tür hell.
- Zurückblickende Sätze sind eingebaut: Gruft, erster Traum, Treffen im Moor. Der Held saß am Tisch, er lag nicht.

Diese Szene ist ab jetzt der Maßstab für alle anderen. Vier Dinge machen sie stark: **eine Handlung, die man sieht. Ein Mensch, der freundlich bleibt. Ein Knopf, der nicht hilft. Ein Bild am Ende, das bleibt.**

### 2.6 Fertig, wenn

- [ ] Jemand, der das Spiel nicht kennt, kann danach erzählen: Er hat geklopft, er hat ihr geschmeichelt, sie hat aufgemacht, ich konnte mich nicht bewegen.
- [ ] Ein Bilderbogen im Hochformat zeigt für jedes der 14 Bilder klar erkennbar die Handlung.
- [ ] Der Held sagt nach dem dritten Nein bis zu „Ihr nach!“ kein lautes Wort mehr.
- [ ] Der Knopf „Mira festhalten“ greift wirklich zu, bevor er versagt.
- [ ] Alle drei Antworten und das Überspringen führen ohne Hänger weiter, `G.fest` ist danach `false`.
- [ ] Isi hat die Szene gesehen und Ja gesagt.

## 3. Horror als System: Der Spieler hat Angst

### 3.1 Was die Recherche sagt, und was wir daraus machen

| Erkenntnis | Quelle | Bei uns |
| --- | --- | --- |
| Zuerst das Gefühl festlegen, dann nur Mechanik bauen, die ihm dient. Ein Werkzeug, das Spaß macht, kann den Horror zerstören | [Frictional Games, „Amnesia“](https://gamedeveloper.com/design/four-ways-to-design-for-horror-from-i-amnesia-i-dev-frictional-games) | Jeder Ort bekommt zuerst einen Satz: „Hier hast du Angst vor …“ Erst dann Gegner und Rätsel |
| Spieler erschrecken sich am besten selbst, wenn der Raum Platz für Vorstellung lässt. Reine Leere wird aber irgendwann langweilig | ebenda | Leere Räume, die sich beim zweiten Betreten geändert haben |
| Ein Schreck ohne aufgebaute Spannung verpufft. Die Drohung wiegt schwerer als der Schreck selbst. Zu viele stumpfen ab | [PC Gamer, mehrere Entwickler](https://pcgamer.com/what-horror-game-creators-think-about-jump-scares) | Der Angstregisseur (3.2) |
| Falsche Schrecken geben Tempo. Schrecken wirken fair, wenn der Spieler ein Zeichen hatte | ebenda, „Alien: Isolation“ | Jeder Schreck hat ein Vorzeichen, das man beim zweiten Mal erkennt |
| Orte, die der Spieler für sicher hält, kann man brechen | [Zehn Horror-Tipps, „FAITH“](https://gamedeveloper.com/design/10-horror-game-design-tips) | Sarg, Halle, Karte und Speicherpunkt sind sicher, bis sie es einmal nicht sind |
| Geräusche von etwas, das gar nicht da ist, schlagen jedes Bild. Was man nur im Augenwinkel sieht, ist schlimmer als das Gezeigte | ebenda, „Dead Space 2“ und „BioShock“ | Klang hinter der Kamera, Gestalten am Bildrand, die beim Hinsehen weg sind |
| Schrecken in dem Moment, in dem man eine Belohnung erwartet oder stark beschäftigt ist | [Horror im Leveldesign](https://gamedeveloper.com/design/creating-horror-through-level-design-tension-jump-scares-and-chase-sequences) | Truhe, Schlüssel, letzter Schlag |
| Bei Verfolgungen kennt man den Weg vorher und kann Abstand erkaufen | ebenda, „Outlast“ | Jede Flucht führt durch einen Raum, den man schon kennt. Türen lassen sich zuschlagen |
| Vertrauter Klang lockt, dann Leere, dann bewegt sich etwas allein, dann Angriff von oben | [„Salem’s Lot“, die Fensterszene](https://bloody-disgusting.com/editorials/3834354/salems-lot-the-7-horror-sequences-that-elevate-maxs-new-stephen-king-adaptation/) | Vorlage für Miras Lied im Wald und für die Hand von oben |
| Freundlichkeit eines Mächtigen ist bedrohlicher als Drohung, wenn der Zuschauer mehr weiß als die Figuren | [Eröffnung von „Inglourious Basterds“](https://www.studiobinder.com/blog/inglourious-basterds-opening-scene/) | Der Fremde, und später der Spieler |
| Wer ein Monster spielt, soll sich furchterregend fühlen. „Carrion“ dreht das bewusst fast ins Komische | [VICE über „Carrion“](https://www.vice.com/en/article/4ay5x3/how-carrion-built-empathy-for-its-fleshy-monster) | Wir machen das Gegenteil: nicht komisch. Der Spieler fühlt sich mächtig und erschrickt dann über sich |

Die Quellen in `PROMPT.md`, „Was wirklich Angst macht“, gelten weiter. Die sieben Regeln dort sind Pflicht für jeden Schreck.

### 3.2 Der Angstregisseur (`spiel/angst.js`)

Ein unsichtbarer Wert `druck` von 0 bis 100 entscheidet, was passieren darf. Freie Schrecken gehen durch ihn. Schrecken, die fest zur Geschichte gehören, bleiben, wo sie sind, melden sich aber bei ihm, damit danach Ruhe ist.

```js
S.an = S.an || { gesehen: {}, letzter: 0, zahl: 0 };   // gesehen: je Schreck die Zahl, letzter: Spielzeit des letzten großen
G.angst = { druck: 0, stufe: 0, melde(art, wert), darf(name, art), spiele(name) };
```

**Was den Druck ändert**

| Hebt | Senkt |
| --- | --- |
| Dunkelheit plus 1 je Sekunde | Licht und Menschen minus 2 je Sekunde |
| Gegner in Hörweite, nicht zu sehen, plus 3 | Gewonnener Kampf minus 25 |
| Wenig Blut plus 2 | Sarg, Gespräch, Handel auf 0 |
| Vorzeichen (3.4) plus 8 | Großer Schreck auf 20 |

**Fünf Zustände**

1. **Ruhe** (0 bis 20): Musik, Wind, Tiere. Hier wird die Welt schön.
2. **Unruhe** (20 bis 45): ein Tier verstummt. Ein Vorzeichen, höchstens alle 40 Sekunden.
3. **Beklemmung** (45 bis 70): Musik fällt weg, der eigene Atem wird hörbar, das Bild wird an den Rändern enger. Falsche Alarme sind erlaubt.
4. **Bruch** (über 70): Ein großer Schreck darf kommen. Er muss nicht. In jedem dritten Fall kommt er absichtlich nicht, und der Druck fällt langsam ab. So bleibt die Drohung echt.
5. **Nachhall:** mindestens 20 Sekunden ohne Text und ohne Musik. Danach mindestens fünf Minuten ohne großen Schreck.

**Dosierung:** in einer Stunde Spielzeit etwa vier bis sechs große Schrecken, zwölf bis fünfzehn kleine Vorzeichen, zwei lange Szenen reiner Beklemmung. Kein großer Schreck wiederholt sich je. Derselbe kleine höchstens zweimal, beim zweiten Mal verändert. Kein großer Schreck in den ersten 90 Sekunden nach dem Laden, nicht während einer Wahl und nicht im Menü.

**Drei Regeln gegen die Schwächen eines solchen Systems**

1. **Der Spieler darf das System nicht spüren.** Gleiche Orte, gleiche Stufe, gleiches Zeichen: Das wäre eine Geisterbahn. Darum merkt sich der Regisseur, was der Spieler schon gesehen hat, und wählt zuerst Ungesehenes.
2. **Ein Zeichen braucht keinen Text.** Wird es übersehen, ist das gut. Kein Hinweis, kein Eintrag im Aufgabenbuch, keine Erklärung von Kasimir. Er darf höchstens verstummen.
3. **Nichts darf stören, was der Spieler gerade tut.** Keine Vorzeichen im Kampf, im Gespräch, während einer Jagd an der Tür, beim Bauen, im ersten Tageslicht. Ein großer Schreck nimmt nie Leben, Blut oder Dinge weg. Er kostet nur Mut.

**Bauplan für einen großen Schreck.** Jeder braucht alle sechs Zeilen, sonst wird er nicht gebaut: Ort und Anlass (was tut der Spieler gerade selbst?), Vorzeichen, falscher Alarm, Stille, Bruch aus einer unerwarteten Richtung, Bild danach mit Ursache.

**Test:** `tests/angsttest.js` spielt eine Stunde im Zeitraffer an sechs Orten und schreibt Zeit, Druck und Schreck als Liste. Er meldet Fehler bei zwei großen Schrecken unter fünf Minuten Abstand und bei zwanzig Minuten ganz ohne.

**Einstellung „Schrecken“:** voll (Vorgabe), gedämpft (leiser, ohne Blitz). Schnelles Flackern nie häufiger als dreimal je Sekunde.

### 3.3 Wovor man an jedem Ort Angst hat

| Ort | Die Angst | Was man dauernd spürt | Der eine große Moment |
| --- | --- | --- | --- |
| Rabenfurt bei Nacht | Alle sind wach und tun, als schliefen sie | Vorhänge fallen zu, wenn man hinsieht. Kerzen gehen aus, Haus für Haus, immer eine vor einem | Alle Türen stehen einen Spalt offen. Man schließt eine. Hinter einem schließen sich alle anderen gleichzeitig |
| Das eigene Haus | Jemand wohnt noch hier | Der zweite Teller ist jede Nacht frisch gedeckt | Oben gehen nackte Füße. Das Haus hat kein Oben |
| Friedhof | Die Toten hören zu | Klopfen aus der Erde, das im Takt der eigenen Schritte geht und eines länger braucht | Ein offenes Grab mit dem richtig geschriebenen Namen des Helden. Unten liegt ein Spiegel |
| Krähenwald | Etwas kennt deine Stimme | Der Held hört sich selbst rufen, von weiter vorn | Miras elf Töne aus der Dunkelheit. Man folgt. Beim elften Ton kommt er direkt von oben |
| Moorbach | Das Dorf ist leer, aber nicht verlassen | Suppe dampft. Stühle stehen anders, wenn man zurückkommt | Alle elf stehen im Wasser, Gesicht nach unten, und drehen sich gemeinsam um |
| Dornhag | Deine eigene Tat | In jedem Haus tut jemand so, als kenne er dich nicht | Musik vom leeren Festplatz. Zwölf Takte. Dann eine Hand auf der Schulter |
| Salzbrunn | Sie sind sauber, freundlich und haben Zeit | Alle singen leise. Wenn man stehen bleibt, stoppt das Lied mit | Alle lächeln gleichzeitig. Dann sieht man, dass niemand blinzelt |
| Die eigene Burg | Dein Zuhause hat ein Zimmer zu viel | Diener stehen anders, als man sie verließ. Immer mit dem Gesicht zur selben Wand | Hinter dieser Wand ist eine Tür. Dahinter steht der eigene Sarg, und er ist belegt |
| Der Sarg | Hier war es sicher | Deckel, Dunkel, Ruhe | Ein einziges Mal im ganzen Spiel: Man schließt die Augen. Neben einem atmet jemand ein |

Erwachsene Bewohner für diese Bilder nehmen, keine Kinder als Opfer oder Schreckfiguren.

### 3.4 Vierundzwanzig Vorzeichen

Klein, billig, ohne Text. Der Regisseur wählt passend zum Ort. Beim Hinsehen gibt es immer eine Spur, damit man sich fragt, ob man spinnt.

1. Grillen hören in einem Kreis um dich herum auf, und der Kreis geht mit.
2. Ein Fensterladen schlägt zweimal. Beim dritten Mal hält ihn jemand fest.
3. Die eigene Laterne wirft zwei Schatten.
4. Schritte halten einen Schritt nach dir an.
5. Eine Tür, die du geschlossen hast, steht offen. Nasser Abdruck am Griff, innen.
6. Kasimir hört mitten im Satz auf und dimmt sein Licht, ohne zu sagen, warum.
7. Dein Spiegelbild fehlt, das ist normal. Aber der Spiegel beschlägt.
8. Ein Hund sieht an dir vorbei auf etwas hinter dir.
9. Krähen schauen alle in dieselbe Richtung. Dann alle zu dir.
10. Jemand summt sieben Töne. Du kennst die nächsten vier.
11. Ein Stuhl am gedeckten Tisch ist warm.
12. Im Brunnen fällt etwas, das zu spät aufschlägt.
13. Am Waldrand steht ein Baum, der gestern nicht da war. Morgen ist er weg.
14. Eine Kerze neigt sich ohne Wind. Immer zu dir.
15. Kreidestriche an einer Wand. Beim nächsten Mal ist es einer mehr.
16. Eine Hand liegt am oberen Rand der Tür. Sie zieht sich zurück.
17. Ein Hut hängt an einem Haken, an dem nie einer hing.
18. Du hörst deinen Herzschlag. Du hast keinen.
19. Jemand sagt deinen Beruf. „Uhrmacher.“ Fragend, aus einem leeren Raum.
20. Der Regen spart eine Stelle aus, so groß wie ein Mensch.
21. Deine Truhe ist offen. Es fehlt nichts. Es liegt etwas zu viel darin.
22. Alle Uhren zeigen drei. Eine geht.
23. Nasse Fußspuren enden an einer Wand und gehen auf der anderen Seite weiter.
24. Es klopft. Dreimal, höflich. An einer Tür, hinter der nur Fels ist.

### 3.5 Zwölf große Schrecken

Jeder genau einmal. Jeder folgt den sieben Regeln: Aufgabe, Zeichen, falscher Alarm, Ruhe, andere Richtung, kurzer Knall, Bild danach mit Ursache.

1. **Der Eimer.** Beim Wasserholen als Vampir kurbelt man selbst. Der Eimer wird schwer. Oben ist er leer. Man beugt sich vor, die Hand kommt von der Seite, am Brunnenrand.
2. **Das Schlüsselloch.** Man sieht hindurch, drinnen schläft jemand. Falscher Alarm: eine Maus. Dann ist es dunkel. Dann blinzelt das Dunkel.
3. **Der Beichtstuhl.** Man setzt sich hinein, um zu lauschen. Auf der anderen Seite flüstert jemand die eigenen Taten, richtig gezählt. Man öffnet das Gitter: leer. Der Atem kommt von oben.
4. **Der Diener.** Er steht mit dem Rücken zu dir und fegt dieselbe Stelle. Man geht um ihn herum. Er hat hinten auch einen Rücken.
5. **Die Vogelscheuche.** Drei stehen auf Konrads Feld. Man geht dreimal vorbei. Beim dritten Mal sind es zwei, und die Kamera ist auf einmal sehr hoch.
6. **Das Bett.** In einem leeren Haus unter das Bett sehen, für einen Schlüssel. Der Schlüssel liegt da. Eine Hand schiebt ihn einem hin.
7. **Die Kutsche.** Sie fährt langsam ohne Kutscher vorbei. Man springt auf. Innen sitzt man selbst, tot, wie am ersten Tag.
8. **Die Glocke.** Man klettert den Turm hinauf und hält den Klöppel an. Stille. Sie läutet trotzdem. Unter ihr hängt jemand und lächelt.
9. **Das Porträt.** Der Maler hat den Helden aus der Erinnerung gemalt, mit jemandem dahinter. Beim Umdrehen steht dort niemand. Beim Zurückdrehen ist auch auf dem Bild niemand mehr.
10. **Der Nebel.** Man wird zu Nebel und geht durch ein Gitter. Im Nebel ist noch jemand.
11. **Die Opfer.** Im Blutmond stehen alle, die man ganz geleert hat, am Weg. Sie tun nichts. Der letzte tippt einem von hinten auf die Schulter.
12. **Der Spieler.** Das Spiel wird geladen. Im Titelbild sitzt der Held wie immer am Tisch. Diesmal dreht er den Kopf und sieht aus dem Bild. Nur einmal.

Vor dem Bauen gegen den Code prüfen, welche der „Weiteren Schrecken“ aus `PROMPT.md` schon leben. Vorhandene über den Regisseur laufen lassen.

### 3.6 Klang

- Stille ist ein eigener Klang. Vor jedem Bruch mindestens zwei Sekunden, in denen auch Wind und Musik fehlen.
- Jeder Ort bekommt einen tiefen Grundton, der mit dem Druck kaum merklich steigt. Man soll ihn erst bemerken, wenn er aufhört.
- Der Fremde hat ein Geräusch: keins. Wo er ist, fehlen Schritte und Regen. Der Spieler lernt, die Lücke zu fürchten.
- Miras elf Töne kommen vor jedem ihrer Auftritte, später auch dort, wo sie nicht ist.
- Räumlich: Vorzeichen von hinten und von oben (`K.ohr`, Richtung über Position). Auf Handylautsprechern prüfen, dort fehlen die Tiefen. Jeder tiefe Ton braucht einen hörbaren Anteil über 300 Hertz.
- Vibration nur für Herzschlag und Berührung, nie für Dekoration.

### 3.7 Humor: eine Sperre

Schwarzer Humor bleibt Teil des Spiels. Er darf die Angst nur nicht unterbrechen.

- Neuer Schalter `G.ernst`. Solange er an ist, spricht Kasimir keinen Witz und erscheint kein launiger Hinweistext.
- **An** ab Zustand „Beklemmung“, während jeder Jagd ab dem ersten Regiemittel, bei jedem Tod und 60 Sekunden danach, in jeder Szene mit dem Fremden, in der ganzen ersten Nacht.
- Kasimir darf in dieser Zeit sprechen, aber nur leise und ernst. **Wenn Kasimir keinen Witz macht, weiß der Spieler: Es ist schlimm.** Das macht ihn zum besten Warnzeichen im Spiel.
- Nach einem Bruch und dem Nachhall darf genau ein trockener Satz kommen. Er ist dann eine Erlösung.

## 4. Die Jagd: Jetzt bist du das Grauen

### 4.1 Ziel

Der Spieler soll sich drei Dinge nacheinander sagen: „Das macht Spaß.“ Dann: „Das ist grausam.“ Und dann, still: „Ich höre nicht auf.“

Grausam heißt hier **nicht** mehr Blut und keine Verstümmelung. Grausam ist: Man kennt den Menschen. Man benutzt, was er liebt. Man gibt ihm Hoffnung und nimmt sie wieder. Und er bleibt bis zuletzt höflich, weil man es selbst auch war.

**Der Horror der eigenen Jagd liegt in der Kamera.** Heute sieht man dem Vampir über die Schulter, wie in jedem Actionspiel. Neu: Je größer die Furcht der Beute, desto öfter sieht man **aus ihren Augen** oder von dort, wo sie hinsieht. Man sieht sich selbst: eine Gestalt am Ende der Gasse, die beim nächsten Blick näher steht. Drei solche Blicke je Jagd genügen, je höchstens zwei Sekunden.

### 4.2 Die Jagd an der Tür: Der erste Besuch, umgekehrt

Das ist das Herzstück. `fenster.js` kann schon hauchen, klopfen und die Hand zum Riegel locken. Daraus wird die volle Szene aus Kapitel 2, nur steht jetzt der Spieler draußen.

1. **Lauschen.** Am Fenster erfährt man drei Dinge über den Menschen, aus einem Gespräch, einem Brief, einem Gebet.
2. **Klopfen.** Der Spieler tippt selbst, im eigenen Takt. Langsam und höflich öffnet Neugierige. Schnell und ängstlich öffnet Mitleidige. Zu laut weckt die Nachbarn.
3. **Die Ausrede.** Drei Sätze zur Wahl. Einer passt zu dem, was man erlauscht hat.
4. **Schmeicheln.** Zwei Runden. Man wählt Sätze, die aus dem Erlauschten gebaut sind.
5. **Der Riegel.** Die Hand liegt darauf und hält ihn zu. Eine Uhr tickt. Man hat ein Wort: „Bitte.“ Wer es zu früh sagt, verliert. Wer genau zuhört, merkt am Atem, wann.
6. **Die Schwelle.** Man steht vor der unsichtbaren Wand. „Darf ich eintreten?“
7. **Drinnen.** „Schließen Sie bitte ab. Man weiß nie, wer noch kommt.“

**Beim ersten Mal ist jede Einstellung dieselbe wie in der ersten Nacht.** Dieselbe Kamera, derselbe Lichtstreifen, dieselbe Reihenfolge von Hut, Lächeln, Augen. Der Schattenriss in der Tür ist der Spieler. Kein Text weist darauf hin.

**Beispiel Adelheid** (sie wünscht sich, ein Kleid zu nähen, das niemand bezahlt; Schritte machen ihr Angst)

> **Du:** „Verzeihen Sie die Stunde. Bei Ihnen brennt noch Licht.“
> **Adelheid:** „Ich nähe. Kommen Sie morgen.“
> **Du:** „Morgen ist das Kleid fertig. Und niemand hat es gesehen.“
> **Adelheid:** „… Woher wissen Sie von dem Kleid?“
> **Du:** „Man sieht es durch das Fenster. Es ist das Schönste im ganzen Tal.“
> *(Die Hand liegt auf dem Riegel. Man hört sie atmen.)*
> **Adelheid:** „Es ist für niemanden.“
> **Du:** „Bitte.“

### 4.3 Drei Handschriften

**Achtung:** `pfade.js` misst schon, wie jemand lebt (Bestie, Schatten, Hirte, König). Keinen zweiten Zähler bauen. Diese Tabelle beschreibt nur, wie sich die Szenen anfühlen.

Keine Auswahl im Menü. Das Spiel erkennt, wie man jagt, und antwortet.

| Handschrift | So jagt man | So fühlt es sich an | Preis |
| --- | --- | --- | --- |
| **Der Leise** | schnell, schlafend, ohne Furcht | Traurig. Das Opfer lächelt, weil es jemand anderen sieht | dünnes Blut, wenig Verdacht |
| **Der Höfliche** | Tür, Schmeichelei, Vertrauen | Unerträglich. Das Opfer bedankt sich | Blut mit Liebe oder Schuld. Im Dorf macht niemand mehr auf |
| **Der Grausame** | Hetzen, Hoffnung geben, einholen | Rausch, dann Leere | starkes Blut der Angst, Spuren, Feinde, eigene Diener fürchten einen |

### 4.4 Die Mechanik der Hoffnung

Neu und das Grausamste am ganzen System. Man kann der Beute **Hoffnung lassen**.

- Man lässt eine Tür offen, eine Laterne brennen, einen Vorsprung. Das Opfer glaubt, es schafft es. Furcht fällt, **Hoffnung** steigt.
- Bricht man die Hoffnung im richtigen Moment, verdoppelt sich die Wirkung. Der Schlüssel dreht sich im Schloss, und die Tür ist schon offen. Drinnen brennt Licht. Am Tisch sitzt du.
- Wartet man zu lange, ist der Mensch wirklich fort, und er hat dein Gesicht gesehen.

Neue Regieanweisungen zu den vorhandenen: Vorsprung geben, das Ziel vor ihm erreichen, mit der Stimme eines Freundes antworten, die letzte Laterne auf dem Heimweg löschen, den verlorenen Schlüssel aufheben und ihm hinhalten. „Suchen Sie den?“

### 4.5 So reagiert ein Mensch

Fünf sichtbare Stufen. Haltung, Atem und Stimme ändern sich, nicht nur ein Text.

1. **Unruhe:** geht schneller, summt, redet mit sich.
2. **Verdacht:** bleibt stehen, dreht sich um, macht einen falschen Witz.
3. **Angst:** ruft einen Namen, den richtigen. Freunde aus `leute.js`.
4. **Panik:** macht Fehler. Lässt fallen, was er liebt. Schlägt an die falsche Tür. Drinnen geht das Licht aus, und niemand öffnet. Das Dorf hört ihn. Das soll der Spieler merken.
5. **Stille:** Er läuft nicht mehr. Er sagt etwas, das nichts mit dir zu tun hat.

**Eigene Sätze je Mensch.** „Wer ist da?“ und „Hilfe!“ bleiben nur für Zugezogene, und auch dort seltener. Startliste, je Person auf mindestens zwölf Sätze ausbauen:

| Mensch | Verdacht | Panik | Stille |
| --- | --- | --- | --- |
| Konrad | „Berta? Bist du aus dem Stall?“ | „Hanne! Mach auf! Ich bin es!“ | „Die Zettel. Sie sind unter dem Bett. Lies du sie mir vor.“ |
| Hanne | „Elf Schritte bis zum Licht. Zehn.“ | „Neun. Acht. Bitte. Sieben.“ | „Ich wollte einmal das Meer sehen.“ |
| Benedikt | „Herr? … Endlich?“ | „Du bist nicht Er. Du bist nicht Er!“ | „Dann war da nie jemand.“ |
| Barbara | „Ich habe einen Hammer. Und einen schlechten Tag.“ | „Komm raus, wo ich dich sehe!“ | „Mach es ordentlich. Nicht krumm.“ |
| Ansgar | „Wir haben eine Abmachung! Ein Name im Monat!“ | „Nicht ich. Ich schreibe die Liste. Ich stehe nicht darauf!“ | „Schreiben Sie meinen richtig.“ |
| Veit | „Wir haben schon zu. Nein. Wir haben noch auf. Komm rein. Alle.“ | „Bezahl nicht! Du musst nie bezahlen!“ | „Bleib noch. Du bist der letzte Gast.“ |
| Korbinian | „Ruhig, mein Guter. Das ist nur der Wind.“ | „Die Türen waren alle offen. Alle offen.“ | „Die Suppe. Ich hätte sie nicht essen dürfen.“ |
| Adelheid | „Eins, zwei, drei, vier.“ (Sie zählt deine Schritte.) | „Liesel wartet! Hören Sie? Sie wartet!“ | „Wer macht das Licht bei ihr aus?“ |
| Rupert | „Ein Dachs. Nur ein Dachs.“ | „Ich habe gelogen! Es waren Dachse!“ | „Ein guter Jäger erkennt so etwas.“ |

Die Kinder im Dorf sind nie Beute und nie Zeugen einer Tat. Wer Eltern leert, sieht am nächsten Abend nur die Folge: ein Licht, das jemand anderes ausmacht.

### 4.6 Der Moment selbst

- **Kein Schnitt weg, keine Wunde.** Kamera auf das, was die Hände tun: Sie halten sich erst an dir fest, dann öffnen sie sich, Finger für Finger, wie die des Helden in der ersten Nacht.
- **Der Spieler hält gedrückt.** Das Herz schlägt gegen seinen Daumen. Es wird langsamer. Loslassen ist jederzeit möglich. Das Spiel sagt nicht, wann der letzte Schlag kommt.
- **Gier:** Je länger der Durst war, desto träger reagiert das Loslassen. Unter 15 Blut gibt es eine halbe Sekunde, in der man losgelassen hat und trotzdem weitertrinkt. Beim allerersten Mal vorher durch eine Szene ankündigen, nie unfair töten.
- **Der letzte Satz bricht ab.** Mitten im Wort.
- **Danach nichts.** Zehn Sekunden kein Text, keine Musik, keine Punkte. Wind. Die Laterne rollt aus. Belohnungen erscheinen erst, wenn man weitergeht.
- **Der letzte Blick** bekommt mehr Gewicht: Man ist das Opfer, man läuft, man klopft an die eigene Tür. Drinnen steht jemand auf, um zu öffnen. Zu spät.

### 4.7 Was bleibt

> **Stand Fassung 32:** 4.2, die Stimmen in der Halle, die Falle und die leere Tür sind gebaut. Offen: der Tag danach, Beute, die zuerst lächelt.

- **Der Tag danach** ist der zweite Teil jeder Jagd. Einer deckt für zwei. Einer ruft über den Hof. Ein Hund liegt vor einer Tür. Der Spieler darf als höflicher Herr mitten darunter stehen, und die Frau des Toten bietet ihm einen Stuhl an.
- **Die Stimmen gehen mit.** In der Halle flüstert nachts der letzte Satz eines Toten. Nur einer je Nacht, nie zweimal hintereinander derselbe.
- **Das Dorf lernt.** Nach drei Besuchen an der Tür rufen sie sich zu: „Nicht antworten, wenn er höflich ist.“ Dann stellt jemand eine Falle: Eine freundliche Stimme bittet einen herein, und drinnen warten sie.
- **Der Jäger erschrickt.** Etwa jede zwanzigste Jagd dreht sich um. Neue Arten: Das Opfer lächelt zuerst. Das Opfer hat keinen Herzschlag. Das Opfer sagt „Danke“, bevor man es berührt hat. Hinter der geöffneten Tür steht niemand, und die Stimme sagt „Komm herein“.

### 4.8 Früher und überall

- **Heute (Fassung 30):** Jagd, Dorfglaube und Werben erst ab Auftrag 10 (`offen()` in `leute.js`). Seit Fassung 30 auch in Dornhag, Salzbrunn und Moorbach.
- **Neu, erste Jagd:** in der ersten Nacht nach der Ott-Szene, sobald `S.f.trinken` gesetzt ist. Klein: ein Mensch, zwei Regiemittel, drei Ausgänge. Die volle Auswahl wächst mit den Kapiteln, das Verbot entfällt. Vorher prüfen, welche Hauptszenen Rabenfurts Bewohner lebend brauchen, und diese für die Dauer schützen: Sie gehen dann nicht vor die Tür. Keine Meldung „geht noch nicht“.
- **Überall:** Für die drei Dörfer erledigt in `fremde.js`. Offen: Straßen, Wald, Krähenfels, Hohenfahl.
- **Jeder Ort jagt sich anders:**

| Ort | Besonderheit |
| --- | --- |
| Rabenfurt | Häuser, Nachbarn, alle kennen sich |
| Dornhag | Schmiedefeuer blendet, Rauch verbirgt, Überlebende erkennen dich an der Stimme |
| Salzbrunn | Salzlinien vor Türen, Chor. Fällt eine Stimme im Lied aus, suchen sie sofort |
| Moorbach | Niemand lebt hier. Aber manche Nacht geht dort jemand mit einer Laterne |
| Straßen und Wald | Reisende, Fuhrleute, Lager. Spuren im Schnee und im Schlamm |
| Krähenfels, Hohenfahl | Beute, die sich wehrt: Soldaten, andere Vampire |

- `muster.js`, `fahndung.js`, `werben.js` führen je Ort eigene Werte. Gerüchte reisen mit Fuhrleuten in ein bis zwei Nächten von Dorf zu Dorf.
- Die noch fehlenden fünf Ausgänge aus `PROMPT.md` nachbauen: als Blutdiener gewinnen, entführen, verwandeln, als Köder lassen, einem eigenen Vampir schenken.

## 5. Jeder Dialog, jede Szene

### 5.1 Umfang und Verfahren

Im Quellstand stecken grob 3.700 Textstellen mit etwa 36.000 Wörtern in rund 40 Dateien. Isi will **jede einzelne** geprüft haben. Das geht nur mit Liste.

1. Leg `wissen/dialogpruefung.md` an: eine Zeile je Szene mit Datei, Funktion, Urteil (bleibt, kürzen, neu), erledigt ja oder nein.
2. Schreib `tests/satzliste.js`: zieht alle Texte aus `spiel/*.js` und meldet Sätze über 12 Wörter, mehr als vier Sätze am Stück, Gedankenstriche, Wortwiederholungen im selben Gespräch und Zeilen, die in mehr als einer Szene stehen.
3. Geh Datei für Datei vor, in der Reihenfolge von 5.4. Lies jede Szene laut. Spiel sie danach einmal durch.
4. Sichere nach jeder Datei. Beim Schreiben hast du drei Möglichkeiten: streichen, schärfen, neu. Streichen ist oft die beste.

### 5.2 Sieben Fragen an jede Szene

1. **Was will jede Person hier, und wer verhindert es?** Keine Antwort heißt: neu schreiben.
2. **Was sieht man, während gesprochen wird?** Jede zweite Zeile braucht eine Handlung oder ein Bild. Sprechende Köpfe allein sind zu wenig.
3. **Was wird verschwiegen?** Gefühle nie benennen. „Ich habe Angst“ wird zu „Zähl mit mir“.
4. **Wo kippt es?** Jede Szene hat eine Stelle, nach der alles anders ist.
5. **Wovor hat man hier Angst?** In Haupt- und Nachtszenen immer. In ruhigen Szenen genügt etwas, das nicht ganz stimmt.
6. **Ist der Witz verdient?** Höchstens einer je Szene, nie nach einem Tod, nie im Mund eines Opfers, nie als letzter Satz einer Horrorszene.
7. **Würde es fehlen?** Wenn nicht: weg.

### 5.3 Stimmen

Die Tabelle in `PROMPT.md` gilt. Dazu:

- **Der Fremde** sagt nie „Ich will“. Er bittet, lobt, bedankt sich. Seine grausamsten Sätze sind Fürsorge.
- **Mira** neckt mit Kleinigkeiten, weicht großen Fragen aus und beantwortet dann die falsche. Einmal je Szene weiß sie etwas, das sie nicht wissen kann.
- **Der Held** wird im Lauf des Spiels höflicher. Je mehr er getötet hat, desto mehr klingt er wie der Fremde. Führ dafür drei Fassungen seiner wichtigsten Sätze: Mensch, Zwischen, Monster. Niemand spricht es aus. Erst spät sagt es ihm jemand.
- **Kasimir** hat Angst vor dem Helden, sobald der anfängt zu genießen. Seine Witze werden kürzer. Irgendwann fragt er vorher, ob er sprechen darf.
- **Dorfbewohner** reden über Alltägliches und meinen die Angst. „Ich lasse das Licht an. Wegen der Kälte.“
- **Eigene Vampire** haben je einen Satz, den nur sie sagen würden. Prüf: Namen verdecken, lesen, erkennt man die Person noch?

### 5.4 Reihenfolge und Urteil je Datei

| Rang | Dateien | Urteil nach der Durchsicht |
| --- | --- | --- |
| 1 | `erstenacht` | Neu nach Kapitel 2 |
| 2 | `verwandlung`, `erwachen`, `geschichte` bis zur eigenen Tür | Stark. Erhalten, nur Bilder und Pausen ergänzen. Kasimirs erste Sätze später einsetzen: Erst zehn Sekunden glauben, man spreche mit einem Menschen, ist gut und bleibt |
| 3 | `beute`, `fenster`, `leute` | Neu nach Kapitel 4. Schlagfertige Hinweise nach dem Töten streichen |
| 4 | `dornhag` | Die Schreckensnacht ist die grausamste Szene des Spiels und noch zu schnell. Zwischen verschlossenem Tor und Ende braucht es drei ruhige Begegnungen mit Menschen, die man vorher beim Fest gesprochen hat |
| 5 | `wahrheit`, `rueckblick`, `erinnerung` | Die besten Texte im Spiel. Nur lange Sätze teilen, Witze kurz vor Enthüllungen weg |
| 6 | `besuch`, `jaegerin`, `mahl`, `turm` | Gute Ideen. Mehr Stille. In `mahl` nimmt der Witz mit dem Schlüssel den Verrat zurück: umbauen |
| 7 | `finale`, `letzte` | Würde statt Pointe. Nach jeder großen Zeile zwei Sekunden Pause |
| 8 | `krieg`, `rudel`, `reich`, `burg` | Schlachten mit Sofa und Schrank nehmen dem Heer die Drohung. Humor nur vor und nach der Schlacht |
| 9 | `muster`, `moritat`, `fahndung`, `ermittlerin` | Moritat und Ermittlerin sind stark. Aushänge und Gerede: von zehn Witzen drei behalten, der Rest zeigt echte Angst |
| 10 | `werben`, `werbetexte`, `brut` | Warm und gut. Jeder Faden braucht einen Moment, in dem es kippt und man selbst der Bedrohliche ist |
| 11 | `texte`, `stimmen`, `handel`, `wege`, `geflecht`, `wagen`, `stimmung` | Gedanken im Kopf der Leute: ein Drittel neu, mit etwas, das man lieber nicht gehört hätte |
| 11b | `fremde`, `kerker`, `glocke`, `musse`, `theater`, `uhr`, `chemie`, `pfade` (neu seit 29 und 30) | Regeln klar, Ton zu gemütlich. Kasimir erklärt hier am meisten: Erklärungen halbieren, je Spielerei ein Abend, der kippt |
| 12 | `hohl`, `schreine`, `karten`, `ort`, `magie` | Schreine sehr stark. Hinweise kürzen, Rätseltexte in der Stimme des Ortes statt Kasimirs |

### 5.5 Vier Muster für das Umschreiben

**Der Hinweis wird zur Beobachtung**

> Heute: „Du lässt das Essen stehen? Das war ein ganzer Mensch!“
> Neu, im Ernst: *(Kasimir sagt nichts. Sein Licht wird kleiner.)*
> Neu, viel später in der Halle: „Du hast ihn laufen lassen. … Ich habe das niemandem erzählt.“

**Die Drohung wird höflich**

> Heute, ein Verfolger: „Stehen bleiben!“
> Neu: „Sie haben etwas am Kragen. Lassen Sie mich mal sehen.“

**Der Schreck steckt im Alltag**

> Neu, Dorf am Morgen: „Er hat sein Brot noch gekauft. Es liegt da.“

**Der Held wird dem Fremden ähnlich**

> Mensch: „Bitte schreien Sie nicht.“
> Zwischen: „Es dauert nicht lange.“
> Monster: „Verzeihen Sie die Stunde. Ich habe Licht gesehen.“

### 5.6 Fertig, wenn

- [ ] `wissen/dialogpruefung.md` hat keine offene Zeile mehr.
- [ ] Der Test meldet keinen Satz über 12 Wörter, außer in Briefen, Liedern und Zeitungstexten.
- [ ] Fünf zufällig gezogene Gespräche ohne Namen gelesen: Man erkennt jedes Mal, wer spricht.
- [ ] Jede Wahl aus der Hauptgeschichte wird mindestens einmal später erwähnt.

## 6. Eine große Welt, die zusammenhängt

### 6.1 Heute und Ziel

| | Heute | Ziel |
| --- | --- | --- |
| Rabenfurt | 66 x 46 m, in etwa zehn Sekunden durchquert | rund 130 x 110 m in fünf Vierteln |
| Krähenwald | 62 x 55 m | rund 260 x 200 m, aus Stücken, mit Schlucht und Fluss |
| Moor | 57 x 53 m | rund 160 x 140 m |
| Dornhag, Salzbrunn | je etwa 62 x 46 m, nur über Flug oder Reichskarte. Aus Dornhag führt der Heimweg (`heimweg`) zum Burghof, aber kein Weg zurück | zu Fuß erreichbar, je rund 100 x 90 m |
| Häuser in Salzbrunn | Türen führen in keine Räume | mindestens sechs betretbar |
| Bewegung | gehen, rennen, ausweichen, fliegen | dazu klettern, springen, über Dächer, kopfüber |

**Größe allein ist wertlos.** Alle 20 bis 30 Sekunden Fußweg muss man etwas sehen, das man wissen will, und jede Fläche braucht eine Angst aus Kapitel 3.3. Lieber kleiner und dicht.

### 6.2 Der Zusammenhang

```
   Hohenfahl
       |
   Moorwacht          Hoher Pass (Uhrturm)
       |                   |
     Moor ----- Salzstraße ----- Salzbrunn
       |
   Krähenwald ----- Burg Rabenfurt
    |    |    \
    |    |     Krähenfels
    |  Köhlerweg ----- Dornhag
    |
   Rabenfurt ----- Friedhof ----- Krähenwald
```

Die Verbindungen zwischen Rabenfurt, Friedhof, Wald, Moor und Burghof gibt es schon, der Rest ist ein Vorschlag. Prüf die Lage gegen `S.rk`, die Reichskarte und alle Texte, die Richtungen nennen (zum Beispiel „durch den Krähenwald nach Süden“ in `reich.js`), und pass die Skizze an, nicht die Geschichte.

- **Köhlerweg:** ein Hohlweg zwischen rauchenden Meilern. Man sieht drei Meter weit.
- **Salzstraße:** weiß, offen, ohne Deckung. Bei Nacht sieht man Laternen aus großer Entfernung, und sie sehen einen auch.
- **Hoher Pass:** Sturm, Seilbrücke, der Uhrturm als Landmarke für das ganze Tal.
- Verschlossene Kapitel werden durch Dinge in der Welt gesperrt (eingestürzte Brücke, Salzwall, Schnee), nie durch eine Meldung.
- Übergänge ohne schwarzen Bildschirm über eine halbe Sekunde. Den nächsten Raum laden, sobald der Spieler auf 15 m heran ist, in Engstellen verstecken: Tor, Hohlweg, Nebelbank.

### 6.3 Rabenfurt in fünf Vierteln

| Viertel | Was dort ist | Nachts |
| --- | --- | --- |
| Marktplatz | Brunnen, Krug, Amt, Kirche | Licht, Wache, Zeugen |
| Gerbergasse | enge Gassen, Hinterhöfe, Wäscheleinen | Man hört Schritte, sieht aber nur Laken |
| Mühlviertel | Bach, Mühlrad, Kornspeicher | Das Rad übertönt jeden Schrei. Das wissen auch die Bewohner |
| Obere Gärten | Höfe, Scheunen, Konrads Feld | Vogelscheuchen, siehe 3.5 |
| Mauer und Tor | Palisade, Wachstube, Treppe hinauf | Der beste Blick, die wenigsten Fluchtwege |

Dazu ein Weg unter dem Dorf: Keller, die miteinander verbunden sind. Jemand hat sie von unten verbunden.

### 6.4 Sich bewegen wie ein Vampir

- **Klettern** an rauen Wänden, Bäumen, Dachkanten. Kostet Ausdauer, kein Blut. Regen macht glatt, Silberdraht verbrennt die Hände.
- **Springen** als eigener Knopf nur, wenn Platz ist. Sonst automatisch an Kanten, wie in den alten Zelda-Spielen. Auf dem Handy zählt jeder Knopf.
- **Dächer:** schneller Weg, aber Ziegel lösen sich. Einer fällt, unten hebt jemand die Laterne.
- **Kopfüber:** an Balken und Türstürzen hängen und warten. Genau so hing er am Fenster.
- **Fall:** über acht Meter landet man als Nebel, das kostet Blut. Ohne Blut tut es weh.
- Kamera an Wänden und in Gassen zuerst lösen. Eine schlechte Kamera zerstört jeden Horror.

### 6.5 Orte, die man selbst findet

Große, hohe Formen, die man von weitem sieht, dahinter etwas Verdecktes. Das ist das Dreiecksprinzip aus „Breath of the Wild“ ([Nintendo Life](https://www.nintendolife.com/news/2017/10/zelda_breath_of_the_wilds_ingenious_design_is_all_about_triangles_apparently)): herumgehen oder hinaufklettern, beides lohnt sich.

Zwölf Orte zum Anfang, jeder mit einer kleinen Geschichte ohne Textkasten:

1. Eine Mühle, die sich ohne Wind dreht.
2. Ein Gasthaus an der Straße, alle Tische gedeckt, das Gästebuch in einer einzigen Handschrift.
3. Der Galgenhügel. Drei Seile. Eines schwingt.
4. Eine Kapelle, halb im Moor. Man läuft auf dem Dach und hört unten Gesang.
5. Ein Jägerstand mit Blick auf dein altes Haus. Darin ein Stuhl und elf Kerzenstummel.
6. Das Haus ohne Tür.
7. Ein Garten voller Hüte auf Stöcken.
8. Eine Kutsche im Graben. Seit sehr langer Zeit. (Die Ausrede war nicht einmal gelogen.)
9. Ein Eisloch, unter dem jemand mitgeht.
10. Ein Feld mit Glocken in den Bäumen, alle ausgestopft bis auf eine.
11. Die Hütte des Porträtmalers, siehe 3.5.
12. Ein zweiter Friedhof. Alle Steine sind schon beschriftet. Die Daten liegen in der Zukunft.

Nummer 8 ist wichtig: Sie belohnt jeden, der sich an die erste Nacht erinnert.

### 6.6 Leistung

- Obergrenze bleibt 550.000 Dreiecke im Bild. Rabenfurt liegt heute bei etwa 370.000, der Wald bei 496.000. Größer geht also **nur mit Aufteilung**: Stücke von etwa 22 x 22 m, nur die nahen voll, ferne als gebackene Umrisse, Häuser als wiederholte Bauteile.
- Höchstens acht Menschen voll berechnet, der Rest im Tagesplan.
- Erst ein Stück Wald als Probe bauen, mit `tests/leistung.js` messen, auf einem echten Handy laufen lassen. Erst dann den Rest.
- Zeichenraster in `karten.js` bleibt die Quelle. Schreib ein Werkzeug, das große Karten aus Teilkarten zusammensetzt, statt riesige Zeichenblöcke von Hand zu pflegen.

## 7. Verliese, Gegner, Endgegner

### 7.1 Was ein gutes Verlies ausmacht

Der Waldtempel aus „Ocarina of Time“ ist das Vorbild ([Zelda Dungeon](https://www.zeldadungeon.net/?p=10887)): ein klares Ziel in der Mitte, zu dem man immer zurückkommt. Ein Schalter, den man früh sieht und erst spät treffen kann. Neue Ideen zuerst in Ruhe, dann unter Druck. Ein Endgegner, der abfragt, was man gelernt hat. Dazu bei uns:

- Jedes Verlies hat **eine** Angst, **eine** neue Kunst und **einen** Menschen, dem es gehört hat.
- Ablauf je Rätsel: zeigen, üben, verdrehen, mit Gefahr verbinden.
- Ein Raum zum Atmen vor dem Ende.
- **Ein Verfolger je Verlies**, den man früh hört, spät sieht und lange nicht töten kann.
- Der Rückweg ist kurz und verändert.

### 7.2 Zuerst: „Die hohle Alte“ fertig bauen

Vier Räume stehen (`wurzel`, `saft`, `rinde`, `schalen`). Hinter zwei Türen steht „Dahinter wächst das Verlies noch“. Der Plan liegt vollständig in `wissen/bauplan.md` (Räume 4, 5, 7 und 8), Teile der Technik in `spiel/hohl.js`.

- Bau **Unter der Decke**, **Das Nest**, **Die Krone** und **Das Herz** genau nach Plan. Zuerst prüfen, was in `hohl.js` schon lebt.
- Zusätzlicher Horror: Ab Raum 2 klopft es in den Wänden. Der Takt ist der aus der ersten Nacht. In der Krone hört es auf, und das ist schlimmer.
- Die Hand von oben braucht drei Vorzeichen: Der eigene Schatten wächst, Fäden heben sich, Kasimir sieht nach oben und schweigt.
- Keine Meldung „wächst noch“ mehr im Spiel. Wenn etwas nicht fertig ist, ist dort keine Tür.

### 7.3 Danach drei neue Verliese

**Das stehende Uhrwerk** (Hoher Pass). Voll geplant in `wissen/bauplan.md`. Angst: Zeit. Kunst: Stillstand. Verfolger: Schritte, die nur zur vollen Sekunde kommen.

**Das Haus ohne Tür** (Salzstraße, neu)

- **In einem Satz:** Ein Wohnhaus, das niemanden hinauslässt, weil einmal niemand geöffnet hat.
- **Angst:** Zuhause. Alle Räume sind Varianten deiner eigenen Stube.
- **Kunst:** **Einladen.** Du kannst ein Wesen hereinbitten oder aussperren. Wer nicht eingeladen ist, bleibt an der Schwelle stehen, auch du.
- **Räume:** Die Diele (alle Türen gehen nach innen auf). Die Stube mit zwei Tellern. Das Treppenhaus, das nur beim Hinuntergehen existiert. Das Kinderzimmer, leer, seit hundert Jahren aufgeräumt. Die Speisekammer mit zugenageltem Fenster. Der Spiegelflur, in dem die Räume seitenverkehrt weitergehen. Der Dachboden.
- **Rätsel:** Gegner und Gegenstände über Schwellen locken, Türen zu eigenen Verbündeten machen, eine Tür nur im Spiegel öffnen.
- **Verfolger:** „Die Hausfrau“. Sie räumt hinter dir auf. Jede Kerze, die du anzündest, löscht sie. Du siehst sie nie, nur den Rocksaum in der Tür.
- **Endgegner:** Das Klopfen. Drei Türen. Hinter einer steht etwas, hinter einer eine Hilfe, hinter einer du selbst. Man hört am Takt, wer klopft. Am Ende muss man die richtige Tür **nicht** öffnen, so lange, bis es aufhört.

**Unter dem Salz** (Salzbrunn, neu)

- **In einem Satz:** Unter dem reinsten Dorf im Tal liegt, was es rein gemacht hat.
- **Angst:** Enge und Gesang.
- **Kunst:** **Fremde Stimme.** Man ahmt eine gehörte Stimme nach.
- **Räume:** Schacht mit Förderkorb, die weiße Kirche aus Salz, Schlafkammern mit eingesalzenen Särgen, der Chorgang, der See ohne Spiegelung, die Kammer der ausgezogenen Schuhe.
- **Rätsel:** Töne öffnen Tore. Salz bannt dich, aber auch Gegner. Wasser löst Salz und nimmt dir den Weg zurück.
- **Verfolger:** ein Sänger, der immer einen Raum hinter dir einsetzt.
- **Endgegner:** Der Vorsänger. Er wiederholt jeden deiner Angriffe einen Takt später. Man schlägt ihn mit seinem eigenen Echo.

### 7.4 Acht neue Gegner

Siebzehn Arten gibt es. Neue nur, wenn sie eine eigene Angst mitbringen. Jeder hat ein Geräusch, das man vor ihm hört, und eine Schwäche, die man sehen kann.

| Gegner | Angst | Verhalten | Gegenmittel |
| --- | --- | --- | --- |
| **Der Höfliche** | Vertrauen | Steht als Dorfbewohner da, grüßt, geht mit. Kein Schatten | Licht, genaues Hinsehen |
| **Die Mitgeherin** | Verfolgung | Läuft exakt in deinen Schritten, greift an, wenn du stehst | Rückwärts gehen |
| **Der Hohlmantel** | Leere | Ein Mantel am Haken. Einer von fünf | Haken zählen. Feuer |
| **Der Zähler** | Zeit | Zählt laut herunter. Bei null löscht er alles Licht | Vor null finden |
| **Die Naht** | Körper | Zwei Gegner, mit einem Faden verbunden, bewegen sich gespiegelt | Faden durchtrennen |
| **Der Lauscher** | Stille | Blind, reagiert nur auf Geräusche, hängt an der Decke | Werfen, schleichen, Glocke |
| **Der Wirt** | Gastfreundschaft | Stellt gedeckte Tische auf. Wer isst, wird langsam | Nichts anrühren |
| **Der Fast-du** | Du selbst | Kämpft mit deinen drei meistbenutzten Künsten | Anders kämpfen als sonst |

Alle Gegner sind Erwachsene oder Wesen, nie Kinder.

### 7.5 Vorhandene Endgegner nachschärfen

Für alle: ein Auftritt mit eigener Angst (nicht nur ein Name im Bild), eine Phase, in der man flieht statt kämpft, ein Ende, das leise ist. Prüf jeden Endgegner in `ort.js`, `letzte.js`, `finale.js` und `hohl.js` daran und schreib das Ergebnis in `UEBERGABE.md`. Hohenfahl wurde als schwer gemeldet: mit dem Testspieler nachmessen, die Erzählstufe spürbar leichter machen.

## 8. Handy und Bedienung

- Hochformat: Ortsname überdeckt heute den Auftragstext, der rote Pfeil die Münzen. Feste Zonen: oben links Leben und Blut, oben rechts Menü, Auftrag darunter, höchstens zwei Zeilen, nach sechs Sekunden klein.
- **In Horrorszenen verschwindet die ganze Anzeige**, auch „Überspringen“ dimmt nach zwei Sekunden auf ein Drittel.
- Knöpfe in Szenen im unteren Drittel, mindestens 48 Pixel hoch.
- Ein echtes Handy wurde noch nie geprüft. Bitte Isi nach dem ersten Baustein um zwei Minuten Spielen und eine Bildschirmaufnahme, bevor du den nächsten beginnst.
- Kopfhörer einmal am Anfang empfehlen, in einem Satz.

## 9. Reihenfolge

| Schritt | Fassung | Inhalt | Fertig, wenn |
| --- | --- | --- | --- |
| **A Er klopft** | 31, gebaut | Kapitel 2 ganz | Isi hat die Szene gespielt und Ja gesagt |
| **B Die Angst** | 31, gebaut | `angst.js`, Humorsperre, zwölf Vorzeichen, vier große Schrecken, Klang | `angsttest` hält die Dosierung an sechs Orten |
| **C Das Grauen bist du** | 31 zur Hälfte, Rest 32 | Kapitel 4.2 bis 4.7, Blick aus den Augen der Beute, eigene Sätze je Mensch, erste Jagd nach der Ott-Szene | Isi sagt nach einer Jagd nicht „lustig“, sondern „böse“ |
| **D Jedes Wort** | 34 | Kapitel 5, Ränge 2 bis 7. Die übrigen laufen in jedem weiteren Schritt mit | Prüfliste vollständig |
| **E Die hohle Alte** | 35, gebaut | Kapitel 7.2 | von Anfang bis Ende spielbar |
| **F Der Wald wird groß** | 37, gebaut | Tiefer Wald als eigener Ort mit fünf Plätzen, Jagd vom Ast, Krähenwald, Heimweg und Dornhag zu Fuß verbunden | unter der Dreiecksgrenze, flüssig auf dem Handy (am Handy noch nicht gemessen) |
| **G Rabenfurt wird groß** | 38 | fünf Viertel, Dächer, Keller | eine Jagd nutzt Dach, Gasse und Keller |
| **H Salz** | 39 | Salzstraße, Salzbrunn mit Innenräumen, „Unter dem Salz“ | alle Dörfer zu Fuß verbunden |
| **I Zeit und Zuhause** | 40 | Hoher Pass, stehendes Uhrwerk, Haus ohne Tür | beide Verliese ohne Hilfe lösbar |

**Warum diese Folge:** Angst und Jagd wirken sofort in der ganzen vorhandenen Welt. Eine große Welt ohne Angst wäre nur leerer. Darum kommt die Größe erst, wenn der Regisseur sie füllen kann. Bricht die Arbeit irgendwo ab, ist jede Fassung für sich fertig.

**Prüfung vor jeder Fassung**

- [ ] Alle Tests aus `tests/LIESMICH.md`, die den geänderten Teil betreffen, dazu `speichertest` mit alten Ständen.
- [ ] Bilderbogen Hochformat und Querformat für jede neue Szene angesehen, nicht nur erzeugt.
- [ ] Keine Szene lässt `G.fest` stehen, auch nicht beim Überspringen, Sterben und Laden mittendrin.
- [ ] Jede neue Szene einmal ohne Ton und einmal nur mit Ton erlebt. Sie muss in beiden Fällen unheimlich sein.
- [ ] Dreiecke unter 550.000, Bildrate auf dem Handy gemessen oder ehrlich als ungemessen vermerkt.
- [ ] Feste Grenzen eingehalten: nur Erwachsene als Beute und in Nähe, keine Nacktheit, keine Folterbilder, keine Nähe durch Hypnose, keine Gewalt an Kindern, keine Tierquälerei, nur eigene Namen, Bilder und Klänge.
- [ ] `UEBERGABE.md` sagt, was neu ist, was offen ist und was nicht geprüft wurde.

**Wie du Isi berichtest:** kurz, auf Deutsch, was man jetzt erleben kann und wie man schnell dorthin kommt. Keine Auflösungen verraten. Ehrlich sagen, was nicht getestet ist.

## 9b. Selbstkritik: Wo dieser Prompt leicht schiefgeht

- **Zu viel auf einmal.** Lieber vier Schrecken, die sitzen, als zwölf, die nur ablaufen.
- **Dunkel ist nicht gruselig, wenn man nichts erkennt.** Auf dem Handy braucht jedes Schreckbild eine helle Kante, eine Hand, ein Auge, einen Umriss gegen Licht.
- **Zeilennummern veralten.** In Kapitel 5 und 10 nach dem Satz suchen, nicht nach der Zeile.
- **Grausam wird leicht laut.** Vor jedem Blut fragen, ob ein höflicher Satz schlimmer wäre. Meistens ja.
- **Tests beweisen, dass es läuft, nicht dass es Angst macht.** Das kann nur Isi sagen. Nach jeder Fassung genau eine Frage stellen: „Wo hast du gezuckt, und wo war dir langweilig?“

## 10. Satzliste (Spoiler, nur für die KI)

Startliste für Kapitel 5. Links Stelle, dann heute, dann Vorschlag. Vorschläge dürfen besser werden, nur nicht länger.

| Stelle | Heute | Vorschlag |
| --- | --- | --- |
| `erstenacht` 139 | Held laut: „Was wollen Sie?“ | Gedanke: „Was will er?“ Der Fremde antwortet trotzdem |
| `erstenacht` 130 | Held laut: „Sie sind ja gar nicht nass.“ | Mira sagt es, an der Schwelle |
| `verwandlung`, nach `antwort` a | (nichts) | Fremder: „Sie wollten wissen, wer ich bin. Jetzt wissen Sie es.“ |
| `verwandlung`, nach b | (nichts) | Fremder: „Sie sagten, Sie machen nicht auf. Das stimmte.“ |
| `verwandlung`, nach c | (nichts) | Fremder: „Sie haben geschwiegen. Das hat mir gefallen.“ |
| `wahrheit` 90 | „Er hat Bitte gesagt.“ | bleibt. Dazu ein stummes Bild: ihre Hände am Riegel, sieben Schläge |
| `erinnerung` 63 | „Sieben Sekunden. Die meisten brauchen drei.“ | bleibt. Die Uhr aus der ersten Nacht tickt darunter |
| `erinnerung` 64 | „Und dann haben sie doch genickt.“ | bleibt. Kurzer Rückblick auf das Nicken |
| `wahrheit` 74, Band behalten oder geben | (neu) | Mira: „Das hatte ich nie verloren.“ |
| `beute` 151 | „Das war ein ganzer Mensch!“, „Auf dem Markt darf man das nicht.“, „Mir wird schlecht.“ | streichen, stummes Dimmen, späterer Satz in der Halle |
| `beute` 157 | „Der Mantel ist leer.“ „Und wem sind wir dann gefolgt?“ | bleibt, sehr gut. Danach zehn Sekunden nichts |
| `fenster` 79 | „Du hast dir ein Lächeln erjagt. Wie nahrhaft.“ | „Sie lächelt noch, als du gehst. Sie weiß nicht, warum.“ |
| `dornhag` 128 | „Vierzehn Herzen. Sie haben mein Gesicht gesehen.“ | bleibt. Danach löscht im Dorf jemand das erste Licht, dann das zweite |
| `dornhag` 157 | „Es hat geschmeckt. Das ist das Schlimmste daran.“ | bleibt. Die Belohnung aus Zeile 158 erst nach dem Verlassen des Dorfes |
| `dornhag` 142 | „Schönes Fest“, sagt der leere Mund. | bleibt |
| `reich` 134 | „Ich weiß genau, wie sein Papa geschmeckt hat.“ | bleibt. Kein Witz davor oder danach, auch nicht „Buchstaben Totenkopf“ in derselben Minute |
| `geschichte` 226 | Schrank und Sofa im Angriff | „Sie singen. Sie haben Angst, und sie kommen trotzdem.“ |
| `geschichte` 226 | „Wir gewinnen das über die Möbel.“ | „Der da vorn hat mir einmal Brot geschenkt.“ |
| `krieg` 98 | „Mehr Zähne. Und weniger Vorhänge, die brennen, ja?“ | „Ich habe gezählt, wer zurückkam. Frag nicht jetzt.“ |
| `krieg` 71 | „Machen Sie es bitte schnell. Es ist kalt, und ich habe meine Stiefel verschenkt.“ | Kürzen: „Machen Sie es bitte schnell.“ Seine nackten Füße im Schnee zeigen |
| `mahl` 49 | „Hier steht Speisekammer drauf!“ | Der Schlüssel passt nicht. Der Feind draußen klopft. Dreimal, höflich |
| `mahl` 71 | „Von innen klopft es noch dreimal. Höflich.“ | bleibt |
| `besuch` 48 | „Netter Mann. Hat gar nichts getrunken.“ | Erst die eingebrannten Fußabdrücke, lange. Dann: „Ich mochte ihn. Das macht mir Angst.“ |
| `finale` 21 | „Er steht davor wie eine Mutter. Das gefällt mir nicht.“ | nur: „Er steht davor wie eine Mutter.“ |
| `finale` 49 | „Vater? Warum wirst du satt, wenn sie sterben?“ | bleibt. Vorher und nachher Stille |
| `finale` 108 | „Aber natürlich. Kommen Sie herein.“ | bleibt. Bildfolge genau wie in Kapitel 2, Bild 8 und 10, nur von draußen |
| `wahrheit` 42 | langer Gedanke der Großmutter | in fünf Sätze teilen, nach „Ich hatte nie eine Tochter.“ eine Pause |
| `texte` 26 | „Du bist der von der Burg? Zieht es da oben nicht?“ | „Die Kühe geben keine Milch. Sie sehen alle zu deiner Burg.“ |
| `texte` 58 | „Hört, ihr Leute, lasst euch sagen: Mir ist kalt.“ | „Zwölf Uhr. Alles ist … alles ist …“ (er bricht ab) |
| `texte` 65 | „Knoblauch! Wo ist der Knoblauch?“ | „Sie haben mich doch gestern noch gegrüßt.“ |
| `muster` 52 | „Pfand: ein Huhn.“ | „Der Pfarrer verleiht Kreuze. Es sind keine mehr da.“ |
| `muster` 62 | „Drei Betten sind leer. Die Straße hat keine Spur.“ | bleibt |
| `fahndung` 98 | „Größer! Er soll sich schämen …“ | nur außerhalb von `G.ernst` |
| `hohl` 169 | „Hundert Jahre hinter einer Tür. Und ich dachte, ich hätte schlechte Laune.“ | „Hundert Jahre hinter einer Tür.“ |
| `werben` 200 | „Ich weiß. Du hast nie geblinzelt.“ | bleibt |
| `burg` 88 | „Ein sehr schneller taktischer Rückzug.“ | bleibt, aber erst in der Halle |

**Sätze, die auf keinen Fall verloren gehen dürfen:** „Elf Sekunden. Ich habe mitgezählt.“ · „Zwei Teller. Einer ist für morgen.“ · „Du warst eine Adresse.“ · „Man holt Luft. Und dann ist es ganz kurz.“ · „Er ist so leicht. Sein Tee dampft noch.“ · „Was ist das für ein Klopfen?“ · „Damit ich nicht erschrecke.“ (Enna) · die Moritat vollständig.
