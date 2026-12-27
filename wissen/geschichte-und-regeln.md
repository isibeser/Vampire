# Geschichte und Spielregeln (Version 6)

Achtung: Hier steht der Plot-Twist offen. Der ausführliche Bauplan mit Begründungen steht in `dokumente/v6-ausfuehrlicher-prompt.md`.

## Die Figuren

| Figur | Wer sie ist |
| --- | --- |
| **Der Held** (Name frei wählbar, Vorgabe „Valerian“) | Uhrmacher in Rabenfurt. Zählt Sekunden, wenn er Angst hat |
| **Mira** | Seine Frau, rothaarig. In Wahrheit seit 1612 Aurels „Türöffnerin“ |
| **Aurel** | Der höfliche Fremde mit Hut. Sagt immer „Danke“. Kann seit hundert Jahren nicht schlafen |
| **Kasimir** | Sprechender Schädel in einer Laterne, früher Graf von Rabenfurt. Begleiter, gibt Hinweise und Witze |
| **Sidonie** | Kasimirs Schwester, die nasse Braut. 1612 im Brunnen ertränkt |
| **Ott** | Totengräber, freundlich, das erste Opfer |
| **Walburga** | Alte Nachbarin mit Knoblauch, gab sich als Miras Großmutter aus |
| **Ansgar** | Bürgermeister. Gibt Aurel jeden Monat einen Namen, damit er die anderen in Ruhe lässt |
| **Bernd** | Der erste Diener. War einer von Miras früheren Ehemännern |
| **Magda, Jost, Enna, Rike, Senta** | Fünf Tote in den Blutschreinen, jeder lehrt eine Kunst |

## Die Kapitel

Die Aufgabennummer `q` steht im Spielstand unter `S.q`.

| Kapitel | q | Was passiert |
| --- | --- | --- |
| 1 Der letzte Morgen | 0 bis 2 | Vorspann im Regen von Moorbach. Aufwachen neben Mira, Wasser holen, Rädchen für die Spieluhr. Ansgar warnt vor Moorbach |
| 2 Das Klopfen | 3 | Abendessen, Mira isst nicht. Nachts steht sie an der Tür, bevor es klopft. Der Fremde schmeichelt, sie bittet ihn herein. Beide sind weg, Spuren zum Friedhof, das erzwungene Blut, der Tod |
| 3 Unter der Erde | 5 und 6 | Erwachen im Sarg, Verwirrung, Kasimir, der Griff der Blutklinge, Übungskampf. Man gräbt sich durch das eigene Grab hinauf. Ott, das erste Blut |
| 4 Die Schwelle | 7 | Das eigene Haus lässt einen nicht hinein. Walburga, Miras Brief |
| 5 Die Burg | 8 bis 10 | Lauf vor der Sonne durch den Wald, die Brücke bricht. Burg Rabenfurt: Schutt räumen, erstes Gebäude, leerer Altar, erstes Verlies Siegelgruft (Boss Küster, Blutkette), Totenruf, drei Gräber von Miras Ehemännern (Veit, Lorenz, Bernd), Bernd steht auf. Danach Schrein der Glut |
| 6 Die alte Mine | 11 | Verlies Mine (Nebelgestalt, Boss Grubenmutter), der Ring „Nachtsiegel“ schützt vor Sonne |
| 7 Am helllichten Tag | 12 und 13 | Am Tag im Dorf drei Gedanken lesen, Ansgars Liste |
| 8 Krieg | 13 und 14 | Überfall auf die Burg, danach Krähenfels erobern |
| 9 Moorbach | 15 | Schreine Frost und Schlaf, Verlies Brunnen (Mondspiegel, Boss Spiegelbild), Sidonie nennt den Namen der Zofe: **die Enthüllung** |
| 10 Die Türöffnerin | 16 | Wiedersehen mit Mira im Nebel, vier Antworten |
| 11 Der Mann mit dem Hut | 17 und 18 | Moorwacht und Hohenfahl erobern, Aurel im Thronsaal |
| 12 Danach | 20 | Weiterspielen nach dem Ende |

Die Nummern 4 und 19 gibt es nicht.

## Der Plot-Twist

1612 sollte Sidonie Aurel heiraten. Ihre Zofe Mira machte ihr die Hintertür auf, damit sie fliehen konnte. Aurel holte Sidonie am Brunnen ein und machte Mira zu seinem Werkzeug: Sie altert nicht, zieht von Dorf zu Dorf, heiratet, und wenn es klopft, bittet sie ihn herein. Der Held hat „Nein“ geschrien, als er trinken musste. Darum trägt er Aurels Blut, gehört ihm aber nicht. Genau so jemanden hat Mira gesucht. Kasimir hat 1612 Aurel als Erster hereingebeten und verschweigt das lange.

