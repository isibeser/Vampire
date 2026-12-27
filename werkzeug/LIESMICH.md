# Werkzeuge: wie Figuren, Räume und Oberflächen entstehen

Man braucht sie nur, wenn neue Figuren, Räume oder Gegenstände dazukommen. Zum Weiterbauen am Spiel selbst reichen die fertigen Dateien in `spiel/figuren/` und `spiel/kulissen/`.

**Einrichten:** Python 3.11 oder neuer, `pip install bpy numpy pillow`. Blender selbst ist nicht nötig, `bpy` bringt es mit.

**Freie Quellen (alle CC0), von GitHub geladen**

| Was | Woher | Erwarteter Ort |
| --- | --- | --- |
| Körper, Haut, Haare, Augen | `makehumancommunity/mpfb2` und die Datendateien aus `ffunch/vrm-avatar-maker` (nur Daten lesen, den Web-Editor nicht starten) | `/home/user/makehumancommunity/`, `/home/user/ffunch/` |
| Stoffe, Stein, Holz | Poly Haven und ambientCG, Spiegel unter `github.com/zuujis-cc0` | `/home/user/werk/probe/stoffe/` |
| Bewegungen | `j-ponzo/gltf-universal-animation-library` (Quaternius) | `/home/user/j-ponzo/` |

Die Pfade stehen am Anfang der Skripte und lassen sich dort ändern. Die schon geladenen und gebauten Rohdaten liegen auf dem Zweig `werkstatt` im Repo.

**Figuren:** `leute.py <name>` baut die Figur aus einer Beschreibung, `spielfigur.py <figur.blend> <aus.fig>` packt sie, Aussehen im Spiel steht in `LOOK` in `spiel/modell.js`.

**Räume:** `node tests/raumdaten.js` schreibt die Daten der Räume heraus, `kulisse.py <daten.json> <zielordner>` baut den Raum und rechnet das Licht aus. Außenorte: `aussenbacken.py`. Gegenstände: `spieldinge.py`, `fundstuecke.py`. Ergebnis nach `spiel/kulissen/` kopieren und `python3 web/kulissenliste.py` starten. Die Helligkeit je Raum steht in `hellFuer` in `spiel/kulisse.js`.
