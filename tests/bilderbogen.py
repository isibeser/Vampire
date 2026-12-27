# Legt die Einzelbilder einer Szene zu Boegen zusammen. Wird von szenen.js aufgerufen: bilderbogen.py <name> <breite> <hoehe>
import glob
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ausgabe')
name, w, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ordner = os.path.join(AUS, 'bl_' + name)
bilder = sorted(glob.glob(os.path.join(ordner, '*.jpg')))
titel = json.load(open(os.path.join(ordner, 't.json'), encoding='utf-8'))
SCHRIFT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
F = ImageFont.truetype(SCHRIFT, 13) if os.path.exists(SCHRIFT) else ImageFont.load_default()
quer = w > h
spalten = 3 if quer else 6
W = 1440 // spalten
H = int(W * h / w)
je_bogen = (4 if quer else 2) * spalten
for alt in glob.glob(os.path.join(AUS, name + '_[0-9]*.jpg')):
    os.remove(alt)
for k in range(0, len(bilder), je_bogen):
    teil = bilder[k:k + je_bogen]
    zeilen = -(-len(teil) // spalten)
    bogen = Image.new('RGB', (W * spalten, zeilen * (H + 18)), (34, 34, 34))
    stift = ImageDraw.Draw(bogen)
    for i, datei in enumerate(teil):
        x, y = i % spalten * W, i // spalten * (H + 18)
        stift.text((x + 2, y + 1), titel[k + i][:70 if quer else 32], font=F, fill=(255, 255, 255))
        bogen.paste(Image.open(datei).resize((W, H)), (x, y + 18))
    bogen.save(os.path.join(AUS, f'{name}_{k // je_bogen}.jpg'), quality=82)
print(name, len(bilder), 'Bilder in', AUS)
