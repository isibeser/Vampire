#!/usr/bin/env python3
"""Klebt die Bilder aus schluesselszene.js zusammen: bogenszene.py ziel.jpg szene_vorsatz [spalten] [breite]"""
import glob, os, sys
from PIL import Image
A = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ausgabe'); l = sorted(glob.glob(f'{A}/{sys.argv[2]}*.jpg')); sp = int(sys.argv[3]) if len(sys.argv) > 3 else 6; w = int(sys.argv[4]) if len(sys.argv) > 4 else 300
b = [Image.open(x) for x in l]; h = round(b[0].height * w / b[0].width); im = Image.new('RGB', (sp * (w + 4), -(-len(b) // sp) * (h + 4)))
for i, x in enumerate(b): im.paste(x.resize((w, h)), (i % sp * (w + 4), i // sp * (h + 4)))
im.save(sys.argv[1], quality=84); print(len(b), [os.path.basename(x)[len(sys.argv[2]):-4] for x in l])
