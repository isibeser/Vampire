"""Stoffbilder für Kulissen aus Poly Haven (CC0, Spiegel unter github.com/zuujis-cc0): <name>_dif.webp, _nor.webp, _arm.webp.
Aufruf: python -I kulissenstoffe.py <zielordner> name:quelle:ordner:eigenfarbe:kontrast ...   z. B. fels:stone-3:rock_face_03:.35:1.1"""
import sys, os, io, subprocess, numpy as np
from PIL import Image, ImageFilter
G = '/home/user/zuujis-cc0/polyhaven-textures-'; Z = sys.argv[1]; N = 1024
def hol(r, n, a):
    for g in ('2k', '1k'):
        q = subprocess.run(['git', '-C', G + r, 'show', f'HEAD:{n}/{g}/{n}_{a}_{g}.jpg'], capture_output=True)
        if not q.returncode: return Image.open(io.BytesIO(q.stdout)).convert('RGB').resize((N, N), Image.LANCZOS)
    raise SystemExit(f'fehlt {n} {a}')
for e in sys.argv[2:]:
    name, r, n, bunt, kon = e.split(':'); d = np.asarray(hol(r, n, 'diff'), 'f4') / 255; h = d.mean(-1, keepdims=True); d = h + (d - h) * float(bunt)
    b = Image.fromarray((np.tile(h[..., 0], (3, 3)) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(90)); gr = np.asarray(b, 'f4')[N:2 * N, N:2 * N, None] / 255; d = d / np.maximum(gr, .05) * gr.mean()   # große Flecken raus, sonst sieht man die Wiederholung
    m = d.mean(); d = np.clip((np.maximum(d, 0) / m) ** float(kon) * .36, 0, 1)
    for a, b, q in (('dif', Image.fromarray((d * 255).astype('u1')), 80), ('nor', hol(r, n, 'nor_gl'), 84), ('arm', hol(r, n, 'arm').resize((512, 512), Image.LANCZOS), 74)): p = f'{Z}/{name}_{a}.webp'; b.save(p, quality=q, method=6); print(p, os.path.getsize(p) // 1024, 'KB')
