# Nachtsiegel

3D-Vampir-Horror-Abenteuer mit Burgaufbau, läuft im Browser. Three.js 0.170, kein Build-Schritt, kein Framework, alles auf Deutsch (auch die Namen im Code). Der genaue Stand steht in `UEBERGABE.md` (Zweig `quelle` im Repo).

**Lies zuerst [UEBERGABE.md](UEBERGABE.md), danach [PROMPT.md](PROMPT.md) und `wissen/code.md`.** Dort steht, was Isi (hat die Idee und entscheidet) will, wie der Code aufgebaut ist und was offen ist.

## Regeln

- Antworte auf Deutsch, in einfachen, ganzen Sätzen, das Ergebnis zuerst.
- Nur eigene Namen, Figuren, Bilder, Klänge und Musik. Nichts aus Zelda, Vampires Dawn oder anderen Spielen übernehmen. Ideen und Spielprinzipien sind in Ordnung.
- Kinder können nicht gebissen oder verwandelt werden. Blut ja. Verhör, Verführung und böser Weg sind erlaubt, aber nur innerhalb der „Festen Grenzen“ in `PROMPT.md`.
- Tempo (Isi, 26.12.2026): Die Handlung läuft immer auf Hochtouren. Höchstens vier Sätze, dann steuert oder antwortet man wieder. Keine Botengänge. `PROMPT.md` gilt vor älteren Plänen.
- Kamera hinter der Figur. Das hat Isi so entschieden.
- Keine Krallen. Der Held kämpft mit der Blutklinge.
- Spielstände aus Version 5 und 6 (`v: 5`, Schlüssel `nachtsiegel-5-…`) sollen weiter laden. Neue Felder immer mit Vorgabewert anlegen.
- `G.fest = true` friert die Steuerung ein. Jede Szene muss es am Ende wieder auf `false` setzen, sonst hängt das Spiel.
- Neue Skriptdatei: in `spiel/index.html` eintragen und `ANZAHL` in `web/einzeln.py` und `web/seite.py` erhöhen.
- Neue Fassung veröffentlichen: vorher `FASSUNG` in `web/seite.py` erhöhen.

## Befehle

```
node starten.js                                   Spiel unter http://localhost:8080 (kein Internet nötig)
python3 web/einzeln.py                            alles in einer Datei: web/nachtsiegel.html
python3 web/seite.py web/fertige-seite            fertiger Ordner für jeden Webseiten-Anbieter
cd tests && npm install && node tuercheck.js      schneller Test, baut alle 84 Räume
node tests/spieltest.js 9 12                      Testspieler spielt Aufgabe 9 bis 12
```

Nach jeder Änderung: `node --check spiel/<datei>.js`, dann der passende Test aus `tests/LIESMICH.md`, dann ein Bild ansehen.
