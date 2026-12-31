# Wünsche des Auftraggebers und was daraus wurde

Zusammengefasst, nicht im Wortlaut. Bei Widersprüchen gilt immer der neuere Eintrag. Zeiten sind deutsche Zeit.

## Was grundsätzlich gilt

1. **Vampir-Zelda mit Aufbauspiel:** Verliese, Rätsel, Werkzeuge, Bosse, freie Welt (Ocarina of Time, Breath of the Wild), dazu Diener, Burgausbau, Dörfer als Vorrat und schlechtes Gewissen, trinken, verwandeln, Gedanken lesen (Vampires Dawn 2 und 3), Regeln für Vampire (Einladung über die Schwelle, Ring gegen die Sonne).
2. **Volle Freiheit:** Man darf ein Mensch bleiben wollen oder ein böser Vampir sein. Fragen und Folgen statt Zeigefinger.
3. **Horror wie im Kino:** düster, neblig, eigene Horrormusik, Schrecken nur mit Ursache, dann aber richtig.
4. **Viel Geschichte mit Wendungen,** schnell erzählt. Mira ist die Ehefrau (sieben Jahre) und in die Vampirgeschichte verwickelt.
5. **Tempo auf Volltouren.** Der frühere Wunsch nach einem langsamen Anfang ist überholt.
6. **Look wie die Grafikprobe.** Er gefiel „sehr, sehr gut“ und gilt für das ganze Spiel.
7. **Echtzeitkampf,** mehrere eigene Zauber, Gegner mit Magie. Blutklinge statt Krallen. Kamera hinter der Figur.
8. **Weiterspielen nach dem Ende.** Speichern muss immer gehen.
9. **Browser, ohne Anmeldung,** vor allem Safari auf dem Handy. Unreal wurde kurz erwogen und verworfen.
10. **Arbeitsweise:** erst tief recherchieren, dann ein sehr ausführlicher Prompt, dann vollständig bauen. Mitdenken ausdrücklich erwünscht. Nichts kaufen ohne Ja. Oft sichern. Bei langer Stille kommt die Frage nach der Restzeit, also regelmäßig kurz melden.

## Verlauf

| Wann | Wunsch oder Urteil | Ergebnis |
| --- | --- | --- |
| 25.12. | Idee: Vampir im Dorf, Ring gegen die Sonne, Diener, Krieg um die Burg | Version 1 |
| 25.12. | mehr Horror, Geschichte, Anfang als Mensch, Ton | Version 2 |
| 25.12. | Nächtlicher Besuch, hypnotisierte Frau, Monologe, wachsendes Dorf | Version 3 |
| 25.12. | Kombination aus Zelda und Vampires Dawn 2, Kamera hinter der Figur | Version 4 |
| 26.12. | keine Krallen, erzwungenes Blut sehen, langsamer Fähigkeiten, Speichern | Version 5 |
| 26.12. | düsterer, mehr Verwirrung nach der Verwandlung, Diener früh, Wendung um Mira | Version 6 |
| 26.12. 21:53 | sehr unzufrieden mit Grafik und Figuren, Zelda-Videos sind das Minimum | Entscheidung: Browser mit echten 3D-Figuren |
| 26.12. 22:13 | Vampirregeln als starke Szenen (unsichtbare Wand an der eigenen Tür), Gewissen gegen Macht, Bluthändler, Silber bewaffnet die Menschen | in 8, 9 und danach eingebaut |
| 26.12. 22:45 | Grafikprobe gefällt sehr. Zu langatmig. Werwölfe, heilige Krieger, Urvampire, Weiterspielen | Tempo-Regeln, sechs Mächte |
| 26.12. 23:32 | eigene Vampire mit Folgen, normal treu, bei Vernachlässigung Verrat | `brut.js` (Fassung 14) |
| 26.12. 23:55 | Mischung aus Vampires Dawn und Urvampir-Familie, schnelles Storyboard mit vielen Wendungen, verrückter Lehrer, erster Vampir unter falscher Flagge, mehrere Dörfer und Minen, zweite Burg, Heiliger Krieg, Echtzeit mit Magie | Fassungen 12 bis 20 |
| 27.12. 00:00 | das ganze Spiel genau in der Grafik der Probe | Räume mit ausgerechnetem Licht, seit Fassung 11 |
| 27.12. 12:34 | alles noch einmal stark aufwerten: Grafik in allen Szenen, Kino-Atmosphäre, tiefe Mechanik, viel gruseliger. Blut waren Dreiecke | `PROMPT.md`, Fassungen 21 bis 24 gebaut |
| 27.12. 12:44 | immer wieder sichern, damit eine andere KI weitermachen kann | Zweig `quelle` |
| 27.12. 13:41 | Gefangene, Verhör, eigene Vampire in Gefangenschaft, Verführung, freie Jagd nach eigenem Geschmack, Serienmörder-Theorie im Dorf, böser Weg, Freiheit wie in Zelda und GTA. Die Vision übertreffen | `PROMPT.md`, „Die große Vision“, Fassungen 26 bis 30 |
| 27.12. 15:05 | Einstellungen mit den gängigen Möglichkeiten, Vollbild für iOS und Android | `einstellungen.js` (Fassung 21) |
| 31.12. 14:59 | Jeden Dialog von Vampires Dawn II und III prüfen, die Gespräche müssen genau diese Qualität haben. Der Beginn, in dem Valnar von Asgar verwandelt wird, sei „einfach nur hervorragend“. Im Kerker muss hinter einem eine Leiter sein statt einer Tür. Der Raum mit dem Stein und dem Graben soll besser werden | `PROMPT-DIALOGE.md`, Fassung 38 |
| 31.12. 15:06 | Effekte und Animationen „ganz dringend“ schöner: Schläge, Ausweichen, Laufen, Springen, Fähigkeiten. Dazu einen ausführlichen Prompt schreiben und umsetzen | `PROMPT-EFFEKTE.md`, Fassung 38 |
| 31.12. 20:47 | Mechaniken und Möglichkeiten „dringend“ ordnen, die Einführung muss Stück für Stück passieren. Beim ersten Besuch im Dorf (Dornhag) waren die Feuerstellen unklar, und Isi wurde ständig entdeckt. Dazu recherchieren, den ausführlichsten Prompt aus Sicht der besten Entwickler schreiben, alles im Spiel untersuchen und umsetzen | `PROMPT-EINFUEHRUNG.md`, Fassung 39 |
| 31.12. 22:12 | Wie weicht man beim Endgegner in der ersten Mine der roten Welle aus, wenn er auf den Boden schlägt? | Fassung 39: Ausweichen gilt in jede Richtung, beim ersten Mal hilft das Spiel (`ort.js` `lehreWelle`) |
| 31.12. 22:41 | Beim Trinken bei Rupert ist die Anzeige nicht zu sehen, darum lässt man zu früh oder zu spät los. Danach sind Kamera und Steuerung kaputt | Fassung 40: Anzeige groß und waagerecht über dem Knopf, Zuruf „Jetzt loslassen!“, nach jedem Biss wird aufgeräumt (`grauen.js` `G.bissFrei`), Test `bisstest.js` |

Noch offen: Der Titel „Nachtsiegel“ wurde nie ausdrücklich bestätigt. Ein Urteil zu den Fassungen 12 bis 20 gibt es noch nicht. Auf einem echten iPhone hat noch niemand getestet, der es gemeldet hat.
