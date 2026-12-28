#!/usr/bin/env python3
"""Filmt eine Szene in Einzelbildern und klebt sie zu einem Bogen zusammen.

  python3 tests/werkbank/film.py tuer                          Der Vampir an der Tür
  python3 tests/werkbank/film.py haus                          Das eigene Haus
  python3 tests/werkbank/film.py gruft                         Die Gruft
  python3 tests/werkbank/film.py blut                          Das erste Blut
  python3 tests/werkbank/film.py letztetuer                    Finale, Mira sagt Nein (letztetuer2: der andere Ausgang)
  python3 tests/werkbank/film.py enthuellung                   Die Enthüllung (wein: nur die Rückblende)

  Dazu wahlweise: --ab 40 --bis 80 (Sekunden)  --dicht 1.2 (Bild alle 1,2 s)  --quer  --spalten 8  --name zweiter  --gross
  Drei Teile mit eigenem --name dürfen gleichzeitig laufen. Bogen: tests/ausgabe/film_<name>.jpg
"""
import argparse, glob, os, subprocess, sys
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__)); TESTS = os.path.dirname(HIER)
STAND = dict(blut='st6_6', gruft='st6_3', letztetuer='st6_18', letztetuer2='st6_18', wein='st6_15', enthuellung='st6_15')
STOPP = dict(blut='n.S.q > 6 && !G.fest && n.modus === "spiel"', wein='window.FERTIG', enthuellung='window.FERTIG')
a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('szene'); a.add_argument('--ab', type=float, default=0); a.add_argument('--bis', type=float, default=999); a.add_argument('--dicht', type=float, default=1.5)
a.add_argument('--quer', action='store_true'); a.add_argument('--spalten', type=int, default=8); a.add_argument('--name'); a.add_argument('--gross', action='store_true', help='Bilder in 480x860, Bogen mit 300 Punkten Breite')
o = a.parse_args(); name = o.name or o.szene
lies = lambda *p: open(os.path.join(TESTS, *p), encoding='utf-8').read()


def tausche(text, alt, neu):
    if text.count(alt) < 1: sys.exit(f'Im Filmskript fehlt: {alt}')
    return text.replace(alt, neu, 1)


kopf = lies('werkbank', 'kopf.js')
if o.szene == 'tuer':
    s = tausche(lies('werkbank', 'nacht_klopfen.js'), 'AB=0, BIS=999, DICHT=1.5', f'AB={o.ab}, BIS={o.bis}, DICHT={o.dicht}')
elif o.szene == 'haus':
    s = tausche(lies('werkbank', 'haus.js'), 'STAND;', lies('staende', 'st6_7.json') + ';')
    s = tausche(s, 'DICHT = .8, AB = 0, BIS = 999', f'DICHT = {o.dicht}, AB = {o.ab}, BIS = {o.bis}')
else:
    s = tausche(lies('werkbank', 'szene.js'), 'ANFANG;\n', lies('werkbank', 'anfang', o.szene + '.js').replace('STAND', lies('staende', STAND[o.szene] + '.json')) + '\n')
    s = tausche(s, 'AB = 0, BIS = 999, DICHT = 1.2', f'AB = {o.ab}, BIS = {o.bis}, DICHT = {o.dicht}')
    if o.szene in STOPP: s = tausche(s, 'STOPP = () => false', 'STOPP = () => ' + STOPP[o.szene])

os.makedirs(os.path.join(TESTS, 'ausgabe'), exist_ok=True)
skript = os.path.join(TESTS, 'ausgabe', f'_film_{name}.js'); open(skript, 'w', encoding='utf-8').write(kopf + s)
b, h = ((860, 480) if o.quer else (480, 860)) if o.gross else (540, 300) if o.quer else (300, 540)
subprocess.run(['node', 'szenen.js', name, skript, str(b), str(h)], cwd=TESTS, check=False)
bilder = [Image.open(x) for x in sorted(glob.glob(os.path.join(TESTS, 'ausgabe', f'bl_{name}', '*.jpg')))]
if not bilder: sys.exit('Keine Bilder entstanden.')
w = (430 if o.quer else 300) if o.gross else 260 if o.quer else 170; hh = round(bilder[0].height * w / bilder[0].width); zeilen = -(-len(bilder) // o.spalten)
bogen = Image.new('RGB', (o.spalten * (w + 4), zeilen * (hh + 4)))
for i, x in enumerate(bilder): bogen.paste(x.resize((w, hh)), (i % o.spalten * (w + 4), i // o.spalten * (hh + 4)))
ziel = os.path.join(TESTS, 'ausgabe', f'film_{name}.jpg'); bogen.save(ziel, quality=82); print(len(bilder), 'Bilder:', ziel)