**Vierzehn Hinweise** (`HINWEIS` in `geschichte.js`, gesammelt in `S.hw`, im Buch unter „Mira“): teller, knoblauch, tuer, spiegel, narbe, danke, fuss, kasimir, kuester, steine, lied, bild, walburga, tante.

**Wiedersehen (q 16),** gespeichert in `S.f.verz` und `S.f.mira`:

| Antwort | Menschlichkeit | Mira hält zu dir |
| --- | --- | --- |
| a „Komm nach Hause.“ | +8 | ja |
| b „Sag mir ihre Namen.“ | +3 | ja |
| c „Du bist frei. Von mir auch.“ | +4 | ja |
| d Schweigen und gehen | −6 | nein |

**Finale:** Mira sagt selbst „Nein.“, wenn der Held das Lied kennt (`S.f.lied`) oder wenn die Menschlichkeit mindestens 50 ist und sie zu ihm hält. Sonst öffnet sie weinend die Tür.

**Drei Enden:** den Ring zerbrechen (alle sind frei, der Held stirbt am Morgen), „Jetzt, Mira!“ (gemeinsam, nur wenn sie Nein sagen kann), Aurels Hut aufsetzen (der Held wird der neue Herr).

## Die Regeln

- **Leben:** 3 Herzen am Anfang, mehr durch Funde. **Blut** ist Vorrat für Künste und Heilung und sinkt mit der Zeit.
- **Tag 210 Sekunden, Nacht 260 Sekunden** (`REGEL` in `spiel.js`). Schlafen im Sarg springt weiter.
- **Einladung:** In ein fremdes Haus kommt man nur, wenn ein Bewohner einen hereinbittet. An der Tür wählt man einen Satz, oft hilft vorher Gedankenlesen.
- **Trinken:** halten und im goldenen Bereich loslassen, sonst stirbt der Mensch. Kinder sind ausgeschlossen, Walburga lässt sich nicht verwandeln, Ansgar erst ab q 13.
- **Verwandeln:** 30 Blut und 1 Seele, Zeiger auf einem Band entscheidet über Krieger, Magier, Fürst oder Tod.
- **Verdacht 0 bis 100:** steigt durch Zeugen und Tote. Bei 100 kommt das Dorf mit Fackeln.
- **Bevölkerung:** Tote fehlen für immer. Zuzug und Geburten gibt es nur, wenn es dem Dorf gut geht.
- **Dorfbrett:** Palisade gegen Hunde, Vorratshaus für mehr Geburten, Brunnenhaus gegen Fieber und für besseres Blut, Laternen für mehr Leute in der Nacht. Derselbe Stein fehlt dann der Burg.
- **Nachtbericht:** jeden Morgen die Zeitung „Der Rabenfurter Bote“, darunter genau ein Befehl für den Tag.
- **Burg:** sechs Gebäude mit je drei Stufen, vier Dienerplätze plus drei je Gruft-Stufe. Diener haben Namen, Eigenarten und Aufgaben.
- **Künste:** einzeln gelernt, in Verliesen und fünf Schreinen. Am Runentisch lassen sie sich vertiefen.
- **Kampf:** Schlagfolge, aufgeladener Wirbel, Ausweichen, perfektes Ausweichen verlangsamt die Zeit, wankende Gegner kann man beißen.
- **Schlachten:** drei Bahnen, eigene Diener rufen (Kraft lädt sich auf), selbst mitkämpfen. Fällt das Banner, ist die Schlacht verloren.
- **Blutmond:** jede fünfte Nacht, mehr Seelen und mehr Gefahr.
- **Schwierigkeit:** Erzählung, Nacht (Vorgabe), Albtraum.
- **„Sanfte Schrecken“** im Startmenü schwächt die Jumpscares ab.

Alle Zahlen zu Gebäuden, Künsten, Burgen und Orten stehen in `nachschlagewerk.md`.

## Steuerung

| | Handy | Tastatur |
| --- | --- | --- |
| Laufen | linker Daumen | WASD oder Pfeile |
| Ansehen, reden, benutzen | Knopf im Bild | E, zweite Aktion G |
| Klinge | Knopf „Klinge“, halten lädt auf | Leertaste oder J |
| Ausweichen und rennen | Knopf „Weichen“ | Umschalt oder X |
| Kunst einsetzen, wechseln | runde Knöpfe | Q oder F, R |
| Zielen | Knopf „Ziel“ | Tab oder C |
| Kasimir fragen, Menü | Knöpfe oben rechts | H, M |
| Diener in der Schlacht rufen | Karten unten | 1 bis 4 |
