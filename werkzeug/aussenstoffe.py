"""Fotostoffe für die Außenorte: je Stoff <name>_dif.webp (Farbe) und <name>_nr.webp (Normale x, y und Rauheit in einem Bild).
Aufruf: python -I aussenstoffe.py <quelle mit *_diff/_nor_gl/_arm.jpg> <spiel/kulissen>"""
import sys, numpy as np
from PIL import Image, ImageFilter
Q, Z = sys.argv[1:3]
L = {'a_laub': ('forest_leaves_03', 1024, 80), 'a_weg': ('forest_ground_04', 1024, 80), 'a_pflaster': ('cobblestone_floor_08', 1024, 80), 'a_holz': ('old_planks_02', 768, 80), 'a_putz': ('worn_mossy_plasterwall', 768, 78), 'a_dach': ('red_slate_roof_tiles_01', 768, 80), 'a_fels': ('rock_face_03', 768, 78)}
for n, (q, g, guete) in L.items():
    d, no, a = (np.asarray(Image.open(f'{Q}/{q}_{e}.jpg').convert('RGB')).astype('f4') / 255 for e in ('diff', 'nor_gl', 'arm'))
    if n == 'a_dach':   # nur die gleichmäßigen Reihen, Farbverlauf herausrechnen
        s = slice(int(.337 * len(d)), int(.945 * len(d))); d, no, a = d[s], no[s], a[s]; l = d.mean(-1, keepdims=True); gl = np.asarray(Image.fromarray((l[..., 0] * 255).astype('u1')).filter(ImageFilter.GaussianBlur(70))).astype('f4')[..., None] / 255; d = np.clip(l / np.maximum(gl, .05) * .34, 0, 1) * (np.array([.92, .98, 1.08]) * .85 + .15 * d / np.maximum(l, .05))
    ao = a[..., :1]; d = d * (.45 + .55 * ao); nr = np.concatenate([no[..., :2], a[..., 1:2]], -1)
    h = round(g * len(d) / d.shape[1] / 16) * 16
    for e, b, k in (('dif', d, guete), ('nr', nr, guete + 6)): Image.fromarray((np.clip(b, 0, 1) * 255 + .5).astype('u1')).resize((g, h), Image.LANCZOS).save(f'{Z}/{n}_{e}.webp', quality=k, method=6)
