"""Bilder für die Figuren im Spiel: Stoffstapel (Farbe und Relief), Kleinteile (Augen, Brauen, Zähne), Häute. Aufruf: python spielbilder.py <ziel>"""
import sys, subprocess, os, numpy as np
from PIL import Image
Z = sys.argv[1]; os.makedirs(Z, exist_ok=True); T = '/home/user/ffunch/vrm-avatar-maker/web/assets/textures/'; W = '/home/user/werk/probe/stoffe/'; N = 512
auf = lambda p, g=(N, N), a='RGB': Image.open(p).convert(a).resize(g, Image.LANCZOS)
# Gewebe: Helligkeit um 128 normiert, die Farbe kommt aus der Figur. Bilder: eigene Farbe
GEWEBE = ['caban', 'cotton_jersey', 'crepe_georgette', 'brown_leather']; BILD = ['rehmanpolanski_viking_pants', 'rehmanpolanski_viking_boots']
lagen, relief = [], []
for g in GEWEBE:
    a = np.asarray(auf(W + g + '_diff.jpg'), 'f4').mean(2); a = (a - a.mean()) / (a.std() + 1e-6) * 26 + 128; lagen.append(np.repeat(a.clip(0, 255).astype('u1')[..., None], 3, 2)); relief.append(np.asarray(auf(W + g + '_nor_gl.jpg')))
for b in BILD: lagen.append(np.asarray(auf(T + b + '.jpg')))
Image.fromarray(np.concatenate(lagen)).save(Z + 'stoffe.webp', quality=84); Image.fromarray(np.concatenate(relief)).save(Z + 'relief.webp', quality=88)
A = Image.new('RGBA', (1024, 1024)); 
for i, e in enumerate(['eye_ice', 'eye_brown', 'eye_green', 'eye_grey']): A.paste(auf(T + e + '.jpg', (256, 256), 'RGBA'), (i * 256, 0))
A.paste(auf(T + 'teeth_front.jpg', (256, 256), 'RGBA'), (0, 256)); A.paste(auf(T + 'tongue01.jpg', (256, 256), 'RGBA'), (256, 256)); A.paste(auf(T + 'eyelashes01.webp', (512, 256), 'RGBA'), (512, 256))
for i, e in enumerate(['eyebrow003', 'eyebrow001', 'eyebrow009', 'eyebrow012']): A.paste(auf(T + e + '.webp', (512, 256), 'RGBA'), (i % 2 * 512, 512 + i // 2 * 256))
A.save(Z + 'kleinteile.webp', quality=88)
for n, d in [('haut_m', 'skin_young_caucasian_male')]: auf(T + d + '.jpg', (1024, 1024)).save(Z + n + '.webp', quality=88)
subprocess.run(['cp', '/home/user/werk/probe/seite/teile/daten/blut.webp', Z + 'blut.webp'])
for f in sorted(os.listdir(Z)): print(f, os.path.getsize(Z + f) // 1024, 'KB')
