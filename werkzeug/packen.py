"""Macht aus den Rohdaten kleine Dateien für die Seite: Lichtkarte, Stoffe, Figur, Raum. Aufruf: python packen.py"""
import bpy, numpy as np, subprocess, os, shutil, json
W = '/home/user/werk/probe/'; Z = W + 'seite/teile/daten/'; os.makedirs(Z, exist_ok=True)
a = np.load(W + 'roh/licht_glatt.npy').astype('f4'); b = np.cbrt(np.clip(a / 6, 0, 1)); K = b.shape[0]; open('/tmp/w/licht.ppm', 'wb').write(b'P6 %d %d 255\n' % (K, K) + (b * 255 + np.random.rand(*b.shape)).clip(0, 255).astype('u1').tobytes())
lauf = [['convert', '/tmp/w/licht.ppm', '-quality', '93', Z + 'licht.webp']]
for n, d, k in [('boden', 'rock_tile_floor_02', 1024), ('wand', 'castle_wall_slates', 1024), ('stein', 'rock_boulder_dry', 1024), ('rinde', 'bark_brown_02', 512), ('wolle', 'caban', 1024), ('leinen', 'cotton_jersey', 1024), ('weste', 'crepe_georgette', 1024), ('leder', 'brown_leather', 512)]:
    for t, q in [('diff', 82), ('nor_gl', 86), ('arm', 78)]:
        if n in ('leinen', 'weste') and t == 'arm': continue
        lauf.append(['convert', f'{W}stoffe/{d}_{t}.jpg', '-resize', f'{k}x{k}!', '-quality', str(q), f'{Z}{n}_{t[:3]}.webp'])
T = '/home/user/ffunch/vrm-avatar-maker/web/assets/textures/'
for n, d, k in [('haut', 'skin_young_caucasian_male.jpg', 2048), ('auge', 'eye_ice.jpg', 512), ('haar', 'culturalibre_hair_05.webp', 1024), ('braue', 'eyebrow003.webp', 512), ('wimper', 'eyelashes01.webp', 512), ('zahn', 'teeth_front.jpg', 512), ('zunge', 'tongue01.jpg', 256), ('hose', 'rehmanpolanski_viking_pants.jpg', 512), ('stiefel', 'rehmanpolanski_viking_boots.jpg', 1024)]: lauf.append(['convert', T + d, '-resize', f'{k}x{k}', '-quality', '86', Z + n + '.webp'])
lauf.append(['convert', W + 'roh/blut.png', '-define', 'webp:lossless=true', Z + 'blut.webp'])
p = [subprocess.Popen(x) for x in lauf]; [x.wait() for x in p]
shutil.copy(W + 'roh/raum.json', Z); shutil.copy(W + 'roh/held.glb', Z)
g = '/tmp/npm3/node_modules/.bin/gltf-transform'; e = {**os.environ}
subprocess.run([g, 'webp', W + 'roh/raum.glb', '/tmp/w/r1.glb', '--quality', '80'], check=True, stdout=subprocess.DEVNULL); subprocess.run([g, 'meshopt', '/tmp/w/r1.glb', Z + 'raum.glb', '--quantize-texcoord', '14'], check=True, stdout=subprocess.DEVNULL)
