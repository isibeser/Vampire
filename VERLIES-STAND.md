# Verlies „Die hohle Alte“: Zwischenstand (28.12.2026, 22:13 Uhr)

Dieser Zweig ist eine Sicherung und noch nicht in `quelle` eingebaut. Er setzt auf `quelle` b68e460 auf. Solange er offen ist, bitte Schritt E aus `PROMPT-ANGST.md` nicht noch einmal bauen.

**Fertig gebaut**
- Eingang im Krähenwald, Räume `decke`, `nest`, `krone`, `herz` samt Kulissen mit ausgerechnetem Licht.
- Gegner: Hand von oben, Starrer. Endgegner Wurzelmutter mit Herz, Rissen und Druckwelle. Hedwigs Belohnung.
- Neue Dateien: `spiel/hohl.js`, `werkzeug/stil_krone.py`, `tests/hohltest.js`, `tests/w5_baum.js`.

**Geprüft**
- Ein Durchlauf von `node tests/hohltest.js wald`: alles lief bis auf den Sprung in der Krone. Das war vor den Kulissen.
- `node tests/hohltest.js krone`: Rätsel, Endgegner und Ausgang laufen durch.

**Offen**
- Der Sprung von der Krone ins Herz ist noch nie im Test gelandet. Der Test rief die Kamera nicht auf, die den Sturz steuert. Das ist in `w5_baum.js` geändert, der Lauf danach wurde abgebrochen.
- Ein ganzer Durchlauf mit den neuen Kulissen und alle anderen Tests des Spiels (`tuercheck`, `spieltest`, `speichertest`, `leistung` und so weiter).
- Zusammenführen mit dem neuesten `quelle`, dann `FASSUNG` erhöhen. `ANZAHL` steht wegen `hohl.js` schon auf 79.
